import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import type { Redis } from 'ioredis';
import type { SessionUser } from '@educational-arena/shared';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { REDIS_CLIENT } from '#platform/redis/redis.module.js';

const SESSION_PREFIX = 'session:';
const USER_SESSIONS_PREFIX = 'user-sessions:';

function sessionKey(sessionId: string): string {
  return `${SESSION_PREFIX}${sessionId}`;
}

function userSessionsKey(userId: string): string {
  return `${USER_SESSIONS_PREFIX}${userId}`;
}

/**
 * Adapter: session store in Redis. `session:{id}` holds the SessionUser snapshot;
 * `user-sessions:{userId}` indexes live ids so one user's sessions can be rewritten or revoked.
 */
@Injectable()
export class SessionService {
  private readonly ttlSeconds: number;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    config: ConfigService<EnvConfig, true>,
  ) {
    this.ttlSeconds = config.get('SESSION_TTL_SECONDS', { infer: true });
  }

  async create(user: SessionUser): Promise<string> {
    const sessionId = randomUUID();
    await this.redis
      .multi()
      .set(sessionKey(sessionId), JSON.stringify(user), 'EX', this.ttlSeconds)
      .sadd(userSessionsKey(user.id), sessionId)
      .expire(userSessionsKey(user.id), this.ttlSeconds)
      .exec();
    return sessionId;
  }

  async get(sessionId: string): Promise<SessionUser | null> {
    const raw = await this.redis.get(sessionKey(sessionId));
    if (!raw) return null;
    return JSON.parse(raw) as SessionUser;
  }

  async destroy(sessionId: string): Promise<void> {
    const user = await this.get(sessionId);
    const pipeline = this.redis.multi().del(sessionKey(sessionId));
    if (user) pipeline.srem(userSessionsKey(user.id), sessionId);
    await pipeline.exec();
  }

  /** Rewrites every live session of `user.id` with the fresh snapshot, keeping each TTL. */
  async replaceUser(user: SessionUser): Promise<number> {
    const sessionIds = await this.redis.smembers(userSessionsKey(user.id));
    let replacedCount = 0;
    for (const sessionId of sessionIds) {
      const wasReplaced = await this.redis.set(
        sessionKey(sessionId),
        JSON.stringify(user),
        'KEEPTTL',
        'XX',
      );
      if (wasReplaced) {
        replacedCount += 1;
      } else {
        await this.redis.srem(userSessionsKey(user.id), sessionId);
      }
    }
    return replacedCount;
  }

  async destroyAllForUser(userId: string): Promise<void> {
    const sessionIds = await this.redis.smembers(userSessionsKey(userId));
    await this.redis
      .multi()
      .del(...sessionIds.map(sessionKey), userSessionsKey(userId))
      .exec();
  }

  async ping(): Promise<void> {
    const pong = await this.redis.ping();
    if (pong !== 'PONG') {
      throw new Error(`Unexpected Redis PING response: ${String(pong)}`);
    }
  }
}

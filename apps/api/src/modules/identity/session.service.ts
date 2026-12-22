import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { Redis } from 'ioredis';
import type { SessionUser } from '@educational-arena/shared';
import type { EnvConfig } from '#platform/config/env.schema.js';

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
export class SessionService implements OnModuleDestroy {
  private readonly redis: Redis;
  private readonly ttlSeconds: number;

  constructor(config: ConfigService<EnvConfig, true>) {
    const url = config.get('REDIS_URL', { infer: true });
    this.redis = new Redis(url, { maxRetriesPerRequest: 2, lazyConnect: true });
    this.ttlSeconds = config.get('SESSION_TTL_SECONDS', { infer: true });
  }

  async onModuleDestroy() {
    await this.redis.quit();
  }

  async ensureConnected() {
    if (this.redis.status === 'wait' || this.redis.status === 'end') {
      await this.redis.connect();
    }
  }

  async create(user: SessionUser): Promise<string> {
    await this.ensureConnected();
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
    await this.ensureConnected();
    const raw = await this.redis.get(sessionKey(sessionId));
    if (!raw) return null;
    return JSON.parse(raw) as SessionUser;
  }

  async destroy(sessionId: string): Promise<void> {
    await this.ensureConnected();
    const user = await this.get(sessionId);
    const pipeline = this.redis.multi().del(sessionKey(sessionId));
    if (user) pipeline.srem(userSessionsKey(user.id), sessionId);
    await pipeline.exec();
  }

  /** Rewrites every live session of `user.id` with the fresh snapshot, keeping each TTL. */
  async replaceUser(user: SessionUser): Promise<number> {
    await this.ensureConnected();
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
    await this.ensureConnected();
    const sessionIds = await this.redis.smembers(userSessionsKey(userId));
    await this.redis
      .multi()
      .del(...sessionIds.map(sessionKey), userSessionsKey(userId))
      .exec();
  }

  async ping(): Promise<void> {
    await this.ensureConnected();
    const pong = await this.redis.ping();
    if (pong !== 'PONG') {
      throw new Error(`Unexpected Redis PING response: ${String(pong)}`);
    }
  }
}

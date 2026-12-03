import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { Redis } from 'ioredis';
import type { SessionUser } from '@educational-arena/shared';
import type { EnvConfig } from '#platform/config/env.schema.js';

const SESSION_PREFIX = 'session:';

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
    await this.redis.set(
      `${SESSION_PREFIX}${sessionId}`,
      JSON.stringify(user),
      'EX',
      this.ttlSeconds,
    );
    return sessionId;
  }

  async get(sessionId: string): Promise<SessionUser | null> {
    await this.ensureConnected();
    const raw = await this.redis.get(`${SESSION_PREFIX}${sessionId}`);
    if (!raw) return null;
    return JSON.parse(raw) as SessionUser;
  }

  async destroy(sessionId: string): Promise<void> {
    await this.ensureConnected();
    await this.redis.del(`${SESSION_PREFIX}${sessionId}`);
  }

  async ping(): Promise<void> {
    await this.ensureConnected();
    const pong = await this.redis.ping();
    if (pong !== 'PONG') {
      throw new Error(`Unexpected Redis PING response: ${String(pong)}`);
    }
  }
}

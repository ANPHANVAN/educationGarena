import { Inject, Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Redis } from 'ioredis';
import { REDIS_CLIENT } from '#platform/redis/redis.module.js';
import type { OAuthProfile } from '../oauth/oauth-profile.js';
import type { PendingOAuthSignupStore } from '../ports/pending-oauth-signup.store.js';

const KEY_PREFIX = 'oauth-signup:';

/** Adapter: PendingOAuthSignupStore → Redis with TTL. */
@Injectable()
export class RedisPendingOAuthSignupStore implements PendingOAuthSignupStore {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async save(profile: OAuthProfile, ttlSeconds: number): Promise<string> {
    const pendingSignupId = randomBytes(32).toString('base64url');
    await this.redis.set(`${KEY_PREFIX}${pendingSignupId}`, JSON.stringify(profile), 'EX', ttlSeconds);
    return pendingSignupId;
  }

  async find(pendingSignupId: string): Promise<OAuthProfile | null> {
    const raw = await this.redis.get(`${KEY_PREFIX}${pendingSignupId}`);
    return raw ? (JSON.parse(raw) as OAuthProfile) : null;
  }

  async take(pendingSignupId: string): Promise<OAuthProfile | null> {
    const raw = await this.redis.getdel(`${KEY_PREFIX}${pendingSignupId}`);
    return raw ? (JSON.parse(raw) as OAuthProfile) : null;
  }
}

import { Inject, Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Request } from 'express';
import type { Redis } from 'ioredis';
import { REDIS_CLIENT } from '#platform/redis/redis.module.js';

const KEY_PREFIX = 'oauth-state:';
const STATE_TTL_SECONDS = 10 * 60;

type StoredState = { codeVerifier: string; state: unknown };
type StoreCallback = (error: Error | null, handle?: string) => void;
type VerifyCallback = (error: Error | null, codeVerifier?: string | false, state?: unknown) => void;

/**
 * passport-oauth2 PKCE state store backed by Redis instead of express-session.
 * passport-oauth2 dispatches on arity: keep `store` at 5 parameters and `verify` at 3.
 */
@Injectable()
export class RedisOAuthStateStore {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  store(_req: Request, codeVerifier: string, state: unknown, _meta: unknown, callback: StoreCallback) {
    const handle = randomBytes(24).toString('base64url');
    const stored: StoredState = { codeVerifier, state };
    this.redis
      .set(`${KEY_PREFIX}${handle}`, JSON.stringify(stored), 'EX', STATE_TTL_SECONDS)
      .then(() => callback(null, handle))
      .catch((error: Error) => callback(error));
  }

  verify(_req: Request, handle: string, callback: VerifyCallback) {
    this.redis
      .getdel(`${KEY_PREFIX}${handle}`)
      .then((raw) => {
        if (!raw) return callback(null, false);
        const stored = JSON.parse(raw) as StoredState;
        return callback(null, stored.codeVerifier, stored.state);
      })
      .catch((error: Error) => callback(error));
  }
}

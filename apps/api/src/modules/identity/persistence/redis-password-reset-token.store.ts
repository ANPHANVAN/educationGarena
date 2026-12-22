import { Inject, Injectable } from '@nestjs/common';
import type { Redis } from 'ioredis';
import { REDIS_CLIENT } from '#platform/redis/redis.module.js';
import type {
  PasswordResetTicket,
  PasswordResetTokenStore,
} from '../ports/password-reset-token.store.js';

const TICKET_PREFIX = 'password-reset:';
const USER_TICKET_PREFIX = 'password-reset-user:';

type StoredTicket = { userId: string; expiresAt: string };

/**
 * Adapter: PasswordResetTokenStore → Redis (ADR-02, no DB table).
 * `password-reset:{hash}` holds the ticket; `password-reset-user:{userId}` points at the live hash.
 */
@Injectable()
export class RedisPasswordResetTokenStore implements PasswordResetTokenStore {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async save(tokenHash: string, ticket: PasswordResetTicket, ttlSeconds: number): Promise<void> {
    const userKey = `${USER_TICKET_PREFIX}${ticket.userId}`;
    const previousHash = await this.redis.get(userKey);
    const stored: StoredTicket = {
      userId: ticket.userId,
      expiresAt: ticket.expiresAt.toISOString(),
    };
    const pipeline = this.redis.multi();
    if (previousHash) pipeline.del(`${TICKET_PREFIX}${previousHash}`);
    await pipeline
      .set(`${TICKET_PREFIX}${tokenHash}`, JSON.stringify(stored), 'EX', ttlSeconds)
      .set(userKey, tokenHash, 'EX', ttlSeconds)
      .exec();
  }

  async take(tokenHash: string): Promise<PasswordResetTicket | null> {
    const raw = await this.redis.getdel(`${TICKET_PREFIX}${tokenHash}`);
    if (!raw) return null;
    const stored = JSON.parse(raw) as StoredTicket;
    await this.redis.del(`${USER_TICKET_PREFIX}${stored.userId}`);
    return { userId: stored.userId, expiresAt: new Date(stored.expiresAt) };
  }
}

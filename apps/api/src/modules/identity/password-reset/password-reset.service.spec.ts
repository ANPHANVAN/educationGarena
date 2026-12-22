import { describe, expect, it, vi } from 'vitest';
import * as argon2 from 'argon2';
import type { ConfigService } from '@nestjs/config';
import type { LoggerService } from '@nestjs/common';
import { AppError, AUDIT_ACTIONS, ERROR_CODES } from '@educational-arena/shared';
import { FakeClock } from '#platform/clock/fake-clock.js';
import type { EnvConfig } from '#platform/config/env.schema.js';
import type { TransactionPort } from '#platform/database/transaction.port.js';
import type { MailPort, OutboundMail } from '#platform/mail/mail.port.js';
import type { AuditEntry, AuditPort } from '#modules/audit/ports/audit.port.js';
import type {
  PasswordResetTicket,
  PasswordResetTokenStore,
} from '../ports/password-reset-token.store.js';
import type { UserAuthRepository, UserCredentials } from '../ports/user-auth.repository.js';
import type { SessionService } from '../session.service.js';
import { PasswordResetService } from './password-reset.service.js';

const TTL_SECONDS = 30 * 60;

const googleOnlyUser: UserCredentials = {
  id: '00000000-0000-0000-0000-0000000000a1',
  email: 'google@demo.local',
  displayName: 'Google User',
  organizationId: null,
  roleCodes: ['student'],
  permissionCodes: [],
  passwordHash: null,
};

class InMemoryTokenStore implements PasswordResetTokenStore {
  readonly tickets = new Map<string, PasswordResetTicket>();

  async save(tokenHash: string, ticket: PasswordResetTicket): Promise<void> {
    this.tickets.set(tokenHash, ticket);
  }

  async take(tokenHash: string): Promise<PasswordResetTicket | null> {
    const ticket = this.tickets.get(tokenHash) ?? null;
    this.tickets.delete(tokenHash);
    return ticket;
  }
}

function harness(options: { failMail?: boolean } = {}) {
  const clock = new FakeClock(new Date('2026-12-22T08:00:00.000Z'));
  const tokens = new InMemoryTokenStore();
  const sentMails: OutboundMail[] = [];
  const mail: MailPort = {
    async send(message) {
      if (options.failMail) throw new Error('SMTP down');
      sentMails.push(message);
    },
  };
  const audits: AuditEntry[] = [];
  const audit: AuditPort = {
    async record(entry) {
      audits.push(entry);
    },
  };
  let isInsideTransaction = false;
  const tx: TransactionPort = {
    run: async (work) => {
      isInsideTransaction = true;
      try {
        return await work();
      } finally {
        isInsideTransaction = false;
      }
    },
  };
  const updatePasswordHash = vi.fn<UserAuthRepository['updatePasswordHash']>(async () => true);
  const users: UserAuthRepository = {
    findByEmailForLogin: async (email) => (email === googleOnlyUser.email ? googleOnlyUser : null),
    findAccountById: async () => null,
    createUser: async () => ({ status: 'email_taken' }),
    recordConsents: async () => {},
    updatePasswordHash,
  };
  const sessionsDestroyedInsideTransaction: boolean[] = [];
  const destroyAllForUser = vi.fn<SessionService['destroyAllForUser']>(async () => {
    sessionsDestroyedInsideTransaction.push(isInsideTransaction);
  });
  const sessions = { destroyAllForUser } as unknown as SessionService;
  const logger = { log() {}, error() {}, warn() {} } as LoggerService;
  const config = {
    get: (key: keyof EnvConfig) =>
      ({ PASSWORD_RESET_TTL_SECONDS: TTL_SECONDS, WEB_ORIGIN: 'http://web.test' })[key as string],
  } as unknown as ConfigService<EnvConfig, true>;

  const service = new PasswordResetService(
    users,
    tokens,
    mail,
    audit,
    tx,
    clock,
    logger,
    sessions,
    config,
  );
  return {
    service,
    clock,
    tokens,
    sentMails,
    audits,
    updatePasswordHash,
    destroyAllForUser,
    sessionsDestroyedInsideTransaction,
  };
}

function tokenFromMail(message: OutboundMail | undefined): string {
  const match = message?.text.match(/reset-password\?token=([\w-]+)/);
  if (!match?.[1]) throw new Error('No reset link in mail');
  return match[1];
}

const invalidToken = {
  code: ERROR_CODES.AUTH_RESET_TOKEN_INVALID,
  status: 400,
} satisfies Partial<AppError>;

describe('PasswordResetService', () => {
  it('does nothing observable for an unknown email', async () => {
    const { service, tokens, sentMails } = harness();

    await expect(service.requestReset({ email: 'nobody@demo.local' })).resolves.toBeUndefined();

    expect(tokens.tickets.size).toBe(0);
    expect(sentMails).toEqual([]);
  });

  it('lets a Google-only user set a password, audits it and ends every session after commit', async () => {
    const {
      service,
      tokens,
      sentMails,
      audits,
      updatePasswordHash,
      destroyAllForUser,
      sessionsDestroyedInsideTransaction,
    } = harness();

    await service.requestReset({ email: googleOnlyUser.email });
    const token = tokenFromMail(sentMails[0]);
    expect(sentMails[0]?.to).toBe(googleOnlyUser.email);
    expect(tokens.tickets.has(token)).toBe(false);

    await service.resetPassword({ token, password: 'brand-new-pass' });

    const [userId, passwordHash] = updatePasswordHash.mock.calls[0] ?? [];
    expect(userId).toBe(googleOnlyUser.id);
    expect(await argon2.verify(passwordHash ?? '', 'brand-new-pass')).toBe(true);
    expect(audits).toMatchObject([
      {
        actorUserId: googleOnlyUser.id,
        actionCode: AUDIT_ACTIONS.IDENTITY_PASSWORD_RESET,
        entityId: googleOnlyUser.id,
      },
    ]);
    expect(destroyAllForUser).toHaveBeenCalledWith(googleOnlyUser.id);
    expect(sessionsDestroyedInsideTransaction).toEqual([false]);
  });

  it('rejects a link that was already used', async () => {
    const { service, sentMails, updatePasswordHash } = harness();
    await service.requestReset({ email: googleOnlyUser.email });
    const token = tokenFromMail(sentMails[0]);
    await service.resetPassword({ token, password: 'first-new-pass' });

    await expect(
      service.resetPassword({ token, password: 'second-new-pass' }),
    ).rejects.toMatchObject(invalidToken);
    expect(updatePasswordHash).toHaveBeenCalledTimes(1);
  });

  it('rejects an expired link without touching the password or sessions', async () => {
    const { service, clock, sentMails, updatePasswordHash, destroyAllForUser } = harness();
    await service.requestReset({ email: googleOnlyUser.email });
    clock.advance(TTL_SECONDS * 1000 + 1);

    await expect(
      service.resetPassword({ token: tokenFromMail(sentMails[0]), password: 'brand-new-pass' }),
    ).rejects.toMatchObject(invalidToken);
    expect(updatePasswordHash).not.toHaveBeenCalled();
    expect(destroyAllForUser).not.toHaveBeenCalled();
  });

  it('rejects a token that was never issued', async () => {
    const { service } = harness();

    await expect(
      service.resetPassword({ token: 'made-up-token', password: 'brand-new-pass' }),
    ).rejects.toMatchObject(invalidToken);
  });

  it('still resolves when the mail relay fails, so the response does not reveal the account', async () => {
    const { service } = harness({ failMail: true });

    await expect(service.requestReset({ email: googleOnlyUser.email })).resolves.toBeUndefined();
  });
});

import { describe, expect, it, vi } from 'vitest';
import {
  AUDIT_ACTIONS,
  CONSENT_DOCUMENTS,
  ERROR_CODES,
  OAUTH_LOGIN_ERRORS,
  type AppError,
} from '@educational-arena/shared';
import { FakeClock } from '#platform/clock/fake-clock.js';
import type { TransactionPort } from '#platform/database/transaction.port.js';
import type { AuditEntry, AuditPort } from '#modules/audit/ports/audit.port.js';
import type { AuthService } from '../auth/auth.service.js';
import type { PendingOAuthSignupStore } from '../ports/pending-oauth-signup.store.js';
import type { UserAccessRepository } from '../ports/user-access.repository.js';
import type {
  UserAccount,
  UserAuthRepository,
  UserCredentials,
} from '../ports/user-auth.repository.js';
import type {
  ExternalIdentity,
  UserIdentityRepository,
} from '../ports/user-identity.repository.js';
import { SelfSignupRegistrar } from '../registration/self-signup.registrar.js';
import { OAuthLoginService } from './oauth-login.service.js';
import { OAuthLoginError, type OAuthProfile } from './oauth-profile.js';

const googleProfile: OAuthProfile = {
  provider: 'google',
  subject: 'google-sub-1',
  email: 'lan@gmail.com',
  emailVerified: true,
  displayName: 'Lan Nguyễn',
};

const passwordUser: UserCredentials = {
  id: '00000000-0000-0000-0000-00000000000b',
  email: 'lan@gmail.com',
  displayName: 'Lan',
  organizationId: null,
  roleCodes: ['student'],
  permissionCodes: ['bank.read'],
  passwordHash: 'argon2-hash',
};

const createdUserId = '00000000-0000-0000-0000-00000000000c';

class InMemoryPendingSignups implements PendingOAuthSignupStore {
  private readonly profiles = new Map<string, OAuthProfile>();
  private nextId = 1;

  async save(profile: OAuthProfile): Promise<string> {
    const pendingSignupId = `pending-${this.nextId++}`;
    this.profiles.set(pendingSignupId, profile);
    return pendingSignupId;
  }

  async find(pendingSignupId: string): Promise<OAuthProfile | null> {
    return this.profiles.get(pendingSignupId) ?? null;
  }

  async take(pendingSignupId: string): Promise<OAuthProfile | null> {
    const profile = this.profiles.get(pendingSignupId) ?? null;
    this.profiles.delete(pendingSignupId);
    return profile;
  }
}

function harness(options: { usersByEmail?: UserCredentials[] } = {}) {
  const links = new Map<string, string>();
  const identityKey = (identity: ExternalIdentity) => `${identity.provider}:${identity.subject}`;
  const identities: UserIdentityRepository = {
    async findUserId(identity) {
      return links.get(identityKey(identity)) ?? null;
    },
    async link(userId, identity) {
      if (links.has(identityKey(identity))) return 'exists';
      links.set(identityKey(identity), userId);
      return 'created';
    },
  };
  const accounts = new Map<string, UserAccount>();
  for (const credentials of options.usersByEmail ?? []) {
    const { passwordHash: _, ...account } = credentials;
    accounts.set(account.id, account);
  }
  const createUser = vi.fn<UserAuthRepository['createUser']>(async (user) => {
    accounts.set(createdUserId, {
      id: createdUserId,
      email: user.email,
      displayName: user.displayName,
      organizationId: null,
      roleCodes: ['student'],
      permissionCodes: ['bank.read'],
    });
    return { status: 'created', userId: createdUserId };
  });
  const recordConsents = vi.fn<UserAuthRepository['recordConsents']>(async () => {});
  const users: UserAuthRepository = {
    findByEmailForLogin: async (email) =>
      options.usersByEmail?.find((user) => user.email === email) ?? null,
    findAccountById: async (userId) => accounts.get(userId) ?? null,
    createUser,
    recordConsents,
    updatePasswordHash: async () => true,
  };
  const grantRole = vi.fn<UserAccessRepository['grantRole']>(async () => 'created');
  const access = {
    findRoleIdByCode: async () => 'role-student',
    grantRole,
  } as unknown as UserAccessRepository;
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
  const sessionsStartedInsideTransaction: boolean[] = [];
  const startSession = vi.fn<AuthService['startSession']>(async (account) => {
    sessionsStartedInsideTransaction.push(isInsideTransaction);
    return {
      sessionId: `session-${account.id}`,
      user: {
        id: account.id,
        email: account.email,
        displayName: account.displayName,
        organizationId: account.organizationId,
        roles: account.roleCodes,
        permissions: account.permissionCodes,
      },
    };
  });
  const auth = { startSession } as unknown as AuthService;
  const clock = new FakeClock(new Date('2026-12-22T09:00:00.000Z'));
  const pendingSignups = new InMemoryPendingSignups();
  const service = new OAuthLoginService(
    identities,
    users,
    pendingSignups,
    audit,
    tx,
    clock,
    new SelfSignupRegistrar(users, access, audit, clock),
    auth,
  );
  return {
    service,
    links,
    audits,
    createUser,
    recordConsents,
    grantRole,
    startSession,
    sessionsStartedInsideTransaction,
  };
}

describe('OAuthLoginService', () => {
  it('holds a new Google user for consent, then creates the account with no password', async () => {
    const {
      service,
      links,
      audits,
      createUser,
      recordConsents,
      grantRole,
      sessionsStartedInsideTransaction,
    } = harness();

    const outcome = await service.signIn(googleProfile);
    if (outcome.status !== 'signup_pending') throw new Error('expected a pending sign-up');
    expect(createUser).not.toHaveBeenCalled();
    await expect(service.findPendingSignup(outcome.pendingSignupId)).resolves.toEqual({
      provider: 'google',
      email: googleProfile.email,
      displayName: googleProfile.displayName,
    });

    const session = await service.completeSignup(outcome.pendingSignupId);

    expect(session.user.id).toBe(createdUserId);
    expect(createUser).toHaveBeenCalledWith({
      email: googleProfile.email,
      displayName: googleProfile.displayName,
      passwordHash: null,
    });
    expect(grantRole).toHaveBeenCalledWith(createdUserId, 'role-student');
    expect(recordConsents).toHaveBeenCalledWith(
      createdUserId,
      [CONSENT_DOCUMENTS.TERMS, CONSENT_DOCUMENTS.PRIVACY],
      expect.any(Date),
    );
    expect(links.get('google:google-sub-1')).toBe(createdUserId);
    expect(audits.map((entry) => [entry.actionCode, entry.after])).toEqual([
      [AUDIT_ACTIONS.IDENTITY_USER_REGISTER, { provider: 'google', roleCode: 'student' }],
      [AUDIT_ACTIONS.IDENTITY_IDENTITY_LINK, { provider: 'google' }],
    ]);
    expect(sessionsStartedInsideTransaction).toEqual([false]);

    await expect(service.completeSignup(outcome.pendingSignupId)).rejects.toMatchObject({
      code: ERROR_CODES.AUTH_OAUTH_SIGNUP_EXPIRED,
    } satisfies Partial<AppError>);
  });

  it('signs an already linked Google identity straight in without writes', async () => {
    const { service, links, audits, createUser } = harness({ usersByEmail: [passwordUser] });
    links.set('google:google-sub-1', passwordUser.id);

    const outcome = await service.signIn({ ...googleProfile, email: 'changed@gmail.com' });

    expect(outcome).toMatchObject({ status: 'signed_in', session: { sessionId: `session-${passwordUser.id}` } });
    expect(createUser).not.toHaveBeenCalled();
    expect(audits).toEqual([]);
  });

  it('auto-links a verified Google email to the existing password account and audits the link', async () => {
    const { service, links, audits, createUser } = harness({ usersByEmail: [passwordUser] });

    const outcome = await service.signIn(googleProfile);

    expect(outcome).toMatchObject({ status: 'signed_in', session: { user: { id: passwordUser.id } } });
    expect(links.get('google:google-sub-1')).toBe(passwordUser.id);
    expect(createUser).not.toHaveBeenCalled();
    expect(audits).toMatchObject([
      { actionCode: AUDIT_ACTIONS.IDENTITY_IDENTITY_LINK, entityId: passwordUser.id },
    ]);
  });

  it('refuses an unverified Google email instead of linking it to an existing account', async () => {
    const { service, links, startSession } = harness({ usersByEmail: [passwordUser] });

    await expect(
      service.signIn({ ...googleProfile, emailVerified: false }),
    ).rejects.toMatchObject({ reason: OAUTH_LOGIN_ERRORS.EMAIL_UNVERIFIED } satisfies Partial<OAuthLoginError>);
    expect(links.size).toBe(0);
    expect(startSession).not.toHaveBeenCalled();
  });
});

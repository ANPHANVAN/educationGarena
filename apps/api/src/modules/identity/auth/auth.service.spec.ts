import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as argon2 from 'argon2';
import { AUDIT_ACTIONS, CONSENT_DOCUMENTS, ERROR_CODES } from '@educational-arena/shared';
import { FakeClock } from '#platform/clock/fake-clock.js';
import type { TransactionPort } from '#platform/database/transaction.port.js';
import type { AuditEntry, AuditPort } from '#modules/audit/ports/audit.port.js';
import type { UserAccessRepository } from '../ports/user-access.repository.js';
import type {
  UserAccount,
  UserAuthRepository,
  UserCredentials,
} from '../ports/user-auth.repository.js';
import { SelfSignupRegistrar } from '../registration/self-signup.registrar.js';
import type { SessionService } from '../session.service.js';
import { AuthService } from './auth.service.js';

const now = new Date('2026-12-22T10:00:00.000Z');
const newStudent: UserAccount = {
  id: '00000000-0000-0000-0000-000000000002',
  email: 'student@demo.local',
  displayName: 'HS Demo',
  organizationId: null,
  roleCodes: ['student'],
  permissionCodes: ['bank.read'],
};
const registration = {
  email: newStudent.email,
  password: 'password123',
  displayName: newStudent.displayName,
  acceptTerms: true as const,
};

let teacher: UserCredentials;

beforeAll(async () => {
  teacher = {
    id: '00000000-0000-0000-0000-000000000001',
    email: 'teacher@demo.local',
    displayName: 'GV Demo',
    organizationId: null,
    passwordHash: await argon2.hash('password123'),
    roleCodes: ['teacher'],
    permissionCodes: ['bank.read', 'exam.create'],
  };
});

function harness(overrides: Partial<UserAuthRepository> = {}) {
  const audits: AuditEntry[] = [];
  const createUser = vi.fn<UserAuthRepository['createUser']>(async () => ({
    status: 'created',
    userId: newStudent.id,
  }));
  const recordConsents = vi.fn(async () => {});
  const users: UserAuthRepository = {
    findByEmailForLogin: async () => teacher,
    findAccountById: async () => newStudent,
    createUser,
    recordConsents,
    updatePasswordHash: async () => true,
    ...overrides,
  };
  const grantRole = vi.fn(async () => 'created' as const);
  const access = {
    findRoleIdByCode: async (code: string) => (code === 'student' ? 'role-student' : null),
    grantRole,
  } as unknown as UserAccessRepository;
  const audit: AuditPort = {
    async record(entry) {
      audits.push(entry);
    },
  };
  let isInsideTx = false;
  const tx: TransactionPort = {
    async run(work) {
      isInsideTx = true;
      try {
        return await work();
      } finally {
        isInsideTx = false;
      }
    },
  };
  const createSession = vi.fn(async () => {
    expect(isInsideTx).toBe(false);
    return 'session-1';
  });
  const sessions = { create: createSession } as unknown as SessionService;
  const registrar = new SelfSignupRegistrar(users, access, audit, new FakeClock(now));
  const service = new AuthService(users, tx, registrar, sessions);
  return { service, createUser, recordConsents, grantRole, audits, createSession };
}

describe('AuthService.login', () => {
  it('creates a session with role and permission codes for a valid password', async () => {
    const { service, createSession } = harness();

    const result = await service.login({ email: teacher.email, password: 'password123' });

    expect(result).toEqual({
      sessionId: 'session-1',
      user: {
        id: teacher.id,
        email: teacher.email,
        displayName: 'GV Demo',
        organizationId: null,
        roles: ['teacher'],
        permissions: ['bank.read', 'exam.create'],
      },
    });
    expect(createSession).toHaveBeenCalledOnce();
  });

  it('rejects a wrong password without creating a session', async () => {
    const { service, createSession } = harness();

    await expect(
      service.login({ email: teacher.email, password: 'wrong-password' }),
    ).rejects.toMatchObject({ code: ERROR_CODES.AUTH_INVALID_CREDENTIALS, status: 401 });
    expect(createSession).not.toHaveBeenCalled();
  });

  it('rejects an unknown email', async () => {
    const { service } = harness({ findByEmailForLogin: async () => null });

    await expect(
      service.login({ email: 'ghost@demo.local', password: 'password123' }),
    ).rejects.toMatchObject({ code: ERROR_CODES.AUTH_INVALID_CREDENTIALS });
  });

  it('rejects an account that has no password (OAuth-only)', async () => {
    const { service } = harness({
      findByEmailForLogin: async () => ({ ...teacher, passwordHash: null }),
    });

    await expect(
      service.login({ email: teacher.email, password: 'password123' }),
    ).rejects.toMatchObject({ code: ERROR_CODES.AUTH_INVALID_CREDENTIALS });
  });
});

describe('AuthService.register', () => {
  it('creates a student with hashed password, consents and audit, then a session', async () => {
    const { service, createUser, recordConsents, grantRole, audits, createSession } = harness();

    const result = await service.register(registration);

    expect(result.user).toMatchObject({ id: newStudent.id, roles: ['student'] });
    const passwordHash = createUser.mock.calls[0]?.[0].passwordHash ?? '';
    expect(await argon2.verify(passwordHash, 'password123')).toBe(true);
    expect(grantRole).toHaveBeenCalledWith(newStudent.id, 'role-student');
    expect(recordConsents).toHaveBeenCalledWith(
      newStudent.id,
      [CONSENT_DOCUMENTS.TERMS, CONSENT_DOCUMENTS.PRIVACY],
      now,
    );
    expect(audits).toEqual([
      expect.objectContaining({
        actorUserId: newStudent.id,
        actionCode: AUDIT_ACTIONS.IDENTITY_USER_REGISTER,
        entityId: newStudent.id,
        occurredAt: now,
      }),
    ]);
    expect(createSession).toHaveBeenCalledOnce();
  });

  it('rejects a taken email with 409 and writes nothing else', async () => {
    const { service, grantRole, audits, createSession } = harness({
      createUser: async () => ({ status: 'email_taken' }),
    });

    await expect(service.register(registration)).rejects.toMatchObject({
      code: ERROR_CODES.AUTH_EMAIL_TAKEN,
      status: 409,
    });
    expect(grantRole).not.toHaveBeenCalled();
    expect(audits).toEqual([]);
    expect(createSession).not.toHaveBeenCalled();
  });
});

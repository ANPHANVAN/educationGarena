import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as argon2 from 'argon2';
import { ERROR_CODES } from '@educational-arena/shared';
import type { UserAuthRepository, UserCredentials } from '../ports/user-auth.repository.js';
import type { SessionService } from '../session.service.js';
import { AuthService } from './auth.service.js';

let teacher: UserCredentials;

beforeAll(async () => {
  teacher = {
    id: '00000000-0000-0000-0000-000000000001',
    email: 'teacher@demo.local',
    displayName: 'GV Demo',
    passwordHash: await argon2.hash('password123'),
    roleCodes: ['teacher'],
    permissionCodes: ['bank.read', 'exam.create'],
  };
});

function harness(credentials: UserCredentials | null) {
  const users: UserAuthRepository = {
    findByEmailForLogin: vi.fn(async () => credentials),
  };
  const createSession = vi.fn(async () => 'session-1');
  const sessions = { create: createSession } as unknown as SessionService;
  return { createSession, service: new AuthService(users, sessions) };
}

describe('AuthService.login', () => {
  it('creates a session with role and permission codes for a valid password', async () => {
    const { service, createSession } = harness(teacher);

    const result = await service.login({ email: teacher.email, password: 'password123' });

    expect(result).toEqual({
      sessionId: 'session-1',
      user: {
        id: teacher.id,
        email: teacher.email,
        displayName: 'GV Demo',
        roles: ['teacher'],
        permissions: ['bank.read', 'exam.create'],
      },
    });
    expect(createSession).toHaveBeenCalledOnce();
  });

  it('rejects a wrong password without creating a session', async () => {
    const { service, createSession } = harness(teacher);

    await expect(
      service.login({ email: teacher.email, password: 'wrong-password' }),
    ).rejects.toMatchObject({ code: ERROR_CODES.AUTH_INVALID_CREDENTIALS, status: 401 });
    expect(createSession).not.toHaveBeenCalled();
  });

  it('rejects an unknown email', async () => {
    const { service } = harness(null);

    await expect(
      service.login({ email: 'ghost@demo.local', password: 'password123' }),
    ).rejects.toMatchObject({ code: ERROR_CODES.AUTH_INVALID_CREDENTIALS });
  });

  it('rejects an account that has no password (OAuth-only)', async () => {
    const { service } = harness({ ...teacher, passwordHash: null });

    await expect(
      service.login({ email: teacher.email, password: 'password123' }),
    ).rejects.toMatchObject({ code: ERROR_CODES.AUTH_INVALID_CREDENTIALS });
  });
});

import { describe, expect, it } from 'vitest';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { PermissionGuard } from './permission.guard.js';
import { PERMISSIONS_KEY } from './require-permissions.decorator.js';
import type { SessionService } from '../session.service.js';
import type { EnvConfig } from '../../../platform/config/env.schema.js';

function mockConfig(): ConfigService<EnvConfig, true> {
  return {
    get: (key: keyof EnvConfig) =>
      key === 'SESSION_COOKIE_NAME' ? 'ea_session' : undefined,
  } as unknown as ConfigService<EnvConfig, true>;
}

function mockContext(cookies: Record<string, string> = {}) {
  const req: { cookies: Record<string, string>; user?: unknown } = { cookies };
  return {
    switchToHttp: () => ({
      getRequest: () => req,
    }),
    getHandler: () => ({}),
    getClass: () => ({}),
    req,
  };
}

describe('PermissionGuard', () => {
  it('allows when no permissions required', async () => {
    const reflector = {
      getAllAndOverride: () => undefined,
    } as unknown as Reflector;
    const sessions = { get: async () => null } as unknown as SessionService;
    const guard = new PermissionGuard(reflector, sessions, mockConfig());
    const ctx = mockContext();
    await expect(guard.canActivate(ctx as never)).resolves.toBe(true);
  });

  it('rejects unauthenticated users', async () => {
    const reflector = {
      getAllAndOverride: () => ['exam.create'],
    } as unknown as Reflector;
    const sessions = { get: async () => null } as unknown as SessionService;
    const guard = new PermissionGuard(reflector, sessions, mockConfig());
    await expect(guard.canActivate(mockContext() as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects missing permission codes', async () => {
    const reflector = {
      getAllAndOverride: (_key: string) =>
        _key === PERMISSIONS_KEY ? ['exam.create'] : undefined,
    } as unknown as Reflector;
    const sessions = {
      get: async () => ({
        id: '00000000-0000-0000-0000-000000000001',
        email: 'a@b.c',
        displayName: 'A',
        roles: ['teacher'],
        permissions: ['bank.read'],
      }),
    } as unknown as SessionService;
    const guard = new PermissionGuard(reflector, sessions, mockConfig());
    await expect(
      guard.canActivate(mockContext({ ea_session: 'sid' }) as never),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});

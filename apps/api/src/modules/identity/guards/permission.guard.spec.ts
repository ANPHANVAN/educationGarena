import { describe, expect, it } from 'vitest';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { SessionUser } from '@educational-arena/shared';
import { PermissionGuard } from './permission.guard.js';
import { IS_PUBLIC_KEY } from './public.decorator.js';
import { PERMISSIONS_KEY } from './require-permissions.decorator.js';
import type { SessionService } from '../session.service.js';
import type { EnvConfig } from '#platform/config/env.schema.js';

const teacher: SessionUser = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'a@b.c',
  displayName: 'A',
  organizationId: null,
  roles: ['teacher'],
  permissions: ['bank.read'],
};

function buildGuard(metadata: { isPublic?: boolean; permissions?: string[] }) {
  const reflector = {
    getAllAndOverride: (key: string) => {
      if (key === IS_PUBLIC_KEY) return metadata.isPublic;
      if (key === PERMISSIONS_KEY) return metadata.permissions;
      return undefined;
    },
  } as unknown as Reflector;
  const sessions = {
    get: async (sessionId: string) => (sessionId === 'sid' ? teacher : null),
  } as unknown as SessionService;
  const config = {
    get: (key: keyof EnvConfig) => (key === 'SESSION_COOKIE_NAME' ? 'ea_session' : undefined),
  } as unknown as ConfigService<EnvConfig, true>;
  return new PermissionGuard(reflector, sessions, config);
}

function contextWith(cookies: Record<string, string> = {}) {
  const req: { cookies: Record<string, string>; user?: SessionUser } = { cookies };
  const context = {
    switchToHttp: () => ({ getRequest: () => req }),
    getHandler: () => ({}),
    getClass: () => ({}),
  };
  return { context: context as never, req };
}

describe('PermissionGuard', () => {
  it('lets public routes through without a session', async () => {
    const { context } = contextWith();
    await expect(buildGuard({ isPublic: true }).canActivate(context)).resolves.toBe(true);
  });

  it('requires a session on every non-public route', async () => {
    const { context } = contextWith({ ea_session: 'expired' });
    await expect(buildGuard({}).canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('attaches the session user when no permission is required', async () => {
    const { context, req } = contextWith({ ea_session: 'sid' });
    await expect(buildGuard({}).canActivate(context)).resolves.toBe(true);
    expect(req.user).toEqual(teacher);
  });

  it('rejects a user missing a required permission code', async () => {
    const { context } = contextWith({ ea_session: 'sid' });
    await expect(
      buildGuard({ permissions: ['bank.read', 'exam.create'] }).canActivate(context),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});

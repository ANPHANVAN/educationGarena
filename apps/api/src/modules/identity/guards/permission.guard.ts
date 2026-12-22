import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { SessionUser } from '@educational-arena/shared';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { IS_PUBLIC_KEY } from './public.decorator.js';
import { PERMISSIONS_KEY } from './require-permissions.decorator.js';
import { SessionService } from '../session.service.js';

export type AuthenticatedRequest = Request & { user?: SessionUser; sessionId?: string };

/**
 * Global guard (APP_GUARD): every route needs a session unless marked `@Public()`;
 * `@RequirePermissions(...)` additionally demands every listed permission code.
 */
@Injectable()
export class PermissionGuard implements CanActivate {
  private readonly cookieName: string;

  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
    config: ConfigService<EnvConfig, true>,
  ) {
    this.cookieName = config.get('SESSION_COOKIE_NAME', { infer: true });
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) {
      return true;
    }

    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const sessionId = req.cookies?.[this.cookieName] as string | undefined;
    const user = sessionId ? await this.sessions.get(sessionId) : null;
    if (!sessionId || !user) {
      throw new UnauthorizedException('Not authenticated');
    }
    req.user = user;
    req.sessionId = sessionId;

    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, targets) ?? [];
    const hasAllPermissions = required.every((code) => user.permissions.includes(code));
    if (!hasAllPermissions) {
      throw new ForbiddenException('Missing permission');
    }
    return true;
  }
}

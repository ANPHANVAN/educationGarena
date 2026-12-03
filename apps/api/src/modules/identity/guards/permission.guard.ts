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
import type { EnvConfig } from '../../../platform/config/env.schema.js';
import { PERMISSIONS_KEY } from './require-permissions.decorator.js';
import { SessionService } from '../session.service.js';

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
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!required || required.length === 0) {
      return true;
    }

    const req = context.switchToHttp().getRequest<Request & { user?: SessionUser }>();
    const sessionId = req.cookies?.[this.cookieName] as string | undefined;
    const user = sessionId ? await this.sessions.get(sessionId) : null;
    if (!user) {
      throw new UnauthorizedException('Not authenticated');
    }

    req.user = user;
    const ok = required.every((code) => user.permissions.includes(code));
    if (!ok) {
      throw new ForbiddenException('Missing permission');
    }
    return true;
  }
}

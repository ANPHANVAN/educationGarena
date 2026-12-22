import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { SessionUser } from '@educational-arena/shared';
import type { AuthenticatedRequest } from './permission.guard.js';

/** Session user attached by the global PermissionGuard; only valid on non-public routes. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): SessionUser => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.user as SessionUser;
  },
);

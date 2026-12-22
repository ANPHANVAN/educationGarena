import { Module } from '@nestjs/common';
import { AuthController } from './auth/auth.controller.js';
import { AuthService } from './auth/auth.service.js';
import { IdentityAccessService } from './identity-access.service.js';
import { SessionService } from './session.service.js';
import { PermissionGuard } from './guards/permission.guard.js';
import { USER_ACCESS_REPOSITORY } from './ports/user-access.repository.js';
import { USER_AUTH_REPOSITORY } from './ports/user-auth.repository.js';
import { PrismaUserAccessRepository } from './persistence/prisma-user-access.repository.js';
import { PrismaUserAuthRepository } from './persistence/prisma-user-auth.repository.js';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    IdentityAccessService,
    SessionService,
    PermissionGuard,
    { provide: USER_ACCESS_REPOSITORY, useClass: PrismaUserAccessRepository },
    { provide: USER_AUTH_REPOSITORY, useClass: PrismaUserAuthRepository },
  ],
  exports: [SessionService, PermissionGuard, AuthService, IdentityAccessService],
})
export class IdentityModule {}

import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { UserAccessController } from './admin/user-access.controller.js';
import { AuthController } from './auth/auth.controller.js';
import { AuthService } from './auth/auth.service.js';
import { IdentityAccessService } from './identity-access.service.js';
import { SessionService } from './session.service.js';
import { UserSessionSyncService } from './user-session-sync.service.js';
import { PermissionGuard } from './guards/permission.guard.js';
import { ProfileController } from './profile/profile.controller.js';
import { UserProfileService } from './profile/user-profile.service.js';
import { USER_ACCESS_REPOSITORY } from './ports/user-access.repository.js';
import { USER_AUTH_REPOSITORY } from './ports/user-auth.repository.js';
import { USER_PROFILE_REPOSITORY } from './ports/user-profile.repository.js';
import { PrismaUserAccessRepository } from './persistence/prisma-user-access.repository.js';
import { PrismaUserAuthRepository } from './persistence/prisma-user-auth.repository.js';
import { PrismaUserProfileRepository } from './persistence/prisma-user-profile.repository.js';

@Module({
  controllers: [AuthController, ProfileController, UserAccessController],
  providers: [
    AuthService,
    IdentityAccessService,
    UserProfileService,
    UserSessionSyncService,
    SessionService,
    { provide: APP_GUARD, useClass: PermissionGuard },
    { provide: USER_ACCESS_REPOSITORY, useClass: PrismaUserAccessRepository },
    { provide: USER_AUTH_REPOSITORY, useClass: PrismaUserAuthRepository },
    { provide: USER_PROFILE_REPOSITORY, useClass: PrismaUserProfileRepository },
  ],
  exports: [SessionService, AuthService, IdentityAccessService, UserSessionSyncService],
})
export class IdentityModule {}

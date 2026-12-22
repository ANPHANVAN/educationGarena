import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { UserAccessController } from './admin/user-access.controller.js';
import { AuthController } from './auth/auth.controller.js';
import { AuthService } from './auth/auth.service.js';
import { IdentityAccessService } from './identity-access.service.js';
import { SessionService } from './session.service.js';
import { UserSessionSyncService } from './user-session-sync.service.js';
import { PermissionGuard } from './guards/permission.guard.js';
import { PasswordResetController } from './password-reset/password-reset.controller.js';
import { PasswordResetService } from './password-reset/password-reset.service.js';
import { ProfileController } from './profile/profile.controller.js';
import { UserProfileService } from './profile/user-profile.service.js';
import { PASSWORD_RESET_TOKEN_STORE } from './ports/password-reset-token.store.js';
import { USER_ACCESS_REPOSITORY } from './ports/user-access.repository.js';
import { USER_AUTH_REPOSITORY } from './ports/user-auth.repository.js';
import { USER_PROFILE_REPOSITORY } from './ports/user-profile.repository.js';
import { PrismaUserAccessRepository } from './persistence/prisma-user-access.repository.js';
import { PrismaUserAuthRepository } from './persistence/prisma-user-auth.repository.js';
import { PrismaUserProfileRepository } from './persistence/prisma-user-profile.repository.js';
import { RedisPasswordResetTokenStore } from './persistence/redis-password-reset-token.store.js';

@Module({
  controllers: [AuthController, PasswordResetController, ProfileController, UserAccessController],
  providers: [
    AuthService,
    PasswordResetService,
    IdentityAccessService,
    UserProfileService,
    UserSessionSyncService,
    SessionService,
    { provide: APP_GUARD, useClass: PermissionGuard },
    { provide: USER_ACCESS_REPOSITORY, useClass: PrismaUserAccessRepository },
    { provide: USER_AUTH_REPOSITORY, useClass: PrismaUserAuthRepository },
    { provide: USER_PROFILE_REPOSITORY, useClass: PrismaUserProfileRepository },
    { provide: PASSWORD_RESET_TOKEN_STORE, useClass: RedisPasswordResetTokenStore },
  ],
  exports: [SessionService, AuthService, IdentityAccessService, UserSessionSyncService],
})
export class IdentityModule {}

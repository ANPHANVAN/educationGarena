import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { UserAccessController } from './admin/user-access.controller.js';
import { AuthCookies } from './auth/auth-cookies.js';
import { AuthController } from './auth/auth.controller.js';
import { AuthService } from './auth/auth.service.js';
import { IdentityAccessService } from './identity-access.service.js';
import { SessionService } from './session.service.js';
import { UserSessionSyncService } from './user-session-sync.service.js';
import { PermissionGuard } from './guards/permission.guard.js';
import { readGoogleOAuthConfig } from './oauth/google/google-oauth.config.js';
import { GoogleStrategy } from './oauth/google/google.strategy.js';
import { RedisOAuthStateStore } from './oauth/google/redis-oauth-state.store.js';
import { OAuthLoginService } from './oauth/oauth-login.service.js';
import { OAuthController } from './oauth/oauth.controller.js';
import { PasswordResetController } from './password-reset/password-reset.controller.js';
import { PasswordResetService } from './password-reset/password-reset.service.js';
import { ProfileController } from './profile/profile.controller.js';
import { UserProfileService } from './profile/user-profile.service.js';
import { SelfSignupRegistrar } from './registration/self-signup.registrar.js';
import { PASSWORD_RESET_TOKEN_STORE } from './ports/password-reset-token.store.js';
import { PENDING_OAUTH_SIGNUP_STORE } from './ports/pending-oauth-signup.store.js';
import { USER_ACCESS_REPOSITORY } from './ports/user-access.repository.js';
import { USER_AUTH_REPOSITORY } from './ports/user-auth.repository.js';
import { USER_IDENTITY_REPOSITORY } from './ports/user-identity.repository.js';
import { USER_PROFILE_REPOSITORY } from './ports/user-profile.repository.js';
import { PrismaUserAccessRepository } from './persistence/prisma-user-access.repository.js';
import { PrismaUserAuthRepository } from './persistence/prisma-user-auth.repository.js';
import { PrismaUserIdentityRepository } from './persistence/prisma-user-identity.repository.js';
import { PrismaUserProfileRepository } from './persistence/prisma-user-profile.repository.js';
import { RedisPasswordResetTokenStore } from './persistence/redis-password-reset-token.store.js';
import { RedisPendingOAuthSignupStore } from './persistence/redis-pending-oauth-signup.store.js';

function createGoogleStrategy(
  config: ConfigService<EnvConfig, true>,
  stateStore: RedisOAuthStateStore,
): GoogleStrategy | null {
  const googleConfig = readGoogleOAuthConfig(config);
  return googleConfig ? new GoogleStrategy(googleConfig, stateStore) : null;
}

@Module({
  imports: [PassportModule.register({ session: false })],
  controllers: [
    AuthController,
    OAuthController,
    PasswordResetController,
    ProfileController,
    UserAccessController,
  ],
  providers: [
    AuthService,
    AuthCookies,
    SelfSignupRegistrar,
    OAuthLoginService,
    RedisOAuthStateStore,
    {
      provide: GoogleStrategy,
      inject: [ConfigService, RedisOAuthStateStore],
      useFactory: createGoogleStrategy,
    },
    PasswordResetService,
    IdentityAccessService,
    UserProfileService,
    UserSessionSyncService,
    SessionService,
    { provide: APP_GUARD, useClass: PermissionGuard },
    { provide: USER_ACCESS_REPOSITORY, useClass: PrismaUserAccessRepository },
    { provide: USER_AUTH_REPOSITORY, useClass: PrismaUserAuthRepository },
    { provide: USER_IDENTITY_REPOSITORY, useClass: PrismaUserIdentityRepository },
    { provide: USER_PROFILE_REPOSITORY, useClass: PrismaUserProfileRepository },
    { provide: PASSWORD_RESET_TOKEN_STORE, useClass: RedisPasswordResetTokenStore },
    { provide: PENDING_OAUTH_SIGNUP_STORE, useClass: RedisPendingOAuthSignupStore },
  ],
  exports: [SessionService, AuthService, IdentityAccessService, UserSessionSyncService],
})
export class IdentityModule {}

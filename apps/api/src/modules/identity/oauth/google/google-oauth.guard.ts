import { Injectable, type ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import { OAUTH_LOGIN_ERRORS } from '@educational-arena/shared';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { OAuthLoginError } from '../oauth-profile.js';
import { readGoogleOAuthConfig } from './google-oauth.config.js';
import { GOOGLE_STRATEGY } from './google.strategy.js';

/** Starts the Google redirect, and on callback turns Passport failures into `OAuthLoginError`. */
@Injectable()
export class GoogleOAuthGuard extends AuthGuard(GOOGLE_STRATEGY) {
  private readonly isConfigured: boolean;

  constructor(config: ConfigService<EnvConfig, true>) {
    super({ session: false });
    this.isConfigured = readGoogleOAuthConfig(config) !== null;
  }

  override canActivate(context: ExecutionContext) {
    if (!this.isConfigured) throw new OAuthLoginError(OAUTH_LOGIN_ERRORS.UNAVAILABLE);
    return super.canActivate(context);
  }

  override handleRequest<TUser>(
    error: unknown,
    user: TUser | false,
    _info: unknown,
    context: ExecutionContext,
  ): TUser {
    if (error instanceof OAuthLoginError) throw error;
    if (user && !error) return user;
    const request = context.switchToHttp().getRequest<Request>();
    if (request.query.error === 'access_denied') {
      throw new OAuthLoginError(OAUTH_LOGIN_ERRORS.CANCELLED);
    }
    throw new OAuthLoginError(OAUTH_LOGIN_ERRORS.FAILED, { cause: error });
  }
}

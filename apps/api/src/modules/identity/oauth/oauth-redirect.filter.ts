import {
  Catch,
  Inject,
  type ArgumentsHost,
  type ExceptionFilter,
  type LoggerService,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { OAUTH_LOGIN_ERRORS } from '@educational-arena/shared';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { LOGGER } from '#platform/logging/logger.token.js';
import { OAuthLoginError } from './oauth-profile.js';

/** Browser-facing OAuth routes never answer JSON errors: they send the person back to /login. */
@Catch()
export class OAuthRedirectFilter implements ExceptionFilter {
  private readonly webOrigin: string;

  constructor(
    config: ConfigService<EnvConfig, true>,
    @Inject(LOGGER) private readonly logger: LoggerService,
  ) {
    this.webOrigin = config.get('WEB_ORIGIN', { infer: true });
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const reason =
      exception instanceof OAuthLoginError ? exception.reason : OAUTH_LOGIN_ERRORS.FAILED;
    if (reason === OAUTH_LOGIN_ERRORS.FAILED) {
      const cause = exception instanceof OAuthLoginError ? exception.cause : exception;
      this.logger.warn(
        { msg: 'oauth.login_failed', error: cause instanceof Error ? cause.message : String(cause) },
        OAuthRedirectFilter.name,
      );
    }
    const params = new URLSearchParams({ error: reason });
    host.switchToHttp().getResponse<Response>().redirect(`${this.webOrigin}/login?${params}`);
  }
}

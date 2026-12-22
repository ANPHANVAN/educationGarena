import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import {
  completeOAuthSignupSchema,
  type CompleteOAuthSignupInput,
} from '@educational-arena/shared';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { AuthCookies } from '../auth/auth-cookies.js';
import { Public } from '../guards/public.decorator.js';
import { GoogleOAuthGuard } from './google/google-oauth.guard.js';
import {
  OAuthLoginService,
  PENDING_SIGNUP_TTL_SECONDS,
  signupExpired,
} from './oauth-login.service.js';
import type { OAuthProfile } from './oauth-profile.js';
import { OAuthRedirectFilter } from './oauth-redirect.filter.js';
import { CompleteOAuthSignupDto } from './oauth.dto.js';

@ApiTags('auth')
@Public()
@Controller('auth')
export class OAuthController {
  private readonly webOrigin: string;

  constructor(
    private readonly oauthLogin: OAuthLoginService,
    private readonly cookies: AuthCookies,
    config: ConfigService<EnvConfig, true>,
  ) {
    this.webOrigin = config.get('WEB_ORIGIN', { infer: true });
  }

  @Get('google')
  @UseGuards(GoogleOAuthGuard)
  @UseFilters(OAuthRedirectFilter)
  @ApiOperation({ summary: 'Redirect to Google (state + PKCE kept in Redis)' })
  @ApiFoundResponse({ description: 'Google consent screen, or /login?error=oauth_unavailable' })
  startGoogle() {
    // GoogleOAuthGuard answers with the redirect; this body never runs.
  }

  @Get('google/callback')
  @UseGuards(GoogleOAuthGuard)
  @UseFilters(OAuthRedirectFilter)
  @ApiOperation({ summary: 'Google callback: sign in, auto-link a verified email, or start sign-up' })
  @ApiFoundResponse({ description: '/app, /register/google (consent) or /login?error=…' })
  async googleCallback(@Req() req: Request & { user: OAuthProfile }, @Res() res: Response) {
    const outcome = await this.oauthLogin.signIn(req.user);
    if (outcome.status === 'signed_in') {
      this.cookies.setSession(res, outcome.session.sessionId);
      return res.redirect(`${this.webOrigin}/app`);
    }
    this.cookies.setPendingSignup(res, outcome.pendingSignupId, PENDING_SIGNUP_TTL_SECONDS);
    return res.redirect(`${this.webOrigin}/register/google`);
  }

  @Get('oauth/pending')
  @ApiOperation({ summary: 'Profile waiting for ToS/Privacy consent (from the sign-up cookie)' })
  @ApiOkResponse({ description: '{ signup: { provider, email, displayName } }' })
  @ApiBadRequestResponse({ description: 'AUTH_OAUTH_SIGNUP_EXPIRED' })
  async pendingSignup(@Req() req: Request) {
    const pendingSignupId = this.cookies.readPendingSignup(req);
    if (!pendingSignupId) throw signupExpired();
    return { signup: await this.oauthLogin.findPendingSignup(pendingSignupId) };
  }

  @Post('oauth/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Accept ToS/Privacy and create the OAuth account; sets session cookie' })
  @ApiBody({ type: CompleteOAuthSignupDto })
  @ApiOkResponse({ description: 'Created user + session cookie' })
  @ApiBadRequestResponse({ description: 'AUTH_OAUTH_SIGNUP_EXPIRED or VALIDATION' })
  async completeSignup(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body({ schema: completeOAuthSignupSchema }) _body: CompleteOAuthSignupInput,
  ) {
    const pendingSignupId = this.cookies.readPendingSignup(req);
    if (!pendingSignupId) throw signupExpired();
    const { sessionId, user } = await this.oauthLogin.completeSignup(pendingSignupId);
    this.cookies.clearPendingSignup(res);
    this.cookies.setSession(res, sessionId);
    return { user };
  }
}

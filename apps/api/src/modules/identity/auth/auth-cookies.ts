import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import type { EnvConfig } from '#platform/config/env.schema.js';

const PENDING_SIGNUP_COOKIE = 'ea_oauth_signup';

/** Every auth cookie is httpOnly + SameSite=Lax, and Secure in production. */
@Injectable()
export class AuthCookies {
  private readonly sessionCookieName: string;
  private readonly sessionTtlSeconds: number;
  private readonly isProduction: boolean;

  constructor(config: ConfigService<EnvConfig, true>) {
    this.sessionCookieName = config.get('SESSION_COOKIE_NAME', { infer: true });
    this.sessionTtlSeconds = config.get('SESSION_TTL_SECONDS', { infer: true });
    this.isProduction = config.get('NODE_ENV', { infer: true }) === 'production';
  }

  readSession(req: Request): string | undefined {
    return req.cookies?.[this.sessionCookieName] as string | undefined;
  }

  setSession(res: Response, sessionId: string): void {
    res.cookie(this.sessionCookieName, sessionId, this.options(this.sessionTtlSeconds));
  }

  clearSession(res: Response): void {
    res.clearCookie(this.sessionCookieName, { path: '/' });
  }

  readPendingSignup(req: Request): string | undefined {
    return req.cookies?.[PENDING_SIGNUP_COOKIE] as string | undefined;
  }

  setPendingSignup(res: Response, pendingSignupId: string, ttlSeconds: number): void {
    res.cookie(PENDING_SIGNUP_COOKIE, pendingSignupId, this.options(ttlSeconds));
  }

  clearPendingSignup(res: Response): void {
    res.clearCookie(PENDING_SIGNUP_COOKIE, { path: '/' });
  }

  private options(maxAgeSeconds: number): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.isProduction,
      path: '/',
      maxAge: maxAgeSeconds * 1000,
    };
  }
}

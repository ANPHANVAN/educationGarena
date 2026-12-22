import { describe, expect, it } from 'vitest';
import type { ConfigService } from '@nestjs/config';
import type { Profile } from 'passport-google-oauth20';
import { OAUTH_LOGIN_ERRORS } from '@educational-arena/shared';
import type { EnvConfig } from '#platform/config/env.schema.js';
import { OAuthLoginError } from '../oauth-profile.js';
import { GoogleOAuthGuard } from './google-oauth.guard.js';
import { toOAuthProfile } from './google.strategy.js';

function configWith(values: Partial<Record<keyof EnvConfig, unknown>>) {
  return { get: (key: keyof EnvConfig) => values[key] } as unknown as ConfigService<EnvConfig, true>;
}

const configured = configWith({
  GOOGLE_CLIENT_ID: 'client-id',
  GOOGLE_CLIENT_SECRET: 'client-secret',
  GOOGLE_CALLBACK_URL: 'http://localhost:3001/api/v1/auth/google/callback',
});

function contextWithQuery(query: Record<string, string>) {
  return {
    switchToHttp: () => ({ getRequest: () => ({ query }) }),
  } as never;
}

function reasonOf(run: () => unknown): string | undefined {
  try {
    run();
  } catch (error) {
    if (error instanceof OAuthLoginError) return error.reason;
    throw error;
  }
  return undefined;
}

describe('GoogleOAuthGuard', () => {
  it('reports Google as unavailable when the client is not configured', () => {
    const guard = new GoogleOAuthGuard(configWith({}));
    expect(reasonOf(() => guard.canActivate(contextWithQuery({})))).toBe(
      OAUTH_LOGIN_ERRORS.UNAVAILABLE,
    );
  });

  it('treats a state that fails verification as a failed sign-in', () => {
    const guard = new GoogleOAuthGuard(configured);
    const reason = reasonOf(() =>
      guard.handleRequest(
        null,
        false,
        { message: 'Invalid authorization request state.' },
        contextWithQuery({ code: 'abc', state: 'forged' }),
      ),
    );
    expect(reason).toBe(OAUTH_LOGIN_ERRORS.FAILED);
  });

  it('reports a cancelled consent screen separately', () => {
    const guard = new GoogleOAuthGuard(configured);
    const reason = reasonOf(() =>
      guard.handleRequest(null, false, {}, contextWithQuery({ error: 'access_denied' })),
    );
    expect(reason).toBe(OAUTH_LOGIN_ERRORS.CANCELLED);
  });
});

describe('toOAuthProfile', () => {
  it('normalises the Google profile and keeps the verified flag', () => {
    const profile = {
      id: 'sub-9',
      displayName: '  ',
      emails: [{ value: 'Mai@Gmail.com', verified: true }],
      _json: { email_verified: true },
    } as unknown as Profile;

    expect(toOAuthProfile(profile)).toEqual({
      provider: 'google',
      subject: 'sub-9',
      email: 'mai@gmail.com',
      emailVerified: true,
      displayName: 'mai',
    });
  });
});

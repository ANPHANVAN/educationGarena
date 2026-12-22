import { PassportStrategy } from '@nestjs/passport';
import { Strategy, type Profile } from 'passport-google-oauth20';
import type { StateStore } from 'passport-oauth2';
import { OAUTH_LOGIN_ERRORS, OAUTH_PROVIDERS } from '@educational-arena/shared';
import { OAuthLoginError, type OAuthProfile } from '../oauth-profile.js';
import type { GoogleOAuthConfig } from './google-oauth.config.js';
import type { RedisOAuthStateStore } from './redis-oauth-state.store.js';

export const GOOGLE_STRATEGY = 'google';
const DISPLAY_NAME_MAX_LENGTH = 80;

export function toOAuthProfile(profile: Profile): OAuthProfile {
  const email = profile.emails?.[0]?.value?.toLowerCase();
  if (!email) throw new OAuthLoginError(OAUTH_LOGIN_ERRORS.FAILED);
  const displayName =
    profile.displayName.trim().slice(0, DISPLAY_NAME_MAX_LENGTH) || email.split('@')[0] || email;
  return {
    provider: OAUTH_PROVIDERS.GOOGLE,
    subject: profile.id,
    email,
    emailVerified: profile._json.email_verified === true,
    displayName,
  };
}

/** Strategy: Google via Passport, authorization-code flow with state + PKCE kept in Redis. */
export class GoogleStrategy extends PassportStrategy(Strategy, GOOGLE_STRATEGY) {
  constructor(options: GoogleOAuthConfig, stateStore: RedisOAuthStateStore) {
    super({
      ...options,
      scope: ['openid', 'email', 'profile'],
      state: true,
      pkce: true,
      // @types/passport-oauth2 omits the 5-argument PKCE `store` overload the runtime uses.
      store: stateStore as unknown as StateStore,
    });
  }

  validate(_accessToken: string, _refreshToken: string, profile: Profile): OAuthProfile {
    return toOAuthProfile(profile);
  }
}

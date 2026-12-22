import type { OAuthProfile } from '../oauth/oauth-profile.js';

export const PENDING_OAUTH_SIGNUP_STORE = Symbol('PENDING_OAUTH_SIGNUP_STORE');

/** Holds a new OAuth profile until the person accepts ToS/Privacy; nothing hits the DB before that. */
export interface PendingOAuthSignupStore {
  /** Returns an unguessable id for the pending sign-up. */
  save(profile: OAuthProfile, ttlSeconds: number): Promise<string>;
  find(pendingSignupId: string): Promise<OAuthProfile | null>;
  /** Removes and returns the profile atomically; a second call returns null. */
  take(pendingSignupId: string): Promise<OAuthProfile | null>;
}

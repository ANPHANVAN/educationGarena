import type { OAuthLoginErrorCode, OAuthProviderCode } from '@educational-arena/shared';

/** Provider-neutral profile every OAuth strategy maps to. */
export type OAuthProfile = {
  provider: OAuthProviderCode;
  subject: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
};

/** Ends an OAuth sign-in with a redirect to `/login?error=<reason>`. */
export class OAuthLoginError extends Error {
  constructor(
    readonly reason: OAuthLoginErrorCode,
    options?: { cause?: unknown },
  ) {
    super(`OAuth login failed: ${reason}`, options);
    this.name = 'OAuthLoginError';
  }
}

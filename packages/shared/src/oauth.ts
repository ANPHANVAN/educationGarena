import { z } from 'zod';

export const OAUTH_PROVIDERS = { GOOGLE: 'google' } as const;
export type OAuthProviderCode = (typeof OAUTH_PROVIDERS)[keyof typeof OAUTH_PROVIDERS];

/** `?error=` values the API puts on `/login` when an OAuth sign-in does not finish. */
export const OAUTH_LOGIN_ERRORS = {
  UNAVAILABLE: 'oauth_unavailable',
  CANCELLED: 'oauth_cancelled',
  FAILED: 'oauth_failed',
  EMAIL_UNVERIFIED: 'oauth_email_unverified',
} as const;
export type OAuthLoginErrorCode = (typeof OAUTH_LOGIN_ERRORS)[keyof typeof OAUTH_LOGIN_ERRORS];

/** Profile awaiting ToS/Privacy consent before the account is created. */
export type PendingOAuthSignup = {
  provider: OAuthProviderCode;
  email: string;
  displayName: string;
};

export const completeOAuthSignupSchema = z.object({
  acceptTerms: z.literal(true, {
    error: 'Cần đồng ý Điều khoản sử dụng và Chính sách bảo mật',
  }),
});
export type CompleteOAuthSignupInput = z.infer<typeof completeOAuthSignupSchema>;

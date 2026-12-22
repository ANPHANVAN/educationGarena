import 'server-only';
import { ERROR_CODES, type PendingOAuthSignup } from '@educational-arena/shared';
import { FormAlert } from '@/components/ui/form-alert';
import { ApiError } from '@/lib/api';
import { serverApiFetch } from '@/lib/server-api';
import { GoogleSignInLink } from './google-sign-in';
import { OAuthSignupForm } from './oauth-signup-form';

async function findPendingSignup(): Promise<PendingOAuthSignup | null> {
  try {
    const { signup } = await serverApiFetch<{ signup: PendingOAuthSignup }>('/auth/oauth/pending');
    return signup;
  } catch (error) {
    if (error instanceof ApiError && error.code === ERROR_CODES.AUTH_OAUTH_SIGNUP_EXPIRED) return null;
    throw error;
  }
}

/** Reads the sign-up cookie, so render it inside a Suspense boundary. */
export async function OAuthSignupPanel() {
  const signup = await findPendingSignup();
  if (!signup) {
    return (
      <>
        <FormAlert tone="error">
          Phiên đăng ký bằng Google đã hết hạn. Đăng nhập Google lại để tiếp tục.
        </FormAlert>
        <GoogleSignInLink />
      </>
    );
  }
  return (
    <>
      <dl className="flex flex-col gap-3 text-sm">
        <div className="flex flex-col gap-0.5">
          <dt className="text-ink-muted">Tên hiển thị</dt>
          <dd className="font-medium text-ink">{signup.displayName}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-ink-muted">Email Google</dt>
          <dd className="font-medium break-all text-ink">{signup.email}</dd>
        </div>
      </dl>
      <OAuthSignupForm />
    </>
  );
}

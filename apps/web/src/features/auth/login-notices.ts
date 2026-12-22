import { OAUTH_LOGIN_ERRORS } from '@educational-arena/shared';

/** `?notice=` values other auth screens hand to /login. */
export const LOGIN_NOTICES = {
  PASSWORD_RESET: 'password-reset',
} as const;

export type LoginNotice = { tone: 'success' | 'error'; message: string };

const NOTICE_MESSAGES: Record<string, string> = {
  [LOGIN_NOTICES.PASSWORD_RESET]: 'Đã đặt mật khẩu mới. Đăng nhập lại bằng mật khẩu mới.',
};

/** `?error=` values the API redirects to when a Google sign-in does not finish. */
const ERROR_MESSAGES: Record<string, string> = {
  [OAUTH_LOGIN_ERRORS.UNAVAILABLE]:
    'Đăng nhập Google chưa được bật trên máy chủ này. Dùng email và mật khẩu.',
  [OAUTH_LOGIN_ERRORS.CANCELLED]: 'Đã huỷ đăng nhập Google.',
  [OAUTH_LOGIN_ERRORS.FAILED]: 'Không đăng nhập được bằng Google. Thử lại sau ít phút.',
  [OAUTH_LOGIN_ERRORS.EMAIL_UNVERIFIED]:
    'Email Google này chưa được xác minh. Xác minh email với Google hoặc đăng ký bằng mật khẩu.',
};

export function findLoginNotice(params: {
  notice?: string | string[];
  error?: string | string[];
}): LoginNotice | null {
  const error = typeof params.error === 'string' ? ERROR_MESSAGES[params.error] : undefined;
  if (error) return { tone: 'error', message: error };
  const notice = typeof params.notice === 'string' ? NOTICE_MESSAGES[params.notice] : undefined;
  return notice ? { tone: 'success', message: notice } : null;
}

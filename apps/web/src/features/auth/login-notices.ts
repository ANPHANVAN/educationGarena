/** `?notice=` values other auth screens hand to /login. */
export const LOGIN_NOTICES = {
  PASSWORD_RESET: 'password-reset',
} as const;

const NOTICE_MESSAGES: Record<string, string> = {
  [LOGIN_NOTICES.PASSWORD_RESET]: 'Đã đặt mật khẩu mới. Đăng nhập lại bằng mật khẩu mới.',
};

export function findLoginNotice(code: string | string[] | undefined): string | null {
  return typeof code === 'string' ? (NOTICE_MESSAGES[code] ?? null) : null;
}

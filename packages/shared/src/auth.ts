import { z } from 'zod';

const emailSchema = z
  .string({ error: 'Nhập email' })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'Email không hợp lệ' }));

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

const newPasswordSchema = z
  .string({ error: 'Nhập mật khẩu' })
  .min(PASSWORD_MIN_LENGTH, { error: `Mật khẩu cần ít nhất ${PASSWORD_MIN_LENGTH} ký tự` })
  .max(PASSWORD_MAX_LENGTH, { error: `Mật khẩu tối đa ${PASSWORD_MAX_LENGTH} ký tự` });

export const displayNameSchema = z
  .string({ error: 'Nhập tên hiển thị' })
  .trim()
  .min(1, { error: 'Nhập tên hiển thị' })
  .max(80, { error: 'Tên hiển thị tối đa 80 ký tự' });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: 'Nhập mật khẩu' }).min(1, { error: 'Nhập mật khẩu' }),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: emailSchema,
  password: newPasswordSchema,
  displayName: displayNameSchema,
  acceptTerms: z.literal(true, {
    error: 'Cần đồng ý Điều khoản sử dụng và Chính sách bảo mật',
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: z.string({ error: 'Thiếu mã đặt lại' }).min(1, { error: 'Thiếu mã đặt lại' }).max(256),
  password: newPasswordSchema,
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const sessionUserSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  displayName: z.string(),
  /** Center the user belongs to; drives `center` ownership in the bank. */
  organizationId: z.uuid().nullable(),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
});

export type SessionUser = z.infer<typeof sessionUserSchema>;

/** Legal documents a user accepts; bump `version` when the text changes. */
export const CONSENT_DOCUMENTS = {
  TERMS: { code: 'terms', version: '2026-12' },
  PRIVACY: { code: 'privacy', version: '2026-12' },
} as const;

export type ConsentDocument = (typeof CONSENT_DOCUMENTS)[keyof typeof CONSENT_DOCUMENTS];

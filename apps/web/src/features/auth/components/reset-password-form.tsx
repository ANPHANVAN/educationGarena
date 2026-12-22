'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ERROR_CODES,
  PASSWORD_MIN_LENGTH,
  resetPasswordSchema,
  type ResetPasswordInput,
} from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { TextField } from '@/components/ui/text-field';
import { ApiError } from '@/lib/api';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { resetPassword } from '../api';
import { LOGIN_NOTICES } from '../login-notices';

type FormError = 'invalid_link' | 'failed' | null;

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [formError, setFormError] = useState<FormError>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token },
  });

  async function saveNewPassword(values: ResetPasswordInput) {
    setFormError(null);
    try {
      await resetPassword(values);
      router.replace(`/login?notice=${LOGIN_NOTICES.PASSWORD_RESET}`);
    } catch (error) {
      if (error instanceof ApiError && error.code === ERROR_CODES.AUTH_RESET_TOKEN_INVALID) {
        setFormError('invalid_link');
        return;
      }
      if (!applyApiFieldErrors(error, setError)) setFormError('failed');
    }
  }

  return (
    <form onSubmit={handleSubmit(saveNewPassword)} noValidate className="flex flex-col gap-4">
      <input type="hidden" {...register('token')} />
      <TextField
        label="Mật khẩu mới"
        type="password"
        autoComplete="new-password"
        hint={`Ít nhất ${PASSWORD_MIN_LENGTH} ký tự`}
        error={errors.password?.message}
        {...register('password')}
      />
      {formError === 'invalid_link' ? (
        <FormAlert tone="error">
          Link đã hết hạn hoặc đã được dùng.{' '}
          <Link href="/forgot-password" className="font-medium underline underline-offset-2">
            Gửi link mới
          </Link>
        </FormAlert>
      ) : null}
      {formError === 'failed' ? (
        <FormAlert tone="error">Không đặt được mật khẩu. Thử lại sau ít phút.</FormAlert>
      ) : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Đang lưu…' : 'Đặt mật khẩu mới'}
      </Button>
    </form>
  );
}

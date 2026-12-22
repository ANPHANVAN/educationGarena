'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import {
  ERROR_CODES,
  PASSWORD_MIN_LENGTH,
  registerSchema,
  type RegisterInput,
} from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { TextField } from '@/components/ui/text-field';
import { ApiError } from '@/lib/api';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { register as registerAccount } from '../api';

type RegisterFormValues = z.input<typeof registerSchema>;

const linkClassName = 'text-primary underline underline-offset-2';

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues, unknown, RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  async function submitRegistration(values: RegisterInput) {
    setFormError(null);
    try {
      await registerAccount(values);
      router.replace('/app');
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.code === ERROR_CODES.AUTH_EMAIL_TAKEN) {
        setError('email', { message: 'Email này đã có tài khoản. Đăng nhập để tiếp tục.' });
        return;
      }
      if (!applyApiFieldErrors(error, setError)) {
        setFormError('Không tạo được tài khoản. Thử lại sau ít phút.');
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(submitRegistration)} noValidate className="flex flex-col gap-4">
      <TextField
        label="Tên hiển thị"
        autoComplete="name"
        error={errors.displayName?.message}
        {...register('displayName')}
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Mật khẩu"
        type="password"
        autoComplete="new-password"
        hint={`Ít nhất ${PASSWORD_MIN_LENGTH} ký tự`}
        error={errors.password?.message}
        {...register('password')}
      />

      <div className="flex flex-col gap-1">
        <label className="flex min-h-11 items-start gap-3 text-sm text-ink">
          <input
            type="checkbox"
            className="mt-1 size-4 shrink-0 accent-primary"
            aria-invalid={errors.acceptTerms ? true : undefined}
            {...register('acceptTerms')}
          />
          <span>
            Tôi đồng ý với{' '}
            <Link href="/terms" target="_blank" className={linkClassName}>
              Điều khoản sử dụng
            </Link>{' '}
            và{' '}
            <Link href="/privacy" target="_blank" className={linkClassName}>
              Chính sách bảo mật
            </Link>
            .
          </span>
        </label>
        {errors.acceptTerms ? (
          <p className="text-xs text-pen">{errors.acceptTerms.message}</p>
        ) : null}
      </div>

      {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}
      </Button>
    </form>
  );
}

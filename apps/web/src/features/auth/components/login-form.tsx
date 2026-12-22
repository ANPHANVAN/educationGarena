'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ERROR_CODES, loginSchema, type LoginInput } from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { TextField } from '@/components/ui/text-field';
import { ApiError } from '@/lib/api';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { login } from '../api';

function toLoginErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.code === ERROR_CODES.AUTH_INVALID_CREDENTIALS) {
    return 'Email hoặc mật khẩu không đúng.';
  }
  return 'Không đăng nhập được. Thử lại sau ít phút.';
}

export function LoginForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function submitLogin(values: LoginInput) {
    setFormError(null);
    try {
      await login(values);
      router.replace('/app');
      router.refresh();
    } catch (error) {
      if (!applyApiFieldErrors(error, setError)) setFormError(toLoginErrorMessage(error));
    }
  }

  return (
    <form onSubmit={handleSubmit(submitLogin)} noValidate className="flex flex-col gap-4">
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
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Link
        href="/forgot-password"
        className="-my-2 inline-flex min-h-11 items-center self-end text-sm font-medium text-primary underline-offset-2 hover:underline"
      >
        Quên mật khẩu?
      </Link>
      {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </Button>
    </form>
  );
}

'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { TextField } from '@/components/ui/text-field';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { requestPasswordReset } from '../api';

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  async function sendResetLink(values: ForgotPasswordInput) {
    setFormError(null);
    try {
      await requestPasswordReset(values);
      setSentTo(values.email);
    } catch (error) {
      if (!applyApiFieldErrors(error, setError)) {
        setFormError('Không gửi được yêu cầu. Thử lại sau ít phút.');
      }
    }
  }

  if (sentTo) {
    return (
      <FormAlert tone="success">
        Nếu <span className="break-all font-medium">{sentTo}</span> có tài khoản, link đặt lại mật
        khẩu đã được gửi tới email đó. Kiểm tra cả mục Spam. Link chỉ dùng được một lần.
      </FormAlert>
    );
  }

  return (
    <form onSubmit={handleSubmit(sendResetLink)} noValidate className="flex flex-col gap-4">
      <TextField
        label="Email đã đăng ký"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Đang gửi…' : 'Gửi link đặt lại'}
      </Button>
    </form>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import {
  ERROR_CODES,
  completeOAuthSignupSchema,
  type CompleteOAuthSignupInput,
} from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { ApiError } from '@/lib/api';
import { completeOAuthSignup } from '../api';

type OAuthSignupFormValues = z.input<typeof completeOAuthSignupSchema>;

const linkClassName = 'text-primary underline underline-offset-2';

export function OAuthSignupForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OAuthSignupFormValues, unknown, CompleteOAuthSignupInput>({
    resolver: zodResolver(completeOAuthSignupSchema),
  });

  async function submitConsent(values: CompleteOAuthSignupInput) {
    setFormError(null);
    try {
      await completeOAuthSignup(values);
      router.replace('/app');
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.code === ERROR_CODES.AUTH_OAUTH_SIGNUP_EXPIRED) {
        setFormError('Phiên đăng ký đã hết hạn. Đăng nhập Google lại để tiếp tục.');
        return;
      }
      if (error instanceof ApiError && error.code === ERROR_CODES.AUTH_EMAIL_TAKEN) {
        setFormError('Email này đã có tài khoản. Đăng nhập để tiếp tục.');
        return;
      }
      setFormError('Không tạo được tài khoản. Thử lại sau ít phút.');
    }
  }

  return (
    <form onSubmit={handleSubmit(submitConsent)} noValidate className="flex flex-col gap-4">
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

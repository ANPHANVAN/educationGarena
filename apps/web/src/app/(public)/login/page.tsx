import { Suspense } from 'react';
import Link from 'next/link';
import { AuthCard } from '@/components/auth-card';
import { AuthDivider, GoogleSignInLink } from '@/features/auth/components/google-sign-in';
import { LoginForm } from '@/features/auth/components/login-form';
import { LoginNotice } from '@/features/auth/components/login-notice';
import type { PageSearchParams } from '@/lib/search-params';

export default function LoginPage({ searchParams }: { searchParams: PageSearchParams }) {
  return (
    <AuthCard
      title="Đăng nhập"
      footer={
        <>
          Chưa có tài khoản?{' '}
          <Link href="/register" className="font-medium text-primary underline underline-offset-2">
            Tạo tài khoản
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <LoginNotice searchParams={searchParams} />
      </Suspense>
      <LoginForm />
      <AuthDivider />
      <GoogleSignInLink />
    </AuthCard>
  );
}

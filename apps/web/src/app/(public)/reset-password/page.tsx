import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthCard } from '@/components/auth-card';
import { PageLoading } from '@/components/page-loading';
import { ResetPasswordPanel } from '@/features/auth/components/reset-password-panel';
import type { PageSearchParams } from '@/lib/search-params';

export const metadata: Metadata = {
  title: 'Đặt mật khẩu mới · Educational Arena',
  referrer: 'no-referrer',
};

export default function ResetPasswordPage({ searchParams }: { searchParams: PageSearchParams }) {
  return (
    <AuthCard
      title="Đặt mật khẩu mới"
      description="Sau khi đặt, mọi phiên đăng nhập cũ của tài khoản sẽ bị đăng xuất."
    >
      <Suspense fallback={<PageLoading />}>
        <ResetPasswordPanel searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

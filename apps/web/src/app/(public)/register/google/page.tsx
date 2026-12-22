import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthCard } from '@/components/auth-card';
import { PageLoading } from '@/components/page-loading';
import { OAuthSignupPanel } from '@/features/auth/components/oauth-signup-panel';

export const metadata: Metadata = { title: 'Hoàn tất đăng ký · Educational Arena' };

export default function GoogleSignupPage() {
  return (
    <AuthCard
      title="Hoàn tất đăng ký"
      description="Tài khoản sẽ dùng email Google bên dưới. Đồng ý điều khoản để tạo tài khoản."
    >
      <Suspense fallback={<PageLoading />}>
        <OAuthSignupPanel />
      </Suspense>
    </AuthCard>
  );
}

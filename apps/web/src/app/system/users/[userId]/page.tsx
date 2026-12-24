import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoading } from '@/components/page-loading';
import { UserAccessPanel } from '@/features/identity-admin/components/user-access-panel';

export const metadata: Metadata = { title: 'Phân quyền người dùng · Educational Arena' };

export default function UserAccessPage({ params }: { params: Promise<{ userId: string }> }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <UserAccessPanel params={params} />
    </Suspense>
  );
}

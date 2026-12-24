import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoading } from '@/components/page-loading';
import { UserListPanel } from '@/features/identity-admin/components/user-list-panel';
import type { PageSearchParams } from '@/lib/search-params';

export const metadata: Metadata = { title: 'Người dùng · Educational Arena' };

export default function UsersPage({ searchParams }: { searchParams: PageSearchParams }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <UserListPanel searchParams={searchParams} />
    </Suspense>
  );
}

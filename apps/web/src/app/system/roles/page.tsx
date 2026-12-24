import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoading } from '@/components/page-loading';
import { RoleListPanel } from '@/features/identity-admin/components/role-list-panel';

export const metadata: Metadata = { title: 'Vai trò · Educational Arena' };

export default function RolesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <RoleListPanel />
    </Suspense>
  );
}

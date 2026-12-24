import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoading } from '@/components/page-loading';
import { RolePermissionPanel } from '@/features/identity-admin/components/role-permission-panel';

export const metadata: Metadata = { title: 'Quyền của vai trò · Educational Arena' };

export default function RolePermissionPage({ params }: { params: Promise<{ roleCode: string }> }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <RolePermissionPanel params={params} />
    </Suspense>
  );
}

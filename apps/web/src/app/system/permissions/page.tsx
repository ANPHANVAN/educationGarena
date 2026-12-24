import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoading } from '@/components/page-loading';
import { PermissionListPanel } from '@/features/identity-admin/components/permission-list-panel';

export const metadata: Metadata = { title: 'Quyền · Educational Arena' };

export default function PermissionsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <PermissionListPanel />
    </Suspense>
  );
}

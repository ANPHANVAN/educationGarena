import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoading } from '@/components/page-loading';
import { MasterDataHub } from '@/features/identity-admin/components/master-data-hub';

export const metadata: Metadata = { title: 'Master data · Educational Arena' };

export default function MasterDataPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <MasterDataHub />
    </Suspense>
  );
}

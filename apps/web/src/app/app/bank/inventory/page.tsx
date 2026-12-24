import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { InventoryPanel } from '@/features/bank/inventory/inventory-panel';
import type { PageSearchParams } from '@/lib/search-params';

export default function InventoryPage({ searchParams }: { searchParams: PageSearchParams }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <InventoryPanel searchParams={searchParams} />
    </Suspense>
  );
}

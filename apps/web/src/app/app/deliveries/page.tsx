import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { ModulePlaceholder } from '@/features/shell/components/module-placeholder';

export default function DeliveriesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ModulePlaceholder menuKey="deliveries" />
    </Suspense>
  );
}

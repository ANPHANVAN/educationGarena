import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { ModulePlaceholder } from '@/features/shell/components/module-placeholder';

export default function ClassesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ModulePlaceholder menuKey="classes" />
    </Suspense>
  );
}

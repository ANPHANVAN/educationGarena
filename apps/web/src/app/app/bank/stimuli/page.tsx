import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { StimulusListPanel } from '@/features/bank/stimuli/stimulus-panels';
import type { PageSearchParams } from '@/lib/search-params';

export default function StimuliPage({ searchParams }: { searchParams: PageSearchParams }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <StimulusListPanel searchParams={searchParams} />
    </Suspense>
  );
}

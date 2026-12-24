import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { ReviewQueuePanel } from '@/features/bank/review/review-queue-panel';
import type { PageSearchParams } from '@/lib/search-params';

export default function ReviewQueuePage({ searchParams }: { searchParams: PageSearchParams }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ReviewQueuePanel searchParams={searchParams} />
    </Suspense>
  );
}

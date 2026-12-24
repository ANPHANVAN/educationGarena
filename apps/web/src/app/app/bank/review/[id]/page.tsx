import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { ReviewDetailPanel } from '@/features/bank/review/review-detail-panel';

export default function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ReviewDetailPanel params={params} />
    </Suspense>
  );
}

import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { QuestionDetailPanel } from '@/features/bank/components/question-detail-panel';

export default function QuestionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <QuestionDetailPanel params={params} />
    </Suspense>
  );
}

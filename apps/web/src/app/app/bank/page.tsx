import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { QuestionListPanel } from '@/features/bank/components/question-list-panel';
import type { PageSearchParams } from '@/lib/search-params';

export default function BankPage({ searchParams }: { searchParams: PageSearchParams }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <QuestionListPanel searchParams={searchParams} />
    </Suspense>
  );
}

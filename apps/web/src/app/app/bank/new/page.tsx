import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { NewQuestionPanel } from '@/features/bank/components/question-editor-panel';

export default function NewQuestionPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewQuestionPanel />
    </Suspense>
  );
}

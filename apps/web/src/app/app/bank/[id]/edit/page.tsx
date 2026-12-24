import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { EditQuestionPanel } from '@/features/bank/components/question-editor-panel';

export default function EditQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <EditQuestionPanel params={params} />
    </Suspense>
  );
}

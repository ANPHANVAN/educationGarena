import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { EditStimulusPanel } from '@/features/bank/stimuli/stimulus-panels';

export default function EditStimulusPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <EditStimulusPanel params={params} />
    </Suspense>
  );
}

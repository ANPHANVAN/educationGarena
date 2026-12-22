import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { NewStimulusPanel } from '@/features/bank/stimuli/stimulus-panels';

export default function NewStimulusPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewStimulusPanel />
    </Suspense>
  );
}

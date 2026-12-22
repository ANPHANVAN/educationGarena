import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { StimulusListPanel } from '@/features/bank/stimuli/stimulus-panels';

export default function StimuliPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <StimulusListPanel />
    </Suspense>
  );
}

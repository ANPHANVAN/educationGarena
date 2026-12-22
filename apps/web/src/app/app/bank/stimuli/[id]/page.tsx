import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { StimulusDetailPanel } from '@/features/bank/stimuli/stimulus-panels';

export default function StimulusDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <StimulusDetailPanel params={params} />
    </Suspense>
  );
}

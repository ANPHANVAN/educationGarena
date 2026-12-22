import { Suspense } from 'react';
import { PageLoading } from '@/components/page-loading';
import { HomeHub } from '@/features/shell/components/home-hub';

export default function AppHomePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <HomeHub />
    </Suspense>
  );
}

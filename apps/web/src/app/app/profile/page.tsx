import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageLoading } from '@/components/page-loading';
import { ProfilePanel } from '@/features/profile/components/profile-panel';

export const metadata: Metadata = { title: 'Hồ sơ · Educational Arena' };

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ProfilePanel />
    </Suspense>
  );
}

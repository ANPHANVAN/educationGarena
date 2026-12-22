import { Suspense } from 'react';
import { requireCurrentUser } from '@/features/auth/session';
import { LogoutButton } from '@/features/auth/components/logout-button';

async function AppHome() {
  const user = await requireCurrentUser();
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl">Xin chào, {user.displayName}</h1>
        <p className="mt-1 text-sm text-ink-muted">{user.email}</p>
      </div>
      <LogoutButton />
    </header>
  );
}

export default function AppHomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <Suspense fallback={<p className="text-ink-muted">Đang tải…</p>}>
        <AppHome />
      </Suspense>
    </main>
  );
}

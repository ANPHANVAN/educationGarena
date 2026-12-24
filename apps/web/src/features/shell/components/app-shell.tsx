import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import { SiteFooter } from '@/components/site-footer';
import { AppHeaderAccount } from './app-header';

type AppShellProps = { children: ReactNode; mode?: 'teacher' };

/** Signed-in chrome shared by `/app` and `/system`. */
export function AppShell({ children, mode }: AppShellProps) {
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-14 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/app" className="whitespace-nowrap text-base font-bold text-ink">
            Educational Arena
          </Link>
          <Suspense fallback={null}>
            <AppHeaderAccount />
          </Suspense>
        </div>
      </header>
      <main
        data-mode={mode}
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12"
      >
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

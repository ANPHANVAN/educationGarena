import type { ReactNode } from 'react';
import Link from 'next/link';
import { SiteFooter } from '@/components/site-footer';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-14 w-full max-w-5xl items-center justify-between gap-4 px-6">
          <Link href="/" className="text-base font-bold text-ink">
            Educational Arena
          </Link>
          <nav aria-label="Tài khoản" className="flex items-center gap-4 text-sm font-medium">
            <Link href="/login" className="text-primary underline-offset-2 hover:underline">
              Đăng nhập
            </Link>
            <Link href="/register" className="text-primary underline-offset-2 hover:underline">
              Đăng ký
            </Link>
          </nav>
        </div>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
    </>
  );
}

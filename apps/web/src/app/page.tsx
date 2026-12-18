import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-3xl">Educational Arena</h1>
      <p className="text-lg text-ink-muted">
        Monorepo Next.js + NestJS. Đăng nhập dummy để vào Home hub và xem seed taxonomy Toán.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover"
        >
          Đăng nhập
        </Link>
        <Link
          href="/app"
          className="inline-flex min-h-11 items-center rounded-md border border-line-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-sunken"
        >
          Vào Home hub
        </Link>
      </div>
    </main>
  );
}

import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-medium tracking-wide text-zinc-500">Educational Arena</p>
      <h1 className="text-4xl font-semibold tracking-tight">Init scaffold sẵn sàng</h1>
      <p className="max-w-xl text-lg text-zinc-600">
        Monorepo Next.js + NestJS. Đăng nhập dummy để vào Home hub và xem seed taxonomy Toán.
      </p>
      <div className="flex gap-3">
        <Link
          href="/login"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
        >
          Đăng nhập
        </Link>
        <Link
          href="/app"
          className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-100"
        >
          Vào /app
        </Link>
      </div>
    </main>
  );
}

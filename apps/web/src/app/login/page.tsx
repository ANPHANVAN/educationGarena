'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('teacher@demo.local');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      router.push('/app');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center gap-6 px-6 py-16">
      <div>
        <h1 className="text-3xl">Đăng nhập</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Dummy: <span className="font-mono">teacher@demo.local</span> / <span className="font-mono">password123</span>
        </p>
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6">
        <label className="flex flex-col gap-1 text-sm font-medium text-ink-muted">
          Email
          <input
            className="min-h-11 rounded-md border border-line-strong bg-surface px-3 text-base font-normal text-ink"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-ink-muted">
          Mật khẩu
          <input
            className="min-h-11 rounded-md border border-line-strong bg-surface px-3 text-base font-normal text-ink"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
            minLength={8}
          />
        </label>
        {error ? (
          <p role="alert" className="rounded-md bg-pen-subtle px-3 py-2 text-sm text-pen">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={loading}
          className="min-h-11 rounded-md bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
        >
          {loading ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
      </form>
    </main>
  );
}

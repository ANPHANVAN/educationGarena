'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch } from '../../lib/api';

type SessionUser = {
  id: string;
  email: string;
  displayName: string;
  roles: string[];
  permissions: string[];
};

type Subject = {
  id: string;
  code: string;
  name: string;
  topics: Array<{ id: string; code: string; name: string; depth: number; parentId: string | null }>;
};

export default function AppHomePage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await apiFetch<{ user: SessionUser }>('/auth/me');
        if (cancelled) return;
        setUser(me.user);
        const data = await apiFetch<Subject[]>('/taxonomy/subjects');
        if (!cancelled) setSubjects(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load');
          router.replace('/login');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function logout() {
    await apiFetch('/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-ink-muted">{error ?? 'Đang tải…'}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl">Xin chào, {user.displayName}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {user.email} · vai trò: {user.roles.join(', ')}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-md border border-line-strong bg-surface px-3 text-sm font-medium text-ink hover:bg-sunken"
          >
            Trang chủ
          </Link>
          <button
            type="button"
            onClick={logout}
            className="min-h-11 rounded-md border border-line-strong bg-surface px-3 text-sm font-medium text-ink hover:bg-sunken"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      <section className="rounded-lg border border-line bg-surface p-5">
        <h2 className="text-xl">Quyền</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {user.permissions.map((code) => (
            <li key={code} className="rounded-md bg-sunken px-2 py-1 font-mono text-xs text-ink">
              {code}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-lg border border-line bg-surface p-5">
        <h2 className="text-xl">Taxonomy seed (Toán)</h2>
        <div className="mt-4 space-y-4">
          {subjects.map((subject) => (
            <div key={subject.id}>
              <p className="font-semibold">
                {subject.name} <span className="font-mono text-xs font-normal text-ink-subtle">({subject.code})</span>
              </p>
              <ul className="mt-2 space-y-1 text-sm text-ink">
                {subject.topics.map((topic) => (
                  <li key={topic.id} style={{ paddingLeft: `${(topic.depth - 1) * 16}px` }}>
                    L{topic.depth}: {topic.name}{' '}
                    <span className="font-mono text-xs text-ink-subtle">{topic.code}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

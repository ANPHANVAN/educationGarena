import { requireCurrentUser } from '@/features/auth/session';
import { ProfileForm } from './profile-form';

export async function ProfilePanel() {
  const user = await requireCurrentUser();
  return (
    <section className="flex max-w-xl flex-col gap-6">
      <h1 className="text-3xl">Hồ sơ</h1>
      <dl className="rounded-lg border border-line bg-surface p-4">
        <dt className="text-sm font-medium text-ink-muted">Email đăng nhập</dt>
        <dd className="mt-1 break-all text-ink">{user.email}</dd>
      </dl>
      <ProfileForm displayName={user.displayName} />
    </section>
  );
}

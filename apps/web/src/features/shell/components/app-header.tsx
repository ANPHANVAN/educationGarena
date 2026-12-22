import Link from 'next/link';
import { UserRound } from 'lucide-react';
import { LogoutButton } from '@/features/auth/components/logout-button';
import { requireCurrentUser } from '@/features/auth/session';

export async function AppHeaderAccount() {
  const user = await requireCurrentUser();
  return (
    <nav aria-label="Tài khoản" className="flex items-center gap-2">
      <Link
        href="/app/profile"
        aria-label={`Hồ sơ của ${user.displayName}`}
        className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium text-ink hover:bg-sunken"
      >
        <UserRound aria-hidden className="size-4 shrink-0 text-ink-muted" />
        <span className="hidden max-w-40 truncate sm:inline">{user.displayName}</span>
      </Link>
      <LogoutButton />
    </nav>
  );
}

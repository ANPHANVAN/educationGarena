import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { PERMISSIONS } from '@educational-arena/shared';
import { AccessDenied } from '@/components/access-denied';
import { requireCurrentUser } from '@/features/auth/session';
import { listAdminRoles } from '../queries';
import { AdminPageHeader } from './admin-page-header';

export async function RoleListPanel() {
  const actor = await requireCurrentUser();
  if (!actor.permissions.includes(PERMISSIONS.USER_ROLE_GRANT)) {
    return <AccessDenied title="Vai trò" />;
  }

  const roles = await listAdminRoles();

  return (
    <section className="flex flex-col gap-6">
      <AdminPageHeader backHref="/system/master-data" backLabel="Về Master data" title="Vai trò">
        Vai trò là bộ quyền đặt sẵn để gán cho tài khoản. Menu và API chỉ xét quyền, không xét tên
        vai trò.
      </AdminPageHeader>

      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {roles.map((role) => (
          <li key={role.code}>
            <Link
              href={`/system/roles/${encodeURIComponent(role.code)}`}
              className="flex min-h-11 items-center justify-between gap-4 px-4 py-3 hover:bg-sunken"
            >
              <span className="flex min-w-0 flex-col gap-1">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold text-ink">{role.name}</span>
                  <code className="font-mono text-xs text-ink-subtle">{role.code}</code>
                </span>
                <span className="text-sm text-ink-muted tabular-nums">
                  {role.permissionCodes.length} quyền · {role.userCount} người dùng
                </span>
              </span>
              <ChevronRight aria-hidden className="size-5 shrink-0 text-ink-subtle" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

import Link from 'next/link';
import { PERMISSIONS } from '@educational-arena/shared';
import { AccessDenied } from '@/components/access-denied';
import { requireCurrentUser } from '@/features/auth/session';
import { describePermission, toRoleNameByCode } from '../labels';
import { listAdminPermissions, listAdminRoles } from '../queries';
import { AdminPageHeader } from './admin-page-header';

export async function PermissionListPanel() {
  const actor = await requireCurrentUser();
  if (!actor.permissions.includes(PERMISSIONS.USER_ROLE_GRANT)) {
    return <AccessDenied title="Quyền" />;
  }

  const [permissions, roles] = await Promise.all([listAdminPermissions(), listAdminRoles()]);
  const roleNameByCode = toRoleNameByCode(roles);

  return (
    <section className="flex flex-col gap-6">
      <AdminPageHeader backHref="/system/master-data" backLabel="Về Master data" title="Quyền">
        Danh mục quyền do hệ thống định nghĩa. Gán quyền cho vai trò ở màn Vai trò, hoặc cấp riêng
        cho một tài khoản ở màn Người dùng.
      </AdminPageHeader>

      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {permissions.map((permission) => {
          const info = describePermission(permission.code);
          return (
            <li key={permission.code} className="flex flex-col gap-2 px-4 py-3">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-semibold text-ink">{info.label}</span>
                <code className="font-mono text-xs text-ink-subtle">{permission.code}</code>
                <span className="text-xs text-ink-subtle">{info.groupLabel}</span>
              </span>
              {info.description ? (
                <span className="text-sm text-ink-muted">{info.description}</span>
              ) : null}
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="text-ink-muted">Vai trò:</span>
                {permission.roleCodes.length === 0 ? (
                  <span className="text-ink-subtle">Chưa vai trò nào</span>
                ) : (
                  permission.roleCodes.map((roleCode) => (
                    <Link
                      key={roleCode}
                      href={`/system/roles/${encodeURIComponent(roleCode)}`}
                      className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-2"
                    >
                      {roleNameByCode.get(roleCode) ?? roleCode}
                    </Link>
                  ))
                )}
              </span>
              {permission.directUserCount > 0 ? (
                <span className="text-xs text-ink-subtle tabular-nums">
                  Cấp trực tiếp cho {permission.directUserCount} tài khoản
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

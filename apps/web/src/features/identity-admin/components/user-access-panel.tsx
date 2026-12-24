import { notFound } from 'next/navigation';
import {
  isPrivilegedPermission,
  isPrivilegedRole,
  PERMISSIONS,
  USER_STATUSES,
  type AdminRole,
  type AdminUserDetail,
} from '@educational-arena/shared';
import { AccessDenied } from '@/components/access-denied';
import { requireCurrentUser } from '@/features/auth/session';
import { describePermission, formatDate } from '../labels';
import { findAdminUser, listAdminRoles } from '../queries';
import { AccessToggleList, type AccessToggleItem } from './access-toggle-list';
import { AdminPageHeader } from './admin-page-header';

const ADMIN_ONLY_REASON = 'Chỉ Quản trị toàn quyền cấp hoặc thu mục này';

function toRoleItems(user: AdminUserDetail, roles: AdminRole[], isSystemAdmin: boolean) {
  return roles.map(
    (role): AccessToggleItem => ({
      code: role.code,
      label: role.name,
      description: `${role.permissionCodes.length} quyền`,
      isGranted: user.roleCodes.includes(role.code),
      lockedReason: isPrivilegedRole(role.code) && !isSystemAdmin ? ADMIN_ONLY_REASON : null,
    }),
  );
}

function toDirectPermissionItems(user: AdminUserDetail, isSystemAdmin: boolean) {
  return Object.values(PERMISSIONS).map((code): AccessToggleItem => {
    const info = describePermission(code);
    const isDirect = user.directPermissionCodes.includes(code);
    const isFromRole = !isDirect && user.effectivePermissionCodes.includes(code);
    return {
      code,
      label: info.label,
      description: info.description,
      groupLabel: info.groupLabel,
      note: isFromRole ? 'Đã có qua vai trò' : undefined,
      isGranted: isDirect,
      lockedReason: isPrivilegedPermission(code) && !isSystemAdmin ? ADMIN_ONLY_REASON : null,
    };
  });
}

export async function UserAccessPanel({ params }: { params: Promise<{ userId: string }> }) {
  const actor = await requireCurrentUser();
  if (!actor.permissions.includes(PERMISSIONS.USER_ROLE_GRANT)) {
    return <AccessDenied title="Phân quyền người dùng" />;
  }

  const { userId } = await params;
  const [user, roles] = await Promise.all([findAdminUser(userId), listAdminRoles()]);
  if (!user) notFound();
  const isSystemAdmin = actor.permissions.includes(PERMISSIONS.ADMIN_ALL);

  return (
    <section className="flex flex-col gap-8">
      <AdminPageHeader
        backHref="/system/users"
        backLabel="Về danh sách người dùng"
        title={user.displayName}
      >
        <span className="break-all">{user.email}</span>
        {' · '}Tạo ngày {formatDate(user.createdAt)}
        {user.status === USER_STATUSES.DISABLED ? (
          <span className="font-medium text-flag-text"> · Đã khóa</span>
        ) : null}
      </AdminPageHeader>

      <section aria-labelledby="user-roles" className="flex flex-col gap-3">
        <h2 id="user-roles" className="text-xl">
          Vai trò
        </h2>
        <p className="max-w-prose text-sm text-ink-muted">
          Một tài khoản có thể giữ nhiều vai trò; quyền hiệu lực là hợp của mọi vai trò cộng quyền
          cấp trực tiếp. Thay đổi có hiệu lực ngay, không cần đăng nhập lại.
        </p>
        <AccessToggleList
          target={{ kind: 'user-role', userId: user.id }}
          items={toRoleItems(user, roles, isSystemAdmin)}
        />
      </section>

      <section aria-labelledby="user-direct-permissions" className="flex flex-col gap-3">
        <h2 id="user-direct-permissions" className="text-xl">
          Quyền cấp trực tiếp
        </h2>
        <p className="max-w-prose text-sm text-ink-muted">
          Dùng khi chỉ tài khoản này cần thêm một quyền mà vai trò không có.
        </p>
        <AccessToggleList
          target={{ kind: 'user-permission', userId: user.id }}
          items={toDirectPermissionItems(user, isSystemAdmin)}
        />
      </section>

      <section aria-labelledby="user-effective-permissions" className="flex flex-col gap-3">
        <h2 id="user-effective-permissions" className="text-xl">
          Quyền hiệu lực
        </h2>
        {user.effectivePermissionCodes.length === 0 ? (
          <p className="text-sm text-ink-muted">Tài khoản chưa có quyền nào.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {user.effectivePermissionCodes.map((code) => (
              <li
                key={code}
                className="rounded-md border border-line bg-surface px-2 py-1 text-sm text-ink"
              >
                {describePermission(code).label}
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  isPinnedRolePermission,
  PERMISSIONS,
  type AdminRole,
} from '@educational-arena/shared';
import { AccessDenied } from '@/components/access-denied';
import { requireCurrentUser } from '@/features/auth/session';
import { describePermission } from '../labels';
import { findAdminRole } from '../queries';
import { AccessToggleList, type AccessToggleItem } from './access-toggle-list';
import { AdminPageHeader } from './admin-page-header';

function toPermissionItems(role: AdminRole, isSystemAdmin: boolean) {
  return Object.values(PERMISSIONS).map((code): AccessToggleItem => {
    const info = describePermission(code);
    let lockedReason: string | null = null;
    if (!isSystemAdmin) lockedReason = 'Chỉ xem';
    else if (isPinnedRolePermission(role.code, code)) {
      lockedReason = 'Vai trò quản trị luôn giữ quyền này';
    }
    return {
      code,
      label: info.label,
      description: info.description,
      groupLabel: info.groupLabel,
      isGranted: role.permissionCodes.includes(code),
      lockedReason,
    };
  });
}

export async function RolePermissionPanel({ params }: { params: Promise<{ roleCode: string }> }) {
  const actor = await requireCurrentUser();
  if (!actor.permissions.includes(PERMISSIONS.USER_ROLE_GRANT)) {
    return <AccessDenied title="Quyền của vai trò" />;
  }

  const { roleCode } = await params;
  const role = await findAdminRole(decodeURIComponent(roleCode));
  if (!role) notFound();
  const isSystemAdmin = actor.permissions.includes(PERMISSIONS.ADMIN_ALL);

  return (
    <section className="flex flex-col gap-6">
      <AdminPageHeader backHref="/system/roles" backLabel="Về danh sách vai trò" title={role.name}>
        <code className="font-mono text-sm">{role.code}</code>
        {' · '}
        <Link
          href={`/system/users?roleCode=${encodeURIComponent(role.code)}`}
          className="font-medium text-primary underline underline-offset-2"
        >
          <span className="tabular-nums">{role.userCount}</span> người dùng có vai trò này
        </Link>
      </AdminPageHeader>

      <p className="max-w-prose text-sm text-ink-muted">
        {isSystemAdmin
          ? 'Đổi quyền ở đây áp dụng ngay cho mọi tài khoản giữ vai trò này, không cần đăng nhập lại. Mỗi thay đổi được ghi audit.'
          : 'Chỉ Quản trị toàn quyền sửa được quyền của vai trò. Bạn đang xem ở chế độ chỉ đọc.'}
      </p>

      <AccessToggleList
        target={{ kind: 'role-permission', roleCode: role.code }}
        items={toPermissionItems(role, isSystemAdmin)}
      />
    </section>
  );
}

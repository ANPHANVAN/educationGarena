import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import {
  adminUserListQuerySchema,
  PERMISSIONS,
  USER_STATUSES,
  type AdminRole,
  type AdminUserListQuery,
  type AdminUserSummary,
} from '@educational-arena/shared';
import { AccessDenied } from '@/components/access-denied';
import { buttonClassName } from '@/components/ui/button';
import { requireCurrentUser } from '@/features/auth/session';
import { firstSearchParam, type PageSearchParams } from '@/lib/search-params';
import { toRoleNameByCode } from '../labels';
import { listAdminRoles, listAdminUsers } from '../queries';
import { AdminPageHeader } from './admin-page-header';
import { RoleTags } from './role-tags';

async function parseUserListQuery(searchParams: PageSearchParams): Promise<AdminUserListQuery> {
  const params = await searchParams;
  const parsed = adminUserListQuerySchema.safeParse({
    q: firstSearchParam(params.q),
    roleCode: firstSearchParam(params.roleCode),
    page: firstSearchParam(params.page),
  });
  return parsed.success ? parsed.data : { q: undefined, roleCode: undefined, page: 1 };
}

function toPageHref(query: AdminUserListQuery, page: number): string {
  const params = new URLSearchParams({ page: String(page) });
  if (query.q) params.set('q', query.q);
  if (query.roleCode) params.set('roleCode', query.roleCode);
  return `/system/users?${params.toString()}`;
}

function UserFilterForm({ query, roles }: { query: AdminUserListQuery; roles: AdminRole[] }) {
  return (
    <form
      method="get"
      action="/system/users"
      role="search"
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-end"
    >
      <div className="flex flex-1 flex-col gap-1">
        <label htmlFor="user-search" className="text-sm font-medium text-ink-muted">
          Email hoặc tên
        </label>
        <input
          id="user-search"
          name="q"
          type="search"
          defaultValue={query.q ?? ''}
          className="min-h-11 rounded-md border border-line-strong bg-surface px-3 text-base text-ink"
        />
      </div>
      <div className="flex flex-col gap-1 sm:w-56">
        <label htmlFor="user-role" className="text-sm font-medium text-ink-muted">
          Vai trò
        </label>
        <select
          id="user-role"
          name="roleCode"
          defaultValue={query.roleCode ?? ''}
          className="min-h-11 rounded-md border border-line-strong bg-surface px-3 text-base text-ink"
        >
          <option value="">Tất cả vai trò</option>
          {roles.map((role) => (
            <option key={role.code} value={role.code}>
              {role.name}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className={buttonClassName('primary')}>
        Lọc người dùng
      </button>
    </form>
  );
}

function UserRow({ user, roleNameByCode }: { user: AdminUserSummary; roleNameByCode: Map<string, string> }) {
  return (
    <Link
      href={`/system/users/${user.id}`}
      className="flex min-h-11 items-center justify-between gap-4 px-4 py-3 hover:bg-sunken"
    >
      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold text-ink">{user.displayName}</span>
          {user.status === USER_STATUSES.DISABLED ? (
            <span className="text-xs font-medium text-flag-text">Đã khóa</span>
          ) : null}
        </span>
        <span className="break-all text-sm text-ink-muted">{user.email}</span>
        <RoleTags roleCodes={user.roleCodes} roleNameByCode={roleNameByCode} />
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-ink-subtle" />
    </Link>
  );
}

export async function UserListPanel({ searchParams }: { searchParams: PageSearchParams }) {
  const actor = await requireCurrentUser();
  if (!actor.permissions.includes(PERMISSIONS.USER_ROLE_GRANT)) {
    return <AccessDenied title="Người dùng" />;
  }

  const query = await parseUserListQuery(searchParams);
  const [userPage, roles] = await Promise.all([listAdminUsers(query), listAdminRoles()]);
  const roleNameByCode = toRoleNameByCode(roles);
  const pageCount = Math.max(1, Math.ceil(userPage.total / userPage.pageSize));

  return (
    <section className="flex flex-col gap-6">
      <AdminPageHeader backHref="/system/master-data" backLabel="Về Master data" title="Người dùng">
        <span className="tabular-nums">{userPage.total}</span> tài khoản
        {query.q || query.roleCode ? ' khớp bộ lọc' : ''}. Chọn một tài khoản để gán vai trò và
        quyền.
      </AdminPageHeader>

      <UserFilterForm query={query} roles={roles} />

      {userPage.items.length === 0 ? (
        <p className="rounded-lg border border-line bg-surface p-6 text-ink-muted">
          Không có tài khoản nào khớp bộ lọc.
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {userPage.items.map((user) => (
            <li key={user.id}>
              <UserRow user={user} roleNameByCode={roleNameByCode} />
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 ? (
        <nav aria-label="Phân trang" className="flex items-center justify-between gap-4">
          {userPage.page > 1 ? (
            <Link href={toPageHref(query, userPage.page - 1)} className={buttonClassName('secondary')}>
              Trang trước
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-ink-muted tabular-nums">
            Trang {userPage.page} / {pageCount}
          </span>
          {userPage.page < pageCount ? (
            <Link href={toPageHref(query, userPage.page + 1)} className={buttonClassName('secondary')}>
              Trang sau
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </section>
  );
}

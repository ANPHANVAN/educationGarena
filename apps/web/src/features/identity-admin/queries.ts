import 'server-only';
import {
  ERROR_CODES,
  type AdminPermission,
  type AdminRole,
  type AdminUserDetail,
  type AdminUserListQuery,
  type AdminUserPage,
} from '@educational-arena/shared';
import { ApiError } from '@/lib/api';
import { serverApiFetch } from '@/lib/server-api';

/** A malformed id (400) or a missing row (404) both mean "no such record" on screen. */
async function findOrNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    const isMissing =
      error instanceof ApiError &&
      (error.code === ERROR_CODES.NOT_FOUND || error.code === ERROR_CODES.VALIDATION);
    if (isMissing) return null;
    throw error;
  }
}

export function listAdminUsers(query: AdminUserListQuery): Promise<AdminUserPage> {
  const params = new URLSearchParams({ page: String(query.page) });
  if (query.q) params.set('q', query.q);
  if (query.roleCode) params.set('roleCode', query.roleCode);
  return serverApiFetch(`/admin/users?${params.toString()}`);
}

export function findAdminUser(userId: string): Promise<AdminUserDetail | null> {
  return findOrNull(() => serverApiFetch(`/admin/users/${encodeURIComponent(userId)}`));
}

export function listAdminRoles(): Promise<AdminRole[]> {
  return serverApiFetch('/admin/roles');
}

export function findAdminRole(roleCode: string): Promise<AdminRole | null> {
  return findOrNull(() => serverApiFetch(`/admin/roles/${encodeURIComponent(roleCode)}`));
}

export function listAdminPermissions(): Promise<AdminPermission[]> {
  return serverApiFetch('/admin/permissions');
}

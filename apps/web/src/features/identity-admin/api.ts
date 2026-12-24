import { apiFetch } from '@/lib/api';

function userPath(userId: string): string {
  return `/admin/users/${encodeURIComponent(userId)}`;
}

function rolePath(roleCode: string): string {
  return `/admin/roles/${encodeURIComponent(roleCode)}`;
}

export function grantUserRole(userId: string, roleCode: string): Promise<void> {
  return apiFetch(`${userPath(userId)}/roles`, { method: 'POST', json: { roleCode } });
}

export function revokeUserRole(userId: string, roleCode: string): Promise<void> {
  return apiFetch(`${userPath(userId)}/roles/${encodeURIComponent(roleCode)}`, {
    method: 'DELETE',
  });
}

export function grantUserPermission(userId: string, permissionCode: string): Promise<void> {
  return apiFetch(`${userPath(userId)}/permissions`, { method: 'POST', json: { permissionCode } });
}

export function revokeUserPermission(userId: string, permissionCode: string): Promise<void> {
  return apiFetch(`${userPath(userId)}/permissions/${encodeURIComponent(permissionCode)}`, {
    method: 'DELETE',
  });
}

export function grantRolePermission(roleCode: string, permissionCode: string): Promise<void> {
  return apiFetch(`${rolePath(roleCode)}/permissions`, { method: 'POST', json: { permissionCode } });
}

export function revokeRolePermission(roleCode: string, permissionCode: string): Promise<void> {
  return apiFetch(`${rolePath(roleCode)}/permissions/${encodeURIComponent(permissionCode)}`, {
    method: 'DELETE',
  });
}

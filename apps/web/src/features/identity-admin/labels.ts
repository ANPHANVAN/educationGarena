import { findPermissionInfo, type PermissionInfo } from '@educational-arena/shared';

/** Codes added in the DB before the catalog catches up still render, under their raw code. */
export function describePermission(code: string): PermissionInfo {
  return findPermissionInfo(code) ?? { label: code, description: '', groupLabel: 'Khác' };
}

export function toRoleNameByCode(roles: readonly { code: string; name: string }[]) {
  return new Map(roles.map((role) => [role.code, role.name]));
}

const dateFormatter = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' });

export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

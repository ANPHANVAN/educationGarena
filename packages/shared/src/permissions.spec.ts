import { describe, expect, it } from 'vitest';
import {
  findPermissionInfo,
  isPinnedRolePermission,
  isPrivilegedPermission,
  isPrivilegedRole,
  PERMISSION_CATALOG,
  PERMISSIONS,
  ROLE_CODES,
} from './permissions.js';

describe('PERMISSIONS', () => {
  it('exposes stable exam.create code', () => {
    expect(PERMISSIONS.EXAM_CREATE).toBe('exam.create');
  });

  it('does not encode UI forks by role name', () => {
    expect(ROLE_CODES.TEACHER).toBe('teacher');
    expect(Object.values(PERMISSIONS)).not.toContain('teacher');
  });

  it('describes every permission code', () => {
    expect(Object.keys(PERMISSION_CATALOG).sort()).toEqual(Object.values(PERMISSIONS).sort());
    expect(findPermissionInfo('unknown.code')).toBeNull();
  });
});

describe('privileged access', () => {
  it('treats the admin role and admin.all as privileged', () => {
    expect(isPrivilegedRole(ROLE_CODES.ADMIN)).toBe(true);
    expect(isPrivilegedRole(ROLE_CODES.TEACHER)).toBe(false);
    expect(isPrivilegedPermission(PERMISSIONS.ADMIN_ALL)).toBe(true);
    expect(isPrivilegedPermission(PERMISSIONS.USER_ROLE_GRANT)).toBe(false);
  });

  it('pins admin.all on the admin role only', () => {
    expect(isPinnedRolePermission(ROLE_CODES.ADMIN, PERMISSIONS.ADMIN_ALL)).toBe(true);
    expect(isPinnedRolePermission(ROLE_CODES.ADMIN, PERMISSIONS.BANK_READ)).toBe(false);
    expect(isPinnedRolePermission(ROLE_CODES.TEACHER, PERMISSIONS.ADMIN_ALL)).toBe(false);
  });
});

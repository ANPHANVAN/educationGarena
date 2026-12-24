import type { GrantResult, RevokeResult } from './user-access.repository.js';

export const ROLE_ACCESS_REPOSITORY = Symbol('ROLE_ACCESS_REPOSITORY');

export interface RoleAccessRepository {
  findRoleIdByCode(code: string): Promise<string | null>;
  findPermissionIdByCode(code: string): Promise<string | null>;
  grantRolePermission(roleId: string, permissionId: string): Promise<GrantResult>;
  revokeRolePermission(roleId: string, permissionId: string): Promise<RevokeResult>;
  /** Live (not soft-deleted) holders of the role, to refresh their sessions. */
  listUserIdsByRoleId(roleId: string): Promise<string[]>;
}

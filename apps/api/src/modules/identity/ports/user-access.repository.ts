export const USER_ACCESS_REPOSITORY = Symbol('USER_ACCESS_REPOSITORY');

export type GrantResult = 'created' | 'exists';
export type RevokeResult = 'removed' | 'absent';

export interface UserAccessRepository {
  findUserById(id: string): Promise<{ id: string } | null>;
  findRoleIdByCode(code: string): Promise<string | null>;
  findPermissionIdByCode(code: string): Promise<string | null>;
  grantRole(userId: string, roleId: string): Promise<GrantResult>;
  revokeRole(userId: string, roleId: string): Promise<RevokeResult>;
  grantPermission(userId: string, permissionId: string): Promise<GrantResult>;
  revokePermission(userId: string, permissionId: string): Promise<RevokeResult>;
}

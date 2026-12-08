export const USER_ACCESS_REPOSITORY = Symbol('USER_ACCESS_REPOSITORY');

export type GrantResult = 'created' | 'exists';

export interface UserAccessRepository {
  findUserById(id: string): Promise<{ id: string } | null>;
  findRoleIdByCode(code: string): Promise<string | null>;
  findPermissionIdByCode(code: string): Promise<string | null>;
  grantRole(userId: string, roleId: string): Promise<GrantResult>;
  grantPermission(userId: string, permissionId: string): Promise<GrantResult>;
}

import type {
  AdminPermission,
  AdminRole,
  AdminUserDetail,
  AdminUserSummary,
} from '@educational-arena/shared';

export const ACCESS_DIRECTORY_REPOSITORY = Symbol('ACCESS_DIRECTORY_REPOSITORY');

export type UserDirectoryFilter = {
  /** Case-insensitive match on email or display name. */
  search?: string;
  roleCode?: string;
  skip: number;
  take: number;
};

/** Read model for the admin screens: live users, roles, permissions and who holds what. */
export interface AccessDirectoryRepository {
  listUsers(filter: UserDirectoryFilter): Promise<{ items: AdminUserSummary[]; total: number }>;
  findUserDetail(userId: string): Promise<AdminUserDetail | null>;
  listRoles(): Promise<AdminRole[]>;
  findRole(roleCode: string): Promise<AdminRole | null>;
  listPermissions(): Promise<AdminPermission[]>;
}

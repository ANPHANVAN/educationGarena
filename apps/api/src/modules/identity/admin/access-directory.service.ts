import { Inject, Injectable } from '@nestjs/common';
import {
  ADMIN_USER_PAGE_SIZE,
  AppError,
  ERROR_CODES,
  type AdminPermission,
  type AdminRole,
  type AdminUserDetail,
  type AdminUserListQuery,
  type AdminUserPage,
} from '@educational-arena/shared';
import {
  ACCESS_DIRECTORY_REPOSITORY,
  type AccessDirectoryRepository,
} from '../ports/access-directory.repository.js';

@Injectable()
export class AccessDirectoryService {
  constructor(
    @Inject(ACCESS_DIRECTORY_REPOSITORY) private readonly directory: AccessDirectoryRepository,
  ) {}

  async listUsers(query: AdminUserListQuery): Promise<AdminUserPage> {
    const { items, total } = await this.directory.listUsers({
      search: query.q,
      roleCode: query.roleCode,
      skip: (query.page - 1) * ADMIN_USER_PAGE_SIZE,
      take: ADMIN_USER_PAGE_SIZE,
    });
    return { items, page: query.page, pageSize: ADMIN_USER_PAGE_SIZE, total };
  }

  async getUser(userId: string): Promise<AdminUserDetail> {
    const user = await this.directory.findUserDetail(userId);
    if (!user) throw new AppError(ERROR_CODES.NOT_FOUND, 'User not found', 404);
    return user;
  }

  listRoles(): Promise<AdminRole[]> {
    return this.directory.listRoles();
  }

  async getRole(roleCode: string): Promise<AdminRole> {
    const role = await this.directory.findRole(roleCode);
    if (!role) throw new AppError(ERROR_CODES.NOT_FOUND, 'Role not found', 404);
    return role;
  }

  listPermissions(): Promise<AdminPermission[]> {
    return this.directory.listPermissions();
  }
}

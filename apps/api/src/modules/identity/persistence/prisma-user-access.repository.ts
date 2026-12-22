import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  GrantResult,
  RevokeResult,
  UserAccessRepository,
} from '../ports/user-access.repository.js';

/**
 * Adapter: UserAccessRepository → Prisma role/permission grants.
 */
@Injectable()
export class PrismaUserAccessRepository implements UserAccessRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async findUserById(id: string): Promise<{ id: string } | null> {
    return this.db().user.findUnique({ where: { id }, select: { id: true } });
  }

  async findRoleIdByCode(code: string): Promise<string | null> {
    const role = await this.db().role.findUnique({
      where: { code },
      select: { id: true },
    });
    return role?.id ?? null;
  }

  async findPermissionIdByCode(code: string): Promise<string | null> {
    const permission = await this.db().permission.findUnique({
      where: { code },
      select: { id: true },
    });
    return permission?.id ?? null;
  }

  async grantRole(userId: string, roleId: string): Promise<GrantResult> {
    const existing = await this.db().userRole.findUnique({
      where: { userId_roleId: { userId, roleId } },
    });
    if (existing) return 'exists';
    await this.db().userRole.create({ data: { userId, roleId } });
    return 'created';
  }

  async revokeRole(userId: string, roleId: string): Promise<RevokeResult> {
    const { count } = await this.db().userRole.deleteMany({ where: { userId, roleId } });
    return count > 0 ? 'removed' : 'absent';
  }

  async grantPermission(userId: string, permissionId: string): Promise<GrantResult> {
    const existing = await this.db().userPermission.findUnique({
      where: { userId_permissionId: { userId, permissionId } },
    });
    if (existing) return 'exists';
    await this.db().userPermission.create({ data: { userId, permissionId } });
    return 'created';
  }

  async revokePermission(userId: string, permissionId: string): Promise<RevokeResult> {
    const { count } = await this.db().userPermission.deleteMany({
      where: { userId, permissionId },
    });
    return count > 0 ? 'removed' : 'absent';
  }
}

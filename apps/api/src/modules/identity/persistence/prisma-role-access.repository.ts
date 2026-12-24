import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type { RoleAccessRepository } from '../ports/role-access.repository.js';
import type { GrantResult, RevokeResult } from '../ports/user-access.repository.js';

/**
 * Adapter: RoleAccessRepository → Prisma `role_permissions`.
 */
@Injectable()
export class PrismaRoleAccessRepository implements RoleAccessRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async findRoleIdByCode(code: string): Promise<string | null> {
    const role = await this.db().role.findUnique({ where: { code }, select: { id: true } });
    return role?.id ?? null;
  }

  async findPermissionIdByCode(code: string): Promise<string | null> {
    const permission = await this.db().permission.findUnique({
      where: { code },
      select: { id: true },
    });
    return permission?.id ?? null;
  }

  async grantRolePermission(roleId: string, permissionId: string): Promise<GrantResult> {
    const existing = await this.db().rolePermission.findUnique({
      where: { roleId_permissionId: { roleId, permissionId } },
    });
    if (existing) return 'exists';
    await this.db().rolePermission.create({ data: { roleId, permissionId } });
    return 'created';
  }

  async revokeRolePermission(roleId: string, permissionId: string): Promise<RevokeResult> {
    const { count } = await this.db().rolePermission.deleteMany({
      where: { roleId, permissionId },
    });
    return count > 0 ? 'removed' : 'absent';
  }

  async listUserIdsByRoleId(roleId: string): Promise<string[]> {
    const holders = await this.db().userRole.findMany({
      where: { roleId, user: { deletedAt: null } },
      select: { userId: true },
    });
    return holders.map((holder) => holder.userId);
  }
}

import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type {
  AdminPermission,
  AdminRole,
  AdminUserDetail,
  AdminUserSummary,
} from '@educational-arena/shared';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  AccessDirectoryRepository,
  UserDirectoryFilter,
} from '../ports/access-directory.repository.js';
import { collectPermissionCodes } from '../session-user.js';

const liveUser = { deletedAt: null } satisfies Prisma.UserWhereInput;

const userSummarySelect = {
  id: true,
  email: true,
  displayName: true,
  status: true,
  createdAt: true,
  roles: { select: { role: { select: { code: true } } } },
} satisfies Prisma.UserSelect;

const userDetailSelect = {
  ...userSummarySelect,
  roles: {
    select: {
      role: {
        select: { code: true, permissions: { select: { permission: { select: { code: true } } } } },
      },
    },
  },
  userPermissions: { select: { permission: { select: { code: true } } } },
} satisfies Prisma.UserSelect;

const roleSelect = {
  code: true,
  name: true,
  permissions: { select: { permission: { select: { code: true } } } },
  _count: { select: { users: { where: { user: liveUser } } } },
} satisfies Prisma.RoleSelect;

type UserSummaryRow = Prisma.UserGetPayload<{ select: typeof userSummarySelect }>;
type UserDetailRow = Prisma.UserGetPayload<{ select: typeof userDetailSelect }>;
type RoleRow = Prisma.RoleGetPayload<{ select: typeof roleSelect }>;

function toUserSummary(row: UserSummaryRow | UserDetailRow): AdminUserSummary {
  return {
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    status: row.status,
    roleCodes: row.roles.map((userRole) => userRole.role.code).sort(),
    createdAt: row.createdAt.toISOString(),
  };
}

function toUserDetail(row: UserDetailRow): AdminUserDetail {
  const directPermissionCodes = row.userPermissions.map((grant) => grant.permission.code).sort();
  const effectivePermissionCodes = collectPermissionCodes({
    rolePermissionCodes: row.roles.map((userRole) =>
      userRole.role.permissions.map((rolePermission) => rolePermission.permission.code),
    ),
    directPermissionCodes,
  }).sort();
  return { ...toUserSummary(row), directPermissionCodes, effectivePermissionCodes };
}

function toAdminRole(row: RoleRow): AdminRole {
  return {
    code: row.code,
    name: row.name,
    permissionCodes: row.permissions.map((rolePermission) => rolePermission.permission.code).sort(),
    userCount: row._count.users,
  };
}

function toUserWhere(filter: UserDirectoryFilter): Prisma.UserWhereInput {
  const where: Prisma.UserWhereInput = { ...liveUser };
  if (filter.search) {
    where.OR = [
      { email: { contains: filter.search, mode: 'insensitive' } },
      { displayName: { contains: filter.search, mode: 'insensitive' } },
    ];
  }
  if (filter.roleCode) where.roles = { some: { role: { code: filter.roleCode } } };
  return where;
}

/**
 * Adapter: AccessDirectoryRepository → Prisma users / roles / permissions (read only).
 */
@Injectable()
export class PrismaAccessDirectoryRepository implements AccessDirectoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async listUsers(filter: UserDirectoryFilter) {
    const where = toUserWhere(filter);
    const [rows, total] = await Promise.all([
      this.db().user.findMany({
        where,
        select: userSummarySelect,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: filter.skip,
        take: filter.take,
      }),
      this.db().user.count({ where }),
    ]);
    return { items: rows.map(toUserSummary), total };
  }

  async findUserDetail(userId: string): Promise<AdminUserDetail | null> {
    const row = await this.db().user.findFirst({
      where: { id: userId, ...liveUser },
      select: userDetailSelect,
    });
    return row ? toUserDetail(row) : null;
  }

  async listRoles(): Promise<AdminRole[]> {
    const rows = await this.db().role.findMany({ select: roleSelect, orderBy: { code: 'asc' } });
    return rows.map(toAdminRole);
  }

  async findRole(roleCode: string): Promise<AdminRole | null> {
    const row = await this.db().role.findUnique({ where: { code: roleCode }, select: roleSelect });
    return row ? toAdminRole(row) : null;
  }

  async listPermissions(): Promise<AdminPermission[]> {
    const rows = await this.db().permission.findMany({
      select: {
        code: true,
        roles: { select: { role: { select: { code: true } } } },
        _count: { select: { users: { where: { user: liveUser } } } },
      },
      orderBy: { code: 'asc' },
    });
    return rows.map((row) => ({
      code: row.code,
      roleCodes: row.roles.map((rolePermission) => rolePermission.role.code).sort(),
      directUserCount: row._count.users,
    }));
  }
}

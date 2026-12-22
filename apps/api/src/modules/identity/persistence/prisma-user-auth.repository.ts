import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  UserAccount,
  UserAuthRepository,
  UserCredentials,
} from '../ports/user-auth.repository.js';
import { collectPermissionCodes } from '../session-user.js';

const accountInclude = {
  roles: {
    include: {
      role: {
        include: { permissions: { include: { permission: true } } },
      },
    },
  },
  userPermissions: { include: { permission: true } },
} satisfies Prisma.UserInclude;

type UserWithGrants = Prisma.UserGetPayload<{ include: typeof accountInclude }>;

function toUserAccount(user: UserWithGrants): UserAccount {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    roleCodes: user.roles.map((userRole) => userRole.role.code),
    permissionCodes: collectPermissionCodes({
      rolePermissionCodes: user.roles.map((userRole) =>
        userRole.role.permissions.map((rolePermission) => rolePermission.permission.code),
      ),
      directPermissionCodes: user.userPermissions.map((grant) => grant.permission.code),
    }),
  };
}

/**
 * Adapter: UserAuthRepository → Prisma `users` + role/permission joins.
 */
@Injectable()
export class PrismaUserAuthRepository implements UserAuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async findByEmailForLogin(email: string): Promise<UserCredentials | null> {
    const user = await this.db().user.findFirst({
      where: { email: email.toLowerCase(), deletedAt: null },
      include: accountInclude,
    });
    if (!user) return null;
    return { ...toUserAccount(user), passwordHash: user.passwordHash };
  }
}

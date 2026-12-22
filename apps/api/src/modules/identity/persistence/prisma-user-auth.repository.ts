import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { ConsentDocument } from '@educational-arena/shared';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  CreateUserResult,
  NewUser,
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
    organizationId: user.organizationId,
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

  async findAccountById(userId: string): Promise<UserAccount | null> {
    const user = await this.db().user.findFirst({
      where: { id: userId, deletedAt: null },
      include: accountInclude,
    });
    return user ? toUserAccount(user) : null;
  }

  async createUser(user: NewUser): Promise<CreateUserResult> {
    try {
      const created = await this.db().user.create({
        data: {
          email: user.email.toLowerCase(),
          displayName: user.displayName,
          passwordHash: user.passwordHash,
        },
        select: { id: true },
      });
      return { status: 'created', userId: created.id };
    } catch (error) {
      if (isUniqueViolation(error)) return { status: 'email_taken' };
      throw error;
    }
  }

  async recordConsents(
    userId: string,
    documents: readonly ConsentDocument[],
    acceptedAt: Date,
  ): Promise<void> {
    await this.db().userConsent.createMany({
      data: documents.map((document) => ({
        userId,
        documentCode: document.code,
        documentVersion: document.version,
        acceptedAt,
      })),
      skipDuplicates: true,
    });
  }

  async updatePasswordHash(userId: string, passwordHash: string): Promise<boolean> {
    const { count } = await this.db().user.updateMany({
      where: { id: userId, deletedAt: null },
      data: { passwordHash, updatedById: userId },
    });
    return count > 0;
  }
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

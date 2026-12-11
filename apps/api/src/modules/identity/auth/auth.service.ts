import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as argon2 from 'argon2';
import {
  AppError,
  ERROR_CODES,
  type LoginInput,
  type SessionUser,
} from '@educational-arena/shared';
import { PrismaService } from '#platform/database/prisma.service.js';
import { SessionService } from '../session.service.js';

const userAuthInclude = {
  roles: {
    include: {
      role: {
        include: {
          permissions: { include: { permission: true } },
        },
      },
    },
  },
  userPermissions: { include: { permission: true } },
} satisfies Prisma.UserInclude;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessions: SessionService,
  ) {}

  async login(input: LoginInput): Promise<{ sessionId: string; user: SessionUser }> {
    const user = await this.prisma.user.findFirst({
      where: { email: input.email.toLowerCase(), deletedAt: null },
      include: userAuthInclude,
    });

    if (!user?.passwordHash) {
      throw new AppError(
        ERROR_CODES.AUTH_INVALID_CREDENTIALS,
        'Invalid credentials',
        401,
      );
    }

    const ok = await argon2.verify(user.passwordHash, input.password);
    if (!ok) {
      throw new AppError(
        ERROR_CODES.AUTH_INVALID_CREDENTIALS,
        'Invalid credentials',
        401,
      );
    }

    const roleCodes = user.roles.map((ur) => ur.role.code);
    const permissionSet = new Set<string>();
    for (const ur of user.roles) {
      for (const rp of ur.role.permissions) {
        permissionSet.add(rp.permission.code);
      }
    }
    for (const up of user.userPermissions) {
      permissionSet.add(up.permission.code);
    }

    const sessionUser: SessionUser = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      roles: roleCodes,
      permissions: [...permissionSet],
    };

    const sessionId = await this.sessions.create(sessionUser);
    return { sessionId, user: sessionUser };
  }

  async me(sessionId: string | undefined): Promise<SessionUser | null> {
    if (!sessionId) return null;
    return this.sessions.get(sessionId);
  }

  async logout(sessionId: string | undefined): Promise<void> {
    if (!sessionId) return;
    await this.sessions.destroy(sessionId);
  }
}

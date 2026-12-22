import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type { UserProfileRepository } from '../ports/user-profile.repository.js';

/**
 * Adapter: UserProfileRepository → Prisma `users` (self-service fields only).
 */
@Injectable()
export class PrismaUserProfileRepository implements UserProfileRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async updateDisplayName(userId: string, displayName: string): Promise<boolean> {
    const { count } = await this.db().user.updateMany({
      where: { id: userId, deletedAt: null },
      data: { displayName, updatedById: userId },
    });
    return count > 0;
  }
}

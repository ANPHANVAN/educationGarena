import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  ExternalIdentity,
  LinkIdentityResult,
  UserIdentityRepository,
} from '../ports/user-identity.repository.js';

/**
 * Adapter: UserIdentityRepository → Prisma `user_identities` (live users only).
 */
@Injectable()
export class PrismaUserIdentityRepository implements UserIdentityRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async findUserId(identity: ExternalIdentity): Promise<string | null> {
    const row = await this.db().userIdentity.findFirst({
      where: {
        provider: identity.provider,
        providerSubject: identity.subject,
        user: { deletedAt: null },
      },
      select: { userId: true },
    });
    return row?.userId ?? null;
  }

  async link(userId: string, identity: ExternalIdentity): Promise<LinkIdentityResult> {
    const { count } = await this.db().userIdentity.createMany({
      data: [{ userId, provider: identity.provider, providerSubject: identity.subject }],
      skipDuplicates: true,
    });
    return count > 0 ? 'created' : 'exists';
  }
}

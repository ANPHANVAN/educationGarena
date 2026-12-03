import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  SubjectWithTopics,
  TopicRepository,
} from '../ports/topic.repository.js';

/**
 * Adapter: TopicRepository → Prisma `subjects` + `topics`.
 */
@Injectable()
export class PrismaTopicRepository implements TopicRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  listSubjectsWithTopics(): Promise<SubjectWithTopics[]> {
    return this.db().subject.findMany({
      orderBy: { code: 'asc' },
      include: {
        topics: {
          orderBy: [{ depth: 'asc' }, { code: 'asc' }],
        },
      },
    });
  }
}

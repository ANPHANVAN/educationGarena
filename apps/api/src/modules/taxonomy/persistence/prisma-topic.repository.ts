import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  SubjectWithTopics,
  TopicNode,
  TopicRepository,
} from '../ports/topic.repository.js';

const topicSelect = {
  id: true,
  subjectId: true,
  parentId: true,
  code: true,
  name: true,
  depth: true,
} satisfies Prisma.TopicSelect;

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
      select: {
        id: true,
        code: true,
        name: true,
        topics: {
          orderBy: [{ depth: 'asc' }, { code: 'asc' }],
          select: topicSelect,
        },
      },
    });
  }

  listTopicsByIds(topicIds: readonly string[]): Promise<TopicNode[]> {
    if (topicIds.length === 0) return Promise.resolve([]);
    return this.db().topic.findMany({
      where: { id: { in: [...topicIds] } },
      select: topicSelect,
    });
  }
}

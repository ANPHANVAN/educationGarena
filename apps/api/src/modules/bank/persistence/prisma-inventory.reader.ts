import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import {
  INVENTORY_OWNERSHIP_LAYERS,
  type InventoryFilter,
  type ItemFormat,
} from '@educational-arena/shared';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  InventoryEntry,
  InventoryReader,
} from '../ports/inventory.reader.js';
import type { QuestionScope } from '../questions/question-scope.js';
import { toScopeWhere } from './question-scope-where.js';

/**
 * Adapter: InventoryReader → Prisma `questions` + `question_topics` + `question_grades`.
 * Reads one narrow row per question (served by `questions_inventory_idx`); counting and the
 * parent-topic rollup happen in the service so a question is never counted twice in a cell.
 */
@Injectable()
export class PrismaInventoryReader implements InventoryReader {
  constructor(private readonly prisma: PrismaService) {}

  async listUsable(
    subjectId: string,
    filter: InventoryFilter,
    scope: QuestionScope,
  ): Promise<InventoryEntry[]> {
    const where: Prisma.QuestionWhereInput = {
      AND: [
        {
          subjectId,
          deletedAt: null,
          ownershipLayerCode: filter.ownershipLayer ?? {
            in: [...INVENTORY_OWNERSHIP_LAYERS],
          },
          grades: filter.gradeCode
            ? { some: { gradeCode: filter.gradeCode } }
            : undefined,
        },
        toScopeWhere(scope),
      ],
    };
    const rows = await (getTx() ?? this.prisma).question.findMany({
      where,
      select: {
        itemFormatCode: true,
        cognitiveLevelCode: true,
        topics: { select: { topicId: true } },
      },
    });
    return rows.map((row) => ({
      itemFormat: row.itemFormatCode as ItemFormat,
      cognitiveLevel: row.cognitiveLevelCode,
      topicIds: row.topics.map((topic) => topic.topicId),
    }));
  }
}

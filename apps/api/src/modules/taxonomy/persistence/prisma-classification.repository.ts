import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  ClassificationLookups,
  ClassificationRepository,
} from '../ports/classification.repository.js';

const optionSelect = { code: true, name: true } as const;

/**
 * Adapter: ClassificationRepository → Prisma lookup tables
 * (`item_formats`, `cognitive_levels`, `grade_levels`, `ownership_layers`, `competencies`).
 */
@Injectable()
export class PrismaClassificationRepository implements ClassificationRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  /** Sequential on purpose: it also runs inside interactive transactions. */
  async listClassificationLookups(): Promise<ClassificationLookups> {
    const db = this.db();
    return {
      itemFormats: await db.itemFormat.findMany({ select: optionSelect, orderBy: { code: 'asc' } }),
      cognitiveLevels: await db.cognitiveLevel.findMany({
        select: optionSelect,
        orderBy: { sortOrder: 'asc' },
      }),
      gradeLevels: await db.gradeLevel.findMany({
        select: optionSelect,
        orderBy: { sortOrder: 'asc' },
      }),
      ownershipLayers: await db.ownershipLayer.findMany({
        select: optionSelect,
        orderBy: { code: 'asc' },
      }),
      competencies: await db.competency.findMany({ select: optionSelect, orderBy: { code: 'asc' } }),
    };
  }
}

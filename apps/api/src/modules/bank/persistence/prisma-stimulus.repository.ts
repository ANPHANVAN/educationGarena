import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { OWNERSHIP_LAYERS, QUESTION_STATUSES } from '@educational-arena/shared';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type { PageRequest } from '../ports/question.repository.js';
import type {
  StimulusDraft,
  StimulusListFilter,
  StimulusRecord,
  StimulusRepository,
} from '../ports/stimulus.repository.js';

const liveQuestion = { deletedAt: null } satisfies Prisma.QuestionWhereInput;

const usedBySystemApproved = {
  ...liveQuestion,
  ownershipLayerCode: OWNERSHIP_LAYERS.SYSTEM,
  status: QUESTION_STATUSES.APPROVED,
} satisfies Prisma.QuestionWhereInput;

const stimulusSelect = {
  id: true,
  subjectId: true,
  content: true,
  bundlePolicy: true,
  createdById: true,
  organizationId: true,
  updatedAt: true,
  createdBy: { select: { displayName: true } },
  _count: { select: { questions: { where: liveQuestion } } },
  questions: { where: usedBySystemApproved, select: { id: true }, take: 1 },
} satisfies Prisma.StimulusSelect;

type StimulusRow = Prisma.StimulusGetPayload<{ select: typeof stimulusSelect }>;

function toStimulusRecord(row: StimulusRow): StimulusRecord {
  return {
    id: row.id,
    subjectId: row.subjectId,
    content: row.content,
    bundlePolicy: row.bundlePolicy,
    createdById: row.createdById,
    organizationId: row.organizationId,
    authorName: row.createdBy.displayName,
    questionCount: row._count.questions,
    usedBySystemApproved: row.questions.length > 0,
    updatedAt: row.updatedAt,
  };
}

/** Adapter: StimulusRepository → Prisma `stimuli` (question counts via `questions.stimulus_id`). */
@Injectable()
export class PrismaStimulusRepository implements StimulusRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async create(
    stimulus: StimulusDraft & {
      createdById: string;
      organizationId: string | null;
    },
  ): Promise<string> {
    const created = await this.db().stimulus.create({
      data: stimulus,
      select: { id: true },
    });
    return created.id;
  }

  async update(
    stimulusId: string,
    stimulus: StimulusDraft & { updatedById: string },
  ): Promise<void> {
    await this.db().stimulus.update({
      where: { id: stimulusId },
      data: stimulus,
    });
  }

  async findById(stimulusId: string): Promise<StimulusRecord | null> {
    const row = await this.db().stimulus.findFirst({
      where: { id: stimulusId, deletedAt: null },
      select: stimulusSelect,
    });
    return row ? toStimulusRecord(row) : null;
  }

  async listReadable(
    filter: StimulusListFilter,
    readerId: string,
    page: PageRequest,
  ): Promise<{ items: StimulusRecord[]; total: number }> {
    const where: Prisma.StimulusWhereInput = {
      deletedAt: null,
      subjectId: filter.subjectId,
      OR: [
        { createdById: readerId },
        { questions: { some: usedBySystemApproved } },
      ],
    };
    const db = this.db();
    const rows = await db.stimulus.findMany({
      where,
      select: stimulusSelect,
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
      skip: (page.page - 1) * page.pageSize,
      take: page.pageSize,
    });
    const total = await db.stimulus.count({ where });
    return { items: rows.map(toStimulusRecord), total };
  }

  async softDelete(
    stimulusId: string,
    deletion: { deletedById: string; deletedAt: Date },
  ): Promise<void> {
    await this.db().stimulus.update({
      where: { id: stimulusId },
      data: {
        deletedAt: deletion.deletedAt,
        deletedById: deletion.deletedById,
      },
    });
  }
}

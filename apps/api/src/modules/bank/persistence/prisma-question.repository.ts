import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { ItemFormat, OwnershipLayer } from '@educational-arena/shared';
import { PrismaService } from '#platform/database/prisma.service.js';
import { getTx } from '#platform/database/tx-context.js';
import type {
  PageRequest,
  QuestionDraft,
  QuestionDuplicateRecord,
  QuestionItemDraft,
  QuestionListFilter,
  QuestionRecord,
  QuestionRepository,
  QuestionSummaryRecord,
  QuestionTransition,
} from '../ports/question.repository.js';
import type { QuestionScope, QuestionScopeClause } from '../questions/question-scope.js';

const questionInclude = {
  createdBy: { select: { displayName: true } },
  reviewedBy: { select: { displayName: true } },
  topics: { select: { topicId: true, isPrimary: true } },
  grades: { select: { gradeCode: true }, orderBy: { gradeCode: 'asc' } },
  items: {
    orderBy: { position: 'asc' },
    include: {
      choices: { orderBy: { position: 'asc' } },
      acceptedAnswers: { orderBy: { valueNormalized: 'asc' } },
    },
  },
} satisfies Prisma.QuestionInclude;

type QuestionRow = Prisma.QuestionGetPayload<{ include: typeof questionInclude }>;

const summarySelect = {
  id: true,
  subjectId: true,
  itemFormatCode: true,
  cognitiveLevelCode: true,
  ownershipLayerCode: true,
  status: true,
  stem: true,
  stimulusId: true,
  createdById: true,
  organizationId: true,
  updatedAt: true,
  primaryTopic: { select: { id: true, name: true } },
  grades: { select: { gradeCode: true }, orderBy: { gradeCode: 'asc' } },
  createdBy: { select: { displayName: true } },
} satisfies Prisma.QuestionSelect;

type QuestionSummaryRow = Prisma.QuestionGetPayload<{ select: typeof summarySelect }>;

function toAliases(stored: Prisma.JsonValue): string[] {
  return Array.isArray(stored) ? stored.filter((alias) => typeof alias === 'string') : [];
}

function toQuestionItem(item: QuestionRow['items'][number]): QuestionItemDraft {
  return {
    position: item.position,
    stemIdea: item.stemIdea,
    correctTf: item.correctTf,
    explanation: item.explanation,
    choices: item.choices.map(({ label, content, isCorrect, position }) => ({
      label,
      content,
      isCorrect,
      position,
    })),
    acceptedAnswers: item.acceptedAnswers.map((answer) => ({
      valueNormalized: answer.valueNormalized,
      aliases: toAliases(answer.aliases),
    })),
  };
}

function toQuestionRecord(row: QuestionRow): QuestionRecord {
  return {
    id: row.id,
    subjectId: row.subjectId,
    primaryTopicId: row.primaryTopicId,
    secondaryTopicIds: row.topics.filter((topic) => !topic.isPrimary).map((topic) => topic.topicId),
    gradeCodes: row.grades.map((grade) => grade.gradeCode),
    itemFormat: row.itemFormatCode as ItemFormat,
    answerType: row.answerType,
    cognitiveLevel: row.cognitiveLevelCode,
    ownershipLayer: row.ownershipLayerCode as OwnershipLayer,
    status: row.status,
    organizationId: row.organizationId,
    competencyCode: row.competencyCode,
    stimulusId: row.stimulusId,
    stem: row.stem,
    solution: row.solution,
    yccd: row.yccd,
    items: row.items.map(toQuestionItem),
    createdById: row.createdById,
    authorName: row.createdBy.displayName,
    review: row.reviewedAt
      ? {
          reviewerName: row.reviewedBy?.displayName ?? null,
          reviewedAt: row.reviewedAt,
          note: row.reviewNote,
        }
      : null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function toQuestionSummary(row: QuestionSummaryRow): QuestionSummaryRecord {
  return {
    id: row.id,
    subjectId: row.subjectId,
    itemFormat: row.itemFormatCode as ItemFormat,
    cognitiveLevel: row.cognitiveLevelCode,
    ownershipLayer: row.ownershipLayerCode as OwnershipLayer,
    status: row.status,
    stem: row.stem,
    createdById: row.createdById,
    organizationId: row.organizationId,
    primaryTopic: row.primaryTopic,
    gradeCodes: row.grades.map((grade) => grade.gradeCode),
    stimulusId: row.stimulusId,
    authorName: row.createdBy.displayName,
    updatedAt: row.updatedAt,
  };
}

function toQuestionColumns(question: QuestionDraft) {
  return {
    subjectId: question.subjectId,
    primaryTopicId: question.primaryTopicId,
    itemFormatCode: question.itemFormat,
    answerType: question.answerType,
    cognitiveLevelCode: question.cognitiveLevel,
    ownershipLayerCode: question.ownershipLayer,
    organizationId: question.organizationId,
    competencyCode: question.competencyCode,
    stimulusId: question.stimulusId,
    stem: question.stem,
    stemNormalized: question.stemNormalized,
    solution: question.solution,
    yccd: question.yccd,
  } satisfies Prisma.QuestionUncheckedUpdateInput;
}

/** Children rebuilt on every save: items (with choices / accepted answers), topics, grades. */
function toChildCreates(question: QuestionDraft) {
  return {
    items: {
      create: question.items.map((item) => ({
        position: item.position,
        stemIdea: item.stemIdea,
        correctTf: item.correctTf,
        explanation: item.explanation,
        choices: { create: item.choices },
        acceptedAnswers: { create: item.acceptedAnswers },
      })),
    },
    topics: {
      create: question.topicIds.map((topicId) => ({
        topicId,
        isPrimary: topicId === question.primaryTopicId,
      })),
    },
    grades: { create: question.gradeCodes.map((gradeCode) => ({ gradeCode })) },
  } satisfies Prisma.QuestionUncheckedUpdateInput;
}

function toScopeWhere(scope: QuestionScope): Prisma.QuestionWhereInput {
  return {
    OR: scope.map((clause: QuestionScopeClause) => ({
      createdById: clause.createdById,
      ownershipLayerCode: clause.ownershipLayer,
      status: clause.status,
      organizationId: clause.organizationId,
    })),
  };
}

function toFilterWhere(filter: QuestionListFilter): Prisma.QuestionWhereInput {
  return {
    subjectId: filter.subjectId,
    cognitiveLevelCode: filter.cognitiveLevel,
    itemFormatCode: filter.itemFormat,
    ownershipLayerCode: filter.ownershipLayer,
    status: filter.status,
    stimulusId: filter.stimulusId,
    topics: filter.topicId ? { some: { topicId: filter.topicId } } : undefined,
  };
}

/**
 * Adapter: QuestionRepository → Prisma `questions` + `question_items` + `choices`
 * + `accepted_answers` + `question_topics` + `question_grades`.
 */
@Injectable()
export class PrismaQuestionRepository implements QuestionRepository {
  constructor(private readonly prisma: PrismaService) {}

  private db(): PrismaService | Prisma.TransactionClient {
    return getTx() ?? this.prisma;
  }

  async create(question: QuestionDraft & { createdById: string }): Promise<string> {
    const created = await this.db().question.create({
      data: {
        ...toQuestionColumns(question),
        ...toChildCreates(question),
        createdById: question.createdById,
      },
      select: { id: true },
    });
    return created.id;
  }

  async replace(questionId: string, question: QuestionDraft & { updatedById: string }): Promise<void> {
    const db = this.db();
    await db.questionItem.deleteMany({ where: { questionId } });
    await db.questionTopic.deleteMany({ where: { questionId } });
    await db.questionGrade.deleteMany({ where: { questionId } });
    await db.question.update({
      where: { id: questionId },
      data: {
        ...toQuestionColumns(question),
        ...toChildCreates(question),
        updatedById: question.updatedById,
      },
    });
  }

  async findById(questionId: string): Promise<QuestionRecord | null> {
    const row = await this.db().question.findFirst({
      where: { id: questionId, deletedAt: null },
      include: questionInclude,
    });
    return row ? toQuestionRecord(row) : null;
  }

  async list(
    filter: QuestionListFilter,
    scope: QuestionScope,
    page: PageRequest,
  ): Promise<{ items: QuestionSummaryRecord[]; total: number }> {
    const where: Prisma.QuestionWhereInput = {
      AND: [{ deletedAt: null }, toScopeWhere(scope), toFilterWhere(filter)],
    };
    const db = this.db();
    const rows = await db.question.findMany({
      where,
      select: summarySelect,
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
      skip: (page.page - 1) * page.pageSize,
      take: page.pageSize,
    });
    const total = await db.question.count({ where });
    return { items: rows.map(toQuestionSummary), total };
  }

  async softDelete(
    questionId: string,
    deletion: { deletedById: string; deletedAt: Date },
  ): Promise<void> {
    await this.db().question.update({
      where: { id: questionId },
      data: { deletedAt: deletion.deletedAt, deletedById: deletion.deletedById },
    });
  }

  async applyTransition(questionId: string, transition: QuestionTransition): Promise<void> {
    await this.db().question.update({
      where: { id: questionId },
      data: {
        status: transition.status,
        ownershipLayerCode: transition.ownershipLayer,
        organizationId: transition.organizationId,
        updatedById: transition.updatedById,
        ...(transition.review
          ? {
              reviewedById: transition.review.reviewedById,
              reviewedAt: transition.review.reviewedAt,
              reviewNote: transition.review.note,
            }
          : {}),
      },
    });
  }

  async findByStemNormalized(
    stemNormalized: string,
    scope: QuestionScope,
    options: { excludeId?: string; limit: number },
  ): Promise<QuestionDuplicateRecord[]> {
    const rows = await this.db().question.findMany({
      where: {
        AND: [
          { deletedAt: null, stemNormalized },
          options.excludeId ? { id: { not: options.excludeId } } : {},
          toScopeWhere(scope),
        ],
      },
      select: { id: true, stem: true, status: true, ownershipLayerCode: true },
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
      take: options.limit,
    });
    return rows.map((row) => ({
      id: row.id,
      stem: row.stem,
      status: row.status,
      ownershipLayer: row.ownershipLayerCode as OwnershipLayer,
    }));
  }

  async countStemDuplicates(
    questionIds: readonly string[],
    scope: QuestionScope,
  ): Promise<Map<string, number>> {
    const db = this.db();
    const targets = await db.question.findMany({
      where: { id: { in: [...questionIds] } },
      select: { id: true, stemNormalized: true },
    });
    const stems = [...new Set(targets.flatMap((target) => target.stemNormalized ?? []))];
    const groups = await db.question.groupBy({
      by: ['stemNormalized'],
      where: { AND: [{ deletedAt: null, stemNormalized: { in: stems } }, toScopeWhere(scope)] },
      _count: { _all: true },
    });
    const countByStem = new Map(groups.map((group) => [group.stemNormalized, group._count._all]));
    return new Map(
      targets.map((target) => [
        target.id,
        Math.max((countByStem.get(target.stemNormalized) ?? 0) - 1, 0),
      ]),
    );
  }
}

import { QUESTION_STATUSES } from '@educational-arena/shared';
import type {
  PageRequest,
  QuestionDraft,
  QuestionDuplicateRecord,
  QuestionListFilter,
  QuestionRecord,
  QuestionRepository,
  QuestionSummaryRecord,
  QuestionTransition,
} from '../ports/question.repository.js';
import { isInScope, type QuestionScope } from '../questions/question-scope.js';

type StoredQuestion = QuestionRecord & { topicIds: string[]; stemNormalized: string; deletedAt: Date | null };

/** Test helper: QuestionRepository kept in a Map, applying scope and filters in memory. */
export class InMemoryQuestionRepository implements QuestionRepository {
  readonly rows = new Map<string, StoredQuestion>();
  private nextId = 1;

  async create(question: QuestionDraft & { createdById: string }): Promise<string> {
    const id = `00000000-0000-4000-8000-${String(this.nextId++).padStart(12, '0')}`;
    const timestamp = new Date('2026-12-22T00:00:00.000Z');
    this.rows.set(id, {
      ...this.toStored(question),
      id,
      status: QUESTION_STATUSES.DRAFT,
      createdById: question.createdById,
      authorName: `Author ${question.createdById}`,
      review: null,
      createdAt: timestamp,
      updatedAt: timestamp,
      deletedAt: null,
    });
    return id;
  }

  async replace(questionId: string, question: QuestionDraft & { updatedById: string }): Promise<void> {
    const existing = this.rows.get(questionId);
    if (!existing) throw new Error(`Missing question ${questionId}`);
    this.rows.set(questionId, { ...existing, ...this.toStored(question) });
  }

  async findById(questionId: string): Promise<QuestionRecord | null> {
    const row = this.rows.get(questionId);
    return row && !row.deletedAt ? row : null;
  }

  async list(
    filter: QuestionListFilter,
    scope: QuestionScope,
    page: PageRequest,
  ): Promise<{ items: QuestionSummaryRecord[]; total: number }> {
    const matching = [...this.rows.values()].filter(
      (row) => !row.deletedAt && isInScope(row, scope) && matchesFilter(row, filter),
    );
    const start = (page.page - 1) * page.pageSize;
    return {
      items: matching.slice(start, start + page.pageSize).map((row) => ({
        id: row.id,
        subjectId: row.subjectId,
        itemFormat: row.itemFormat,
        cognitiveLevel: row.cognitiveLevel,
        ownershipLayer: row.ownershipLayer,
        status: row.status,
        stem: row.stem,
        createdById: row.createdById,
        organizationId: row.organizationId,
        primaryTopic: { id: row.primaryTopicId, name: row.primaryTopicId },
        gradeCodes: row.gradeCodes,
        stimulusId: row.stimulusId,
        authorName: row.authorName,
        updatedAt: row.updatedAt,
      })),
      total: matching.length,
    };
  }

  async softDelete(questionId: string, deletion: { deletedAt: Date }): Promise<void> {
    const row = this.rows.get(questionId);
    if (row) row.deletedAt = deletion.deletedAt;
  }

  async applyTransition(questionId: string, transition: QuestionTransition): Promise<void> {
    const row = this.rows.get(questionId);
    if (!row) throw new Error(`Missing question ${questionId}`);
    this.rows.set(questionId, {
      ...row,
      status: transition.status,
      ownershipLayer: transition.ownershipLayer,
      organizationId: transition.organizationId,
      review: transition.review
        ? {
            reviewerName: `Reviewer ${transition.review.reviewedById}`,
            reviewedAt: transition.review.reviewedAt,
            note: transition.review.note,
          }
        : row.review,
    });
  }

  async findByStemNormalized(
    stemNormalized: string,
    scope: QuestionScope,
    options: { excludeId?: string; limit: number },
  ): Promise<QuestionDuplicateRecord[]> {
    return [...this.rows.values()]
      .filter(
        (row) =>
          !row.deletedAt &&
          row.id !== options.excludeId &&
          row.stemNormalized === stemNormalized &&
          isInScope(row, scope),
      )
      .slice(0, options.limit)
      .map(({ id, stem, status, ownershipLayer }) => ({ id, stem, status, ownershipLayer }));
  }

  async countStemDuplicates(
    questionIds: readonly string[],
    scope: QuestionScope,
  ): Promise<Map<string, number>> {
    const live = [...this.rows.values()].filter((row) => !row.deletedAt && isInScope(row, scope));
    return new Map(
      questionIds.map((questionId) => {
        const stem = this.rows.get(questionId)?.stemNormalized;
        const others = live.filter((row) => row.id !== questionId && row.stemNormalized === stem);
        return [questionId, others.length];
      }),
    );
  }

  private toStored(question: QuestionDraft) {
    return {
      subjectId: question.subjectId,
      primaryTopicId: question.primaryTopicId,
      secondaryTopicIds: question.topicIds.filter((topicId) => topicId !== question.primaryTopicId),
      topicIds: question.topicIds,
      gradeCodes: question.gradeCodes,
      itemFormat: question.itemFormat,
      answerType: question.answerType,
      cognitiveLevel: question.cognitiveLevel,
      ownershipLayer: question.ownershipLayer,
      organizationId: question.organizationId,
      competencyCode: question.competencyCode,
      stimulusId: question.stimulusId,
      stem: question.stem,
      stemNormalized: question.stemNormalized,
      solution: question.solution,
      yccd: question.yccd,
      items: question.items,
    };
  }
}

function matchesFilter(row: StoredQuestion, filter: QuestionListFilter): boolean {
  return (
    (!filter.subjectId || row.subjectId === filter.subjectId) &&
    (!filter.topicId || row.topicIds.includes(filter.topicId)) &&
    (!filter.cognitiveLevel || row.cognitiveLevel === filter.cognitiveLevel) &&
    (!filter.itemFormat || row.itemFormat === filter.itemFormat) &&
    (!filter.ownershipLayer || row.ownershipLayer === filter.ownershipLayer) &&
    (!filter.status || row.status === filter.status) &&
    (!filter.stimulusId || row.stimulusId === filter.stimulusId)
  );
}

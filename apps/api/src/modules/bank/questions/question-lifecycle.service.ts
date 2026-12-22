import { Inject, Injectable } from '@nestjs/common';
import {
  AppError,
  AUDIT_ACTIONS,
  ERROR_CODES,
  LIFECYCLE_ACTIONS,
  OWNERSHIP_LAYERS,
  QUESTION_PAGE_SIZE_DEFAULT,
  QUESTION_STATUSES,
  type AuditActionCode,
  type LifecycleAction,
  type QuestionDetail,
  type ReviewQueuePage,
  type ReviewQueueQuery,
} from '@educational-arena/shared';
import { AUDIT_PORT, type AuditPort } from '#modules/audit/ports/audit.port.js';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import {
  TRANSACTION_PORT,
  type TransactionPort,
} from '#platform/database/transaction.port.js';
import type { BankActor } from '../bank-actor.js';
import {
  QUESTION_REPOSITORY,
  type QuestionRepository,
} from '../ports/question.repository.js';
import { transitionQuestion } from './question-lifecycle.js';
import { questionReadScope } from './question-scope.js';
import { QuestionService } from './question.service.js';

const AUDIT_ACTION_BY_TRANSITION: Record<LifecycleAction, AuditActionCode> = {
  [LIFECYCLE_ACTIONS.PUBLISH]: AUDIT_ACTIONS.BANK_QUESTION_PUBLISH,
  [LIFECYCLE_ACTIONS.SUBMIT_REVIEW]: AUDIT_ACTIONS.BANK_QUESTION_SUBMIT_REVIEW,
  [LIFECYCLE_ACTIONS.APPROVE]: AUDIT_ACTIONS.BANK_QUESTION_APPROVE,
  [LIFECYCLE_ACTIONS.REJECT]: AUDIT_ACTIONS.BANK_QUESTION_REJECT,
  [LIFECYCLE_ACTIONS.ARCHIVE]: AUDIT_ACTIONS.BANK_QUESTION_ARCHIVE,
  [LIFECYCLE_ACTIONS.UNARCHIVE]: AUDIT_ACTIONS.BANK_QUESTION_UNARCHIVE,
};

const REVIEW_DECISIONS: readonly LifecycleAction[] = [
  LIFECYCLE_ACTIONS.APPROVE,
  LIFECYCLE_ACTIONS.REJECT,
];

/**
 * Moves questions through their lifecycle (draft → approved / in review → …) and serves the
 * review queue. Kept apart from QuestionService, which owns content edits.
 */
@Injectable()
export class QuestionLifecycleService {
  constructor(
    @Inject(QUESTION_REPOSITORY) private readonly questions: QuestionRepository,
    @Inject(AUDIT_PORT) private readonly audit: AuditPort,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
    private readonly questionService: QuestionService,
  ) {}

  async transition(
    questionId: string,
    action: LifecycleAction,
    actor: BankActor,
    note: string | null = null,
  ): Promise<QuestionDetail> {
    await this.tx.run(async () => {
      const question = await this.questionService.getReadableQuestion(
        questionId,
        actor,
      );
      const result = transitionQuestion(question, action, actor);
      if (result.outcome === 'forbidden') {
        throw new AppError(
          ERROR_CODES.AUTH_FORBIDDEN,
          'Bạn không có quyền thực hiện thao tác này',
          403,
        );
      }
      if (result.outcome === 'invalid') {
        throw new AppError(
          ERROR_CODES.BANK_INVALID_TRANSITION,
          'Trạng thái câu đã thay đổi. Tải lại trang để xem trạng thái mới.',
          409,
        );
      }

      const now = this.clock.now();
      const { next } = result;
      await this.questions.applyTransition(questionId, {
        ...next,
        organizationId:
          next.ownershipLayer === OWNERSHIP_LAYERS.CENTER
            ? question.organizationId
            : null,
        updatedById: actor.userId,
        review: REVIEW_DECISIONS.includes(action)
          ? { reviewedById: actor.userId, reviewedAt: now, note }
          : undefined,
      });

      const entity = {
        occurredAt: now,
        actorUserId: actor.userId,
        entityType: 'question',
        entityId: questionId,
      };
      await this.audit.record({
        ...entity,
        actionCode: AUDIT_ACTION_BY_TRANSITION[action],
        before: { status: question.status },
        after: { status: next.status, note },
      });
      if (next.ownershipLayer !== question.ownershipLayer) {
        await this.audit.record({
          ...entity,
          actionCode: AUDIT_ACTIONS.BANK_QUESTION_OWNERSHIP_CHANGE,
          before: { ownershipLayer: question.ownershipLayer },
          after: { ownershipLayer: next.ownershipLayer },
        });
      }
    });
    return this.questionService.getQuestion(questionId, actor);
  }

  /** System questions waiting for review, each flagged with its duplicate-stem count. */
  async listReviewQueue(
    query: ReviewQueueQuery,
    actor: BankActor,
  ): Promise<ReviewQueuePage> {
    const page = await this.questionService.listQuestions(
      {
        ownershipLayer: OWNERSHIP_LAYERS.SYSTEM,
        status: QUESTION_STATUSES.IN_REVIEW,
        page: query.page,
        pageSize: QUESTION_PAGE_SIZE_DEFAULT,
      },
      actor,
    );
    const duplicateCounts = await this.questions.countStemDuplicates(
      page.items.map((item) => item.id),
      questionReadScope(actor),
    );
    return {
      ...page,
      items: page.items.map((item) => ({
        ...item,
        duplicateCount: duplicateCounts.get(item.id) ?? 0,
      })),
    };
  }
}

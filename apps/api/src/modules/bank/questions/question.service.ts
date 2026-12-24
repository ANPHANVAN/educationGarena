import { Inject, Injectable } from '@nestjs/common';
import {
  AppError,
  AUDIT_ACTIONS,
  ERROR_CODES,
  OWNERSHIP_LAYERS,
  QUESTION_STATUSES,
  type OwnershipLayer,
  type QuestionDetail,
  type QuestionDuplicates,
  type QuestionDuplicatesQuery,
  type QuestionInput,
  type QuestionListQuery,
  type QuestionPage,
  type StimulusBrief,
  type StoredImage,
} from '@educational-arena/shared';
import { AUDIT_PORT, type AuditPort } from '#modules/audit/ports/audit.port.js';
import { FileService } from '#modules/files/file.service.js';
import type { AttachmentTarget } from '#modules/files/ports/file-object.repository.js';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import { TRANSACTION_PORT, type TransactionPort } from '#platform/database/transaction.port.js';
import { toFieldValidationError } from '#platform/errors/validation-error.js';
import { TaxonomyService } from '#modules/taxonomy/taxonomy.service.js';
import type { BankActor } from '../bank-actor.js';
import { StimulusService } from '../stimuli/stimulus.service.js';
import {
  QUESTION_REPOSITORY,
  type QuestionDraft,
  type QuestionRecord,
  type QuestionRepository,
} from '../ports/question.repository.js';
import { canDeleteQuestion, canEditQuestion, listAllowedActions } from './question-access.js';
import { QuestionFactory } from './question.factory.js';
import { isInScope, questionReadScope } from './question-scope.js';
import { normalizeStem } from './stem-normalizer.js';

type FieldErrors = Record<string, string>;

const DUPLICATE_LIMIT = 5;

@Injectable()
export class QuestionService {
  constructor(
    @Inject(QUESTION_REPOSITORY) private readonly questions: QuestionRepository,
    @Inject(AUDIT_PORT) private readonly audit: AuditPort,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
    private readonly factory: QuestionFactory,
    private readonly taxonomy: TaxonomyService,
    private readonly files: FileService,
    private readonly stimuli: StimulusService,
  ) {}

  async createQuestion(input: QuestionInput, actor: BankActor): Promise<QuestionDetail> {
    const questionId = await this.tx.run(async () => {
      const draft = await this.prepareDraft(input, actor, null);
      const createdId = await this.questions.create({ ...draft, createdById: actor.userId });
      await this.files.replaceAttachments(stemImagesOf(createdId), input.stemImageIds);
      return createdId;
    });
    return this.getQuestion(questionId, actor);
  }

  async updateQuestion(
    questionId: string,
    input: QuestionInput,
    actor: BankActor,
  ): Promise<QuestionDetail> {
    await this.tx.run(async () => {
      const existing = await this.getEditableQuestion(questionId, actor);
      if (existing.itemFormat !== input.itemFormat) {
        throw toFieldValidationError({
          itemFormat: 'Không đổi được dạng thức của câu đã lưu. Hãy tạo câu mới.',
        });
      }
      const draft = await this.prepareDraft(input, actor, existing);
      await this.questions.replace(questionId, { ...draft, updatedById: actor.userId });
      await this.files.replaceAttachments(stemImagesOf(questionId), input.stemImageIds);
      await this.auditUpdate(existing, draft, actor);
    });
    return this.getQuestion(questionId, actor);
  }

  async findDuplicates(query: QuestionDuplicatesQuery, actor: BankActor): Promise<QuestionDuplicates> {
    const items = await this.questions.findByStemNormalized(
      normalizeStem(query.stem),
      questionReadScope(actor),
      { excludeId: query.excludeId, limit: DUPLICATE_LIMIT },
    );
    return { items };
  }

  async getQuestion(questionId: string, actor: BankActor): Promise<QuestionDetail> {
    const question = await this.getReadableQuestion(questionId, actor);
    const stemImageIds = await this.files.listAttachedFileIds(stemImagesOf(questionId));
    const stemImages = await this.files.presignImages(stemImageIds);
    const stimulus = question.stimulusId ? await this.stimuli.getBrief(question.stimulusId) : null;
    return this.toQuestionDetail(question, stemImages, stimulus, actor);
  }

  async listQuestions(query: QuestionListQuery, actor: BankActor): Promise<QuestionPage> {
    const { page, pageSize, ...filter } = query;
    const { items, total } = await this.questions.list(filter, questionReadScope(actor), {
      page,
      pageSize,
    });
    return {
      items: items.map(({ createdById, organizationId: _, updatedAt, ...summary }) => ({
        ...summary,
        isMine: createdById === actor.userId,
        updatedAt: updatedAt.toISOString(),
      })),
      total,
      page,
      pageSize,
    };
  }

  async deleteQuestion(questionId: string, actor: BankActor): Promise<void> {
    await this.tx.run(async () => {
      const question = await this.getEditableQuestion(questionId, actor);
      if (!canDeleteQuestion(question, actor)) {
        throw new AppError(
          ERROR_CODES.CONFLICT,
          'Câu đã dùng được thì lưu trữ thay vì xóa',
          409,
        );
      }
      await this.questions.softDelete(questionId, {
        deletedById: actor.userId,
        deletedAt: this.clock.now(),
      });
    });
  }

  /** 404 when missing or outside the read scope, so existence is never leaked. */
  async getReadableQuestion(questionId: string, actor: BankActor): Promise<QuestionRecord> {
    const question = await this.questions.findById(questionId);
    if (!question || !isInScope(question, questionReadScope(actor))) {
      throw new AppError(ERROR_CODES.NOT_FOUND, 'Không tìm thấy câu hỏi', 404);
    }
    return question;
  }

  private async getEditableQuestion(questionId: string, actor: BankActor): Promise<QuestionRecord> {
    const question = await this.getReadableQuestion(questionId, actor);
    if (!canEditQuestion(question, actor)) {
      throw new AppError(ERROR_CODES.AUTH_FORBIDDEN, 'Bạn không có quyền sửa câu này', 403);
    }
    return question;
  }

  /** Approved content is in use, so its edits are audited; so is any change of layer. */
  private async auditUpdate(
    existing: QuestionRecord,
    draft: QuestionDraft,
    actor: BankActor,
  ): Promise<void> {
    const occurredAt = this.clock.now();
    const entity = { actorUserId: actor.userId, entityType: 'question', entityId: existing.id };
    if (existing.status === QUESTION_STATUSES.APPROVED) {
      await this.audit.record({
        ...entity,
        occurredAt,
        actionCode: AUDIT_ACTIONS.BANK_QUESTION_UPDATE,
        before: { stem: existing.stem },
        after: { stem: draft.stem },
      });
    }
    if (existing.ownershipLayer !== draft.ownershipLayer) {
      await this.audit.record({
        ...entity,
        occurredAt,
        actionCode: AUDIT_ACTIONS.BANK_QUESTION_OWNERSHIP_CHANGE,
        before: { ownershipLayer: existing.ownershipLayer },
        after: { ownershipLayer: draft.ownershipLayer },
      });
    }
  }

  private async prepareDraft(
    input: QuestionInput,
    actor: BankActor,
    existing: QuestionRecord | null,
  ): Promise<QuestionDraft> {
    const content = this.factory.build(input);
    const fieldErrors: FieldErrors = {
      ...(await this.findClassificationErrors(input)),
      ...(await this.findTopicErrors(input)),
      ...(await this.findStemImageErrors(input)),
      ...(await this.stimuli.findAttachErrors(
        input.stimulusId,
        input.subjectId,
        actor,
        existing?.stimulusId ?? null,
      )),
      ...findOwnershipErrors(input.ownershipLayer, actor, existing),
    };
    if (Object.keys(fieldErrors).length > 0) throw toFieldValidationError(fieldErrors);

    return {
      subjectId: input.subjectId,
      primaryTopicId: input.primaryTopicId,
      topicIds: [...new Set([input.primaryTopicId, ...input.secondaryTopicIds])],
      gradeCodes: [...new Set(input.gradeCodes)],
      itemFormat: content.itemFormat,
      answerType: content.answerType,
      cognitiveLevel: input.cognitiveLevel,
      ownershipLayer: input.ownershipLayer,
      organizationId: resolveOrganizationId(input.ownershipLayer, actor, existing),
      competencyCode: input.competencyCode,
      stimulusId: input.stimulusId,
      stem: input.stem,
      stemNormalized: normalizeStem(input.stem),
      solution: input.solution,
      yccd: input.yccd,
      items: content.items,
    };
  }

  private async findClassificationErrors(input: QuestionInput): Promise<FieldErrors> {
    const lookups = await this.taxonomy.listClassificationLookups();
    const hasCode = (options: { code: string }[], code: string) =>
      options.some((option) => option.code === code);
    const fieldErrors: FieldErrors = {};
    if (!hasCode(lookups.cognitiveLevels, input.cognitiveLevel)) {
      fieldErrors.cognitiveLevel = 'Mức độ không hợp lệ';
    }
    if (!input.gradeCodes.every((gradeCode) => hasCode(lookups.gradeLevels, gradeCode))) {
      fieldErrors.gradeCodes = 'Lớp không hợp lệ';
    }
    if (input.competencyCode && !hasCode(lookups.competencies, input.competencyCode)) {
      fieldErrors.competencyCode = 'Năng lực không hợp lệ';
    }
    return fieldErrors;
  }

  private async findTopicErrors(input: QuestionInput): Promise<FieldErrors> {
    const topics = await this.taxonomy.listTopicsByIds([
      input.primaryTopicId,
      ...input.secondaryTopicIds,
    ]);
    const isTopicOfSubject = (topicId: string) =>
      topics.some((topic) => topic.id === topicId && topic.subjectId === input.subjectId);
    const fieldErrors: FieldErrors = {};
    if (!isTopicOfSubject(input.primaryTopicId)) {
      fieldErrors.primaryTopicId = 'Chủ đề chính không thuộc môn đã chọn';
    }
    if (!input.secondaryTopicIds.every(isTopicOfSubject)) {
      fieldErrors.secondaryTopicIds = 'Chủ đề phụ phải thuộc môn đã chọn';
    }
    return fieldErrors;
  }

  private async findStemImageErrors(input: QuestionInput): Promise<FieldErrors> {
    if (new Set(input.stemImageIds).size !== input.stemImageIds.length) {
      return { stemImageIds: 'Một ảnh chỉ gắn một lần' };
    }
    const unknownIds = await this.files.findUnknownFileIds(input.stemImageIds);
    return unknownIds.length > 0 ? { stemImageIds: 'Ảnh không còn tồn tại. Tải ảnh lên lại.' } : {};
  }

  private toQuestionDetail(
    question: QuestionRecord,
    stemImages: StoredImage[],
    stimulus: StimulusBrief | null,
    actor: BankActor,
  ): QuestionDetail {
    return {
      id: question.id,
      subjectId: question.subjectId,
      primaryTopicId: question.primaryTopicId,
      secondaryTopicIds: question.secondaryTopicIds,
      gradeCodes: question.gradeCodes,
      cognitiveLevel: question.cognitiveLevel,
      ownershipLayer: question.ownershipLayer,
      competencyCode: question.competencyCode,
      stimulusId: question.stimulusId,
      stem: question.stem,
      stemImageIds: stemImages.map((image) => image.fileId),
      stemImages,
      stimulus,
      solution: question.solution,
      yccd: question.yccd,
      ...this.factory.restoreContent(question),
      status: question.status,
      organizationId: question.organizationId,
      createdById: question.createdById,
      authorName: question.authorName,
      createdAt: question.createdAt.toISOString(),
      updatedAt: question.updatedAt.toISOString(),
      review: question.review
        ? { ...question.review, reviewedAt: question.review.reviewedAt.toISOString() }
        : null,
      allowedActions: listAllowedActions(question, actor),
    };
  }
}

function stemImagesOf(questionId: string): AttachmentTarget {
  return { entityType: 'question', entityId: questionId, role: 'stem' };
}

function findOwnershipErrors(
  ownershipLayer: OwnershipLayer,
  actor: BankActor,
  existing: QuestionRecord | null,
): FieldErrors {
  const isUnchanged = existing?.ownershipLayer === ownershipLayer;
  if (ownershipLayer === OWNERSHIP_LAYERS.SYSTEM && !isUnchanged) {
    return { ownershipLayer: 'Câu vào kho hệ thống bằng nút "Nộp vào kho hệ thống"' };
  }
  const isReturnedOwnDraft =
    existing?.status === QUESTION_STATUSES.DRAFT && existing.createdById === actor.userId;
  if (existing?.ownershipLayer === OWNERSHIP_LAYERS.SYSTEM && !isUnchanged && !isReturnedOwnDraft) {
    return { ownershipLayer: 'Câu đã thuộc kho hệ thống, chỉ tác giả đổi được khi câu bị trả lại' };
  }
  if (ownershipLayer === OWNERSHIP_LAYERS.CENTER && !isUnchanged && !actor.organizationId) {
    return { ownershipLayer: 'Tài khoản chưa thuộc trung tâm nào' };
  }
  return {};
}

function resolveOrganizationId(
  ownershipLayer: OwnershipLayer,
  actor: BankActor,
  existing: QuestionRecord | null,
): string | null {
  if (ownershipLayer !== OWNERSHIP_LAYERS.CENTER) return null;
  return existing?.ownershipLayer === OWNERSHIP_LAYERS.CENTER
    ? existing.organizationId
    : actor.organizationId;
}

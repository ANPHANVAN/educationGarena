import { Inject, Injectable } from '@nestjs/common';
import {
  AppError,
  ERROR_CODES,
  STIMULUS_ACTIONS,
  STIMULUS_PAGE_SIZE,
  type StimulusAction,
  type StimulusBrief,
  type StimulusDetail,
  type StimulusInput,
  type StimulusListQuery,
  type StimulusPage,
  type StimulusSummary,
} from '@educational-arena/shared';
import { FileService } from '#modules/files/file.service.js';
import type { AttachmentTarget } from '#modules/files/ports/file-object.repository.js';
import { TaxonomyService } from '#modules/taxonomy/taxonomy.service.js';
import { CLOCK_PORT, type ClockPort } from '#platform/clock/clock.port.js';
import {
  TRANSACTION_PORT,
  type TransactionPort,
} from '#platform/database/transaction.port.js';
import { toFieldValidationError } from '#platform/errors/validation-error.js';
import type { BankActor } from '../bank-actor.js';
import {
  STIMULUS_REPOSITORY,
  type StimulusRecord,
  type StimulusRepository,
} from '../ports/stimulus.repository.js';

type FieldErrors = Record<string, string>;

/** Same reach as questions: own stimuli plus those an approved system question uses. */
export function canReadStimulus(
  stimulus: StimulusRecord,
  actor: BankActor,
): boolean {
  return stimulus.createdById === actor.userId || stimulus.usedBySystemApproved;
}

function listAllowedActions(
  stimulus: StimulusRecord,
  actor: BankActor,
): StimulusAction[] {
  if (stimulus.createdById !== actor.userId) return [];
  return stimulus.questionCount === 0
    ? [STIMULUS_ACTIONS.EDIT, STIMULUS_ACTIONS.DELETE]
    : [STIMULUS_ACTIONS.EDIT];
}

function stimulusImagesOf(stimulusId: string): AttachmentTarget {
  return { entityType: 'stimulus', entityId: stimulusId, role: 'content' };
}

@Injectable()
export class StimulusService {
  constructor(
    @Inject(STIMULUS_REPOSITORY) private readonly stimuli: StimulusRepository,
    @Inject(TRANSACTION_PORT) private readonly tx: TransactionPort,
    @Inject(CLOCK_PORT) private readonly clock: ClockPort,
    private readonly taxonomy: TaxonomyService,
    private readonly files: FileService,
  ) {}

  async createStimulus(
    input: StimulusInput,
    actor: BankActor,
  ): Promise<StimulusDetail> {
    const stimulusId = await this.tx.run(async () => {
      await this.assertValidInput(input, null);
      const createdId = await this.stimuli.create({
        subjectId: input.subjectId,
        content: input.content,
        bundlePolicy: input.bundlePolicy,
        createdById: actor.userId,
        organizationId: actor.organizationId,
      });
      await this.files.replaceAttachments(
        stimulusImagesOf(createdId),
        input.imageIds,
      );
      return createdId;
    });
    return this.getStimulus(stimulusId, actor);
  }

  async updateStimulus(
    stimulusId: string,
    input: StimulusInput,
    actor: BankActor,
  ): Promise<StimulusDetail> {
    await this.tx.run(async () => {
      const existing = await this.getOwnStimulus(stimulusId, actor);
      await this.assertValidInput(input, existing);
      await this.stimuli.update(stimulusId, {
        subjectId: input.subjectId,
        content: input.content,
        bundlePolicy: input.bundlePolicy,
        updatedById: actor.userId,
      });
      await this.files.replaceAttachments(
        stimulusImagesOf(stimulusId),
        input.imageIds,
      );
    });
    return this.getStimulus(stimulusId, actor);
  }

  async getStimulus(
    stimulusId: string,
    actor: BankActor,
  ): Promise<StimulusDetail> {
    const stimulus = await this.getReadableStimulus(stimulusId, actor);
    const imageIds = await this.files.listAttachedFileIds(
      stimulusImagesOf(stimulusId),
    );
    return {
      ...this.toSummary(stimulus, actor),
      imageIds,
      images: await this.files.presignImages(imageIds),
      allowedActions: listAllowedActions(stimulus, actor),
    };
  }

  async listStimuli(
    query: StimulusListQuery,
    actor: BankActor,
  ): Promise<StimulusPage> {
    const { items, total } = await this.stimuli.listReadable(
      { subjectId: query.subjectId },
      actor.userId,
      { page: query.page, pageSize: STIMULUS_PAGE_SIZE },
    );
    return {
      items: items.map((stimulus) => this.toSummary(stimulus, actor)),
      total,
      page: query.page,
      pageSize: STIMULUS_PAGE_SIZE,
    };
  }

  async deleteStimulus(stimulusId: string, actor: BankActor): Promise<void> {
    await this.tx.run(async () => {
      const stimulus = await this.getOwnStimulus(stimulusId, actor);
      if (stimulus.questionCount > 0) {
        throw new AppError(
          ERROR_CODES.CONFLICT,
          `Ngữ liệu đang gắn với ${stimulus.questionCount} câu. Gỡ ngữ liệu khỏi các câu đó trước khi xóa.`,
          409,
        );
      }
      await this.stimuli.softDelete(stimulusId, {
        deletedById: actor.userId,
        deletedAt: this.clock.now(),
      });
    });
  }

  /**
   * Field errors for attaching `stimulusId` to a question of `subjectId`. The stimulus the
   * question already carries stays attachable even if it left the reader's scope.
   */
  async findAttachErrors(
    stimulusId: string | null,
    subjectId: string,
    actor: BankActor,
    currentStimulusId: string | null,
  ): Promise<FieldErrors> {
    if (!stimulusId) return {};
    const stimulus = await this.stimuli.findById(stimulusId);
    const isReachable =
      stimulus &&
      (stimulusId === currentStimulusId || canReadStimulus(stimulus, actor));
    if (!isReachable)
      return { stimulusId: 'Không tìm thấy ngữ liệu. Chọn ngữ liệu khác.' };
    if (stimulus.subjectId !== subjectId) {
      return { stimulusId: 'Ngữ liệu phải cùng môn với câu hỏi' };
    }
    return {};
  }

  /** What a readable question shows of its stimulus; null if the stimulus was removed. */
  async getBrief(stimulusId: string): Promise<StimulusBrief | null> {
    const stimulus = await this.stimuli.findById(stimulusId);
    if (!stimulus) return null;
    const imageIds = await this.files.listAttachedFileIds(
      stimulusImagesOf(stimulusId),
    );
    return {
      id: stimulus.id,
      content: stimulus.content,
      bundlePolicy: stimulus.bundlePolicy,
      images: await this.files.presignImages(imageIds),
    };
  }

  /** 404 when missing or outside the read scope, so existence is never leaked. */
  private async getReadableStimulus(
    stimulusId: string,
    actor: BankActor,
  ): Promise<StimulusRecord> {
    const stimulus = await this.stimuli.findById(stimulusId);
    if (!stimulus || !canReadStimulus(stimulus, actor)) {
      throw new AppError(ERROR_CODES.NOT_FOUND, 'Không tìm thấy ngữ liệu', 404);
    }
    return stimulus;
  }

  private async getOwnStimulus(
    stimulusId: string,
    actor: BankActor,
  ): Promise<StimulusRecord> {
    const stimulus = await this.getReadableStimulus(stimulusId, actor);
    if (stimulus.createdById !== actor.userId) {
      throw new AppError(
        ERROR_CODES.AUTH_FORBIDDEN,
        'Chỉ tác giả sửa được ngữ liệu này',
        403,
      );
    }
    return stimulus;
  }

  private async assertValidInput(
    input: StimulusInput,
    existing: StimulusRecord | null,
  ) {
    const fieldErrors: FieldErrors = {};
    const subjects = await this.taxonomy.listSubjects();
    if (!subjects.some((subject) => subject.id === input.subjectId)) {
      fieldErrors.subjectId = 'Môn không hợp lệ';
    } else if (
      existing &&
      existing.questionCount > 0 &&
      existing.subjectId !== input.subjectId
    ) {
      fieldErrors.subjectId =
        'Ngữ liệu đang gắn với câu hỏi nên không đổi được môn';
    }
    if (new Set(input.imageIds).size !== input.imageIds.length) {
      fieldErrors.imageIds = 'Một ảnh chỉ gắn một lần';
    } else if (
      (await this.files.findUnknownFileIds(input.imageIds)).length > 0
    ) {
      fieldErrors.imageIds = 'Ảnh không còn tồn tại. Tải ảnh lên lại.';
    }
    if (Object.keys(fieldErrors).length > 0)
      throw toFieldValidationError(fieldErrors);
  }

  private toSummary(
    stimulus: StimulusRecord,
    actor: BankActor,
  ): StimulusSummary {
    return {
      id: stimulus.id,
      subjectId: stimulus.subjectId,
      content: stimulus.content,
      bundlePolicy: stimulus.bundlePolicy,
      questionCount: stimulus.questionCount,
      authorName: stimulus.authorName,
      isMine: stimulus.createdById === actor.userId,
      updatedAt: stimulus.updatedAt.toISOString(),
    };
  }
}

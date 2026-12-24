import { Injectable } from '@nestjs/common';
import type { z } from 'zod';
import type {
  AnswerType,
  ItemFormat,
  QuestionContent,
  QuestionInput,
} from '@educational-arena/shared';
import { toValidationError } from '#platform/errors/validation-error.js';
import type { QuestionItemDraft } from '../ports/question.repository.js';
import { mcqSingleBuilder } from './builders/mcq-single.builder.js';
import { shortAnswerBuilder } from './builders/short-answer.builder.js';
import { trueFalseGroupBuilder } from './builders/true-false-group.builder.js';

/** Format-specific part of the aggregate as stored: items plus question-level answer data. */
export type StoredQuestionContent = {
  itemFormat: ItemFormat;
  answerType: AnswerType | null;
  items: readonly QuestionItemDraft[];
};

export type BuiltQuestionContent = {
  itemFormat: ItemFormat;
  answerType: AnswerType | null;
  items: QuestionItemDraft[];
};

/** One per item format: validates the format's content and maps it to and from stored rows. */
export interface QuestionFormatBuilder<TContent extends QuestionContent = QuestionContent> {
  readonly itemFormat: TContent['itemFormat'];
  readonly contentSchema: z.ZodType<TContent>;
  toStored(content: TContent): Omit<BuiltQuestionContent, 'itemFormat'>;
  fromStored(stored: StoredQuestionContent): TContent;
}

/**
 * Factory: picks the builder for `itemFormat`. A new format registers a builder here;
 * `QuestionService` stays unchanged.
 */
@Injectable()
export class QuestionFactory {
  private readonly builders = new Map<ItemFormat, QuestionFormatBuilder>(
    [mcqSingleBuilder, trueFalseGroupBuilder, shortAnswerBuilder].map((builder) => [
      builder.itemFormat,
      builder as QuestionFormatBuilder,
    ]),
  );

  build(input: QuestionInput): BuiltQuestionContent {
    const builder = this.getBuilder(input.itemFormat);
    const parsed = builder.contentSchema.safeParse(input);
    if (!parsed.success) throw toValidationError(parsed.error.issues);
    return { itemFormat: builder.itemFormat, ...builder.toStored(parsed.data) };
  }

  restoreContent(stored: StoredQuestionContent): QuestionContent {
    return this.getBuilder(stored.itemFormat).fromStored(stored);
  }

  private getBuilder(itemFormat: ItemFormat): QuestionFormatBuilder {
    const builder = this.builders.get(itemFormat);
    if (!builder) throw new Error(`No question builder for item format ${itemFormat}`);
    return builder;
  }
}

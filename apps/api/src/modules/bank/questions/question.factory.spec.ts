import { describe, expect, it } from 'vitest';
import {
  AppError,
  ERROR_CODES,
  ITEM_FORMATS,
  questionInputSchema,
  type QuestionInput,
} from '@educational-arena/shared';
import { QuestionFactory } from './question.factory.js';

const SUBJECT_ID = '00000000-0000-4000-8000-000000000001';
const TOPIC_ID = '00000000-0000-4000-8000-000000000002';

function mcqInput(choices: { label: string; content: string; isCorrect: boolean }[]): QuestionInput {
  return {
    itemFormat: ITEM_FORMATS.MCQ_SINGLE,
    subjectId: SUBJECT_ID,
    primaryTopicId: TOPIC_ID,
    secondaryTopicIds: [],
    gradeCodes: ['12'],
    cognitiveLevel: 'NB',
    ownershipLayer: 'personal',
    competencyCode: null,
    stem: 'Đạo hàm của $y = x^2$ là',
    solution: null,
    yccd: null,
    choices,
  } as QuestionInput;
}

const fourChoices = [
  { label: 'A', content: '$2x$', isCorrect: true },
  { label: 'B', content: '$x$', isCorrect: false },
  { label: 'C', content: '$x^2$', isCorrect: false },
  { label: 'D', content: '$2$', isCorrect: false },
];

function fieldErrorsOf(work: () => unknown): Record<string, string> {
  try {
    work();
  } catch (error) {
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).code).toBe(ERROR_CODES.VALIDATION);
    return ((error as AppError).details as { fieldErrors: Record<string, string> }).fieldErrors;
  }
  throw new Error('expected a validation error');
}

describe('QuestionFactory (MCQ_SINGLE)', () => {
  const factory = new QuestionFactory();

  it('builds one item with four ordered choices and restores the same content', () => {
    const built = factory.build(mcqInput(fourChoices));

    expect(built.items).toHaveLength(1);
    expect(built.items[0]?.choices.map((choice) => choice.position)).toEqual([1, 2, 3, 4]);
    expect(factory.restoreContent(built)).toEqual({
      itemFormat: ITEM_FORMATS.MCQ_SINGLE,
      choices: fourChoices,
    });
  });

  it('rejects a question with fewer than four choices', () => {
    expect(fieldErrorsOf(() => factory.build(mcqInput(fourChoices.slice(0, 3))))).toHaveProperty(
      'choices',
    );
  });

  it('rejects two correct choices', () => {
    const twoCorrect = fourChoices.map((choice) => ({ ...choice, isCorrect: choice.label <= 'B' }));
    expect(fieldErrorsOf(() => factory.build(mcqInput(twoCorrect)))).toEqual({
      choices: 'Chọn đúng một đáp án đúng',
    });
  });

  it('shares its rule with the HTTP schema so the form and the API agree', () => {
    expect(questionInputSchema.safeParse(mcqInput(fourChoices)).success).toBe(true);
    expect(
      questionInputSchema.safeParse(mcqInput(fourChoices.map((c) => ({ ...c, isCorrect: false }))))
        .success,
    ).toBe(false);
  });
});

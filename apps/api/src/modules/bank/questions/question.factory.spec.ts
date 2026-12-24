import { describe, expect, it } from 'vitest';
import {
  AppError,
  ERROR_CODES,
  ITEM_FORMATS,
  questionInputSchema,
  type QuestionInput,
} from '@educational-arena/shared';
import {
  shortAnswerQuestionInput,
  trueFalseQuestionInput,
} from '../testing/bank-test-fixtures.js';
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
    stemImageIds: [],
    stimulusId: null,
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

  it('shares its rule with the HTTP schema so the form and the API agree (MCQ)', () => {
    expect(questionInputSchema.safeParse(mcqInput(fourChoices)).success).toBe(true);
    expect(
      questionInputSchema.safeParse(mcqInput(fourChoices.map((c) => ({ ...c, isCorrect: false }))))
        .success,
    ).toBe(false);
  });
});

describe('QuestionFactory (SHORT_ANSWER)', () => {
  const factory = new QuestionFactory();

  it('stores one item with normalized values and aliases, merging duplicates', () => {
    const built = factory.build(
      shortAnswerQuestionInput({
        acceptedAnswers: [
          { value: '0,50', aliases: ['1/2', ' 0.5 ', '1/2'] },
          { value: '.5', aliases: ['2/4'] },
        ],
      }),
    );

    expect(built.answerType).toBe('number');
    expect(built.items).toHaveLength(1);
    expect(built.items[0]?.acceptedAnswers).toEqual([
      { valueNormalized: '0.5', aliases: ['1/2', '2/4'] },
    ]);
    expect(factory.restoreContent(built)).toEqual({
      itemFormat: ITEM_FORMATS.SHORT_ANSWER,
      answerType: 'number',
      acceptedAnswers: [{ value: '0.5', aliases: ['1/2', '2/4'] }],
    });
  });

  it('requires at least one accepted answer', () => {
    expect(fieldErrorsOf(() => factory.build(shortAnswerQuestionInput({ acceptedAnswers: [] }))))
      .toEqual({ acceptedAnswers: 'Cần ít nhất một đáp án đúng' });
  });

  it('requires an answer type', () => {
    expect(
      fieldErrorsOf(() => factory.build(shortAnswerQuestionInput({ answerType: undefined }))),
    ).toEqual({ answerType: 'Chọn kiểu đáp án' });
  });
});

describe('QuestionFactory (TRUE_FALSE_GROUP)', () => {
  const factory = new QuestionFactory();
  const { ideas } = trueFalseQuestionInput() as Extract<QuestionInput, { ideas: unknown }>;

  it('builds four items at positions 1-4 with no choices and restores the same ideas', () => {
    const built = factory.build(trueFalseQuestionInput());

    expect(built.items.map((item) => item.position)).toEqual([1, 2, 3, 4]);
    expect(built.items.every((item) => item.choices.length === 0)).toBe(true);
    expect(built.items.map((item) => item.correctTf)).toEqual([true, false, true, false]);
    expect(factory.restoreContent(built)).toEqual({
      itemFormat: ITEM_FORMATS.TRUE_FALSE_GROUP,
      ideas,
    });
  });

  it('rejects a missing idea and a fifth idea', () => {
    expect(fieldErrorsOf(() => factory.build(trueFalseQuestionInput({ ideas: ideas.slice(0, 3) }))))
      .toEqual({ ideas: 'Cần đúng 4 ý a, b, c, d' });
    expect(
      fieldErrorsOf(() => factory.build(trueFalseQuestionInput({ ideas: [...ideas, ideas[0]] }))),
    ).toEqual({ ideas: 'Cần đúng 4 ý a, b, c, d' });
  });

  it('rejects an idea without a true/false answer', () => {
    const withoutAnswer = ideas.map((idea, index) =>
      index === 2 ? { ...idea, correctTf: null } : idea,
    );
    expect(fieldErrorsOf(() => factory.build(trueFalseQuestionInput({ ideas: withoutAnswer }))))
      .toEqual({ 'ideas.2.correctTf': 'Chọn Đúng hoặc Sai' });
  });

  it('rejects a cognitive level set on an idea', () => {
    const withLevel = ideas.map((idea, index) =>
      index === 0 ? { ...idea, cognitiveLevel: 'VDC' } : idea,
    );
    expect(
      fieldErrorsOf(() => factory.build(trueFalseQuestionInput({ ideas: withLevel }))),
    ).toHaveProperty('ideas.0');
  });
});

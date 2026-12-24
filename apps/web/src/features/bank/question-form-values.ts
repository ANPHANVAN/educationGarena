import {
  ANSWER_TYPES,
  ITEM_FORMATS,
  MCQ_CHOICE_LABELS,
  OWNERSHIP_LAYERS,
  TRUE_FALSE_IDEA_LABELS,
  type BankLookups,
  type ItemFormat,
  type QuestionDetail,
  type QuestionFormValues,
} from '@educational-arena/shared';

type DistributivePick<T, K extends PropertyKey> = T extends unknown
  ? Pick<T, Extract<keyof T, K>>
  : never;

/** The format-specific form fields (everything that changes when the format changes). */
export type QuestionContentFormValues = DistributivePick<
  QuestionFormValues,
  'itemFormat' | 'choices' | 'ideas' | 'answerType' | 'acceptedAnswers'
>;

export function createEmptyContent(itemFormat: ItemFormat): QuestionContentFormValues {
  switch (itemFormat) {
    case ITEM_FORMATS.MCQ_SINGLE:
      return {
        itemFormat,
        choices: MCQ_CHOICE_LABELS.map((label) => ({ label, content: '', isCorrect: false })),
      };
    case ITEM_FORMATS.TRUE_FALSE_GROUP:
      return {
        itemFormat,
        ideas: TRUE_FALSE_IDEA_LABELS.map(() => ({ stemIdea: '', correctTf: null, explanation: '' })),
      };
    case ITEM_FORMATS.SHORT_ANSWER:
      return {
        itemFormat,
        answerType: ANSWER_TYPES.NUMBER,
        acceptedAnswers: [{ value: '', aliases: [] }],
      };
  }
}

export function createEmptyQuestionValues(lookups: BankLookups): QuestionFormValues {
  return {
    subjectId: lookups.subjects[0]?.id ?? '',
    primaryTopicId: '',
    secondaryTopicIds: [],
    gradeCodes: [],
    cognitiveLevel: '',
    ownershipLayer: OWNERSHIP_LAYERS.PERSONAL,
    competencyCode: '',
    stem: '',
    stemImageIds: [],
    stimulusId: '',
    solution: '',
    yccd: '',
    ...createEmptyContent(ITEM_FORMATS.MCQ_SINGLE),
  };
}

function toContentFormValues(question: QuestionDetail): QuestionContentFormValues {
  switch (question.itemFormat) {
    case ITEM_FORMATS.MCQ_SINGLE:
      return { itemFormat: question.itemFormat, choices: question.choices };
    case ITEM_FORMATS.TRUE_FALSE_GROUP:
      return {
        itemFormat: question.itemFormat,
        ideas: question.ideas.map((idea) => ({ ...idea, explanation: idea.explanation ?? '' })),
      };
    case ITEM_FORMATS.SHORT_ANSWER:
      return {
        itemFormat: question.itemFormat,
        answerType: question.answerType,
        acceptedAnswers: question.acceptedAnswers,
      };
  }
}

/** Saved question → form fields (drops read-only fields such as status and author). */
export function toQuestionFormValues(question: QuestionDetail): QuestionFormValues {
  return {
    subjectId: question.subjectId,
    primaryTopicId: question.primaryTopicId,
    secondaryTopicIds: question.secondaryTopicIds,
    gradeCodes: question.gradeCodes,
    cognitiveLevel: question.cognitiveLevel,
    ownershipLayer: question.ownershipLayer as QuestionFormValues['ownershipLayer'],
    competencyCode: question.competencyCode ?? '',
    stem: question.stem,
    stemImageIds: question.stemImageIds,
    stimulusId: question.stimulusId ?? '',
    solution: question.solution ?? '',
    yccd: question.yccd ?? '',
    ...toContentFormValues(question),
  };
}

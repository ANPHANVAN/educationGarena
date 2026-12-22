import {
  ITEM_FORMATS,
  MCQ_CHOICE_LABELS,
  OWNERSHIP_LAYERS,
  type BankLookups,
  type QuestionDetail,
  type QuestionFormValues,
} from '@educational-arena/shared';

function emptyMcqChoices() {
  return MCQ_CHOICE_LABELS.map((label) => ({ label, content: '', isCorrect: false }));
}

export function createEmptyQuestionValues(lookups: BankLookups): QuestionFormValues {
  return {
    itemFormat: ITEM_FORMATS.MCQ_SINGLE,
    subjectId: lookups.subjects[0]?.id ?? '',
    primaryTopicId: '',
    secondaryTopicIds: [],
    gradeCodes: [],
    cognitiveLevel: '',
    ownershipLayer: OWNERSHIP_LAYERS.PERSONAL,
    competencyCode: '',
    stem: '',
    solution: '',
    yccd: '',
    choices: emptyMcqChoices(),
  };
}

/** Saved question → form fields (drops read-only fields such as status and author). */
export function toQuestionFormValues(question: QuestionDetail): QuestionFormValues {
  const metadata = {
    subjectId: question.subjectId,
    primaryTopicId: question.primaryTopicId,
    secondaryTopicIds: question.secondaryTopicIds,
    gradeCodes: question.gradeCodes,
    cognitiveLevel: question.cognitiveLevel,
    ownershipLayer: question.ownershipLayer as QuestionFormValues['ownershipLayer'],
    competencyCode: question.competencyCode ?? '',
    stem: question.stem,
    solution: question.solution ?? '',
    yccd: question.yccd ?? '',
  };
  switch (question.itemFormat) {
    case ITEM_FORMATS.MCQ_SINGLE:
      return { ...metadata, itemFormat: question.itemFormat, choices: question.choices };
  }
}

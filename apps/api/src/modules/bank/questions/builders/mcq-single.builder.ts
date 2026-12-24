import {
  ITEM_FORMATS,
  mcqContentSchema,
  type McqChoiceLabel,
  type McqContent,
} from '@educational-arena/shared';
import type { QuestionFormatBuilder } from '../question.factory.js';

/** MCQ: exactly one item holding four choices A–D, one of them correct. */
export const mcqSingleBuilder: QuestionFormatBuilder<McqContent> = {
  itemFormat: ITEM_FORMATS.MCQ_SINGLE,
  contentSchema: mcqContentSchema,

  toStored(content) {
    return {
      answerType: null,
      items: [
        {
          position: 1,
          stemIdea: null,
          correctTf: null,
          explanation: null,
          choices: content.choices.map((choice, index) => ({ ...choice, position: index + 1 })),
          acceptedAnswers: [],
        },
      ],
    };
  },

  fromStored({ items }) {
    const choices = items[0]?.choices ?? [];
    return {
      itemFormat: ITEM_FORMATS.MCQ_SINGLE,
      choices: [...choices]
        .sort((left, right) => left.position - right.position)
        .map((choice) => ({
          label: choice.label as McqChoiceLabel,
          content: choice.content,
          isCorrect: choice.isCorrect,
        })),
    };
  },
};

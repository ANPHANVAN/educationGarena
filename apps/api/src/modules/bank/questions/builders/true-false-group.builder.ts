import {
  ITEM_FORMATS,
  trueFalseContentSchema,
  type TrueFalseContent,
} from '@educational-arena/shared';
import type { QuestionFormatBuilder } from '../question.factory.js';

/** True/false group: four items (ideas a–d) sharing the question stem; no choices. */
export const trueFalseGroupBuilder: QuestionFormatBuilder<TrueFalseContent> = {
  itemFormat: ITEM_FORMATS.TRUE_FALSE_GROUP,
  contentSchema: trueFalseContentSchema,

  toStored(content) {
    return {
      answerType: null,
      items: content.ideas.map((idea, index) => ({
        position: index + 1,
        stemIdea: idea.stemIdea,
        correctTf: idea.correctTf,
        explanation: idea.explanation,
        choices: [],
        acceptedAnswers: [],
      })),
    };
  },

  fromStored({ items }) {
    return {
      itemFormat: ITEM_FORMATS.TRUE_FALSE_GROUP,
      ideas: [...items]
        .sort((left, right) => left.position - right.position)
        .map((item) => ({
          stemIdea: item.stemIdea ?? '',
          correctTf: item.correctTf ?? false,
          explanation: item.explanation,
        })),
    };
  },
};

import {
  ANSWER_TYPES,
  ITEM_FORMATS,
  normalizeShortAnswer,
  shortAnswerContentSchema,
  type ShortAnswerContent,
} from '@educational-arena/shared';
import type { QuestionItemDraft } from '../../ports/question.repository.js';
import type { QuestionFormatBuilder } from '../question.factory.js';

/**
 * Stores values and aliases normalized; answers that normalize alike merge,
 * and an alias equal to any accepted value is dropped.
 */
function toAcceptedAnswers(content: ShortAnswerContent): QuestionItemDraft['acceptedAnswers'] {
  const normalize = (raw: string) => normalizeShortAnswer(raw, content.answerType);
  const aliasesByValue = new Map<string, Set<string>>();
  for (const answer of content.acceptedAnswers) {
    const value = normalize(answer.value);
    const aliases = aliasesByValue.get(value) ?? new Set<string>();
    for (const alias of answer.aliases) aliases.add(normalize(alias));
    aliasesByValue.set(value, aliases);
  }
  return [...aliasesByValue].map(([valueNormalized, aliases]) => ({
    valueNormalized,
    aliases: [...aliases].filter((alias) => alias !== '' && !aliasesByValue.has(alias)),
  }));
}

/** Short answer: one item with accepted answers; strict match, no tolerance. */
export const shortAnswerBuilder: QuestionFormatBuilder<ShortAnswerContent> = {
  itemFormat: ITEM_FORMATS.SHORT_ANSWER,
  contentSchema: shortAnswerContentSchema,

  toStored(content) {
    return {
      answerType: content.answerType,
      items: [
        {
          position: 1,
          stemIdea: null,
          correctTf: null,
          explanation: null,
          choices: [],
          acceptedAnswers: toAcceptedAnswers(content),
        },
      ],
    };
  },

  fromStored({ answerType, items }) {
    return {
      itemFormat: ITEM_FORMATS.SHORT_ANSWER,
      answerType: answerType ?? ANSWER_TYPES.STRING,
      acceptedAnswers: (items[0]?.acceptedAnswers ?? []).map((answer) => ({
        value: answer.valueNormalized,
        aliases: [...answer.aliases],
      })),
    };
  },
};

import { ITEM_FORMATS, type QuestionContent } from '@educational-arena/shared';
import { McqChoicesView } from './mcq-choices-view';
import { ShortAnswerView } from './short-answer-view';
import { TrueFalseIdeasView } from './true-false-ideas-view';

/** Answer key block for each item format. */
export function QuestionAnswerView({ content }: { content: QuestionContent }) {
  switch (content.itemFormat) {
    case ITEM_FORMATS.MCQ_SINGLE:
      return <McqChoicesView choices={content.choices} />;
    case ITEM_FORMATS.TRUE_FALSE_GROUP:
      return <TrueFalseIdeasView ideas={content.ideas} />;
    case ITEM_FORMATS.SHORT_ANSWER:
      return <ShortAnswerView content={content} />;
  }
}

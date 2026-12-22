import { ITEM_FORMATS, type QuestionContent } from '@educational-arena/shared';
import { McqChoicesView } from './mcq-choices-view';

/** Answer key block for each item format. */
export function QuestionAnswerView({ content }: { content: QuestionContent }) {
  switch (content.itemFormat) {
    case ITEM_FORMATS.MCQ_SINGLE:
      return <McqChoicesView choices={content.choices} />;
  }
}

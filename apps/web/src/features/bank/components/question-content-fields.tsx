'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import { ITEM_FORMATS, type QuestionFormValues } from '@educational-arena/shared';
import { McqChoicesField } from './mcq-choices-field';
import { ShortAnswerField } from './short-answer-field';
import { TrueFalseIdeasField } from './true-false-ideas-field';

/** Answer inputs for the selected item format. */
export function QuestionContentFields() {
  const { control } = useFormContext<QuestionFormValues>();
  const itemFormat = useWatch({ control, name: 'itemFormat' });
  switch (itemFormat) {
    case ITEM_FORMATS.MCQ_SINGLE:
      return <McqChoicesField />;
    case ITEM_FORMATS.TRUE_FALSE_GROUP:
      return <TrueFalseIdeasField />;
    case ITEM_FORMATS.SHORT_ANSWER:
      return <ShortAnswerField />;
    default:
      return null;
  }
}

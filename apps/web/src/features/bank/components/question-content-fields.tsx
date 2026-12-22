'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import { ITEM_FORMATS, type QuestionFormValues } from '@educational-arena/shared';
import { McqChoicesField } from './mcq-choices-field';

/** Answer inputs for the selected item format. */
export function QuestionContentFields() {
  const { control } = useFormContext<QuestionFormValues>();
  const itemFormat = useWatch({ control, name: 'itemFormat' });
  switch (itemFormat) {
    case ITEM_FORMATS.MCQ_SINGLE:
      return <McqChoicesField />;
    default:
      return null;
  }
}

'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import { CircleCheck } from 'lucide-react';
import { MCQ_CHOICE_LABELS, type QuestionFormValues } from '@educational-arena/shared';
import { MathTextareaField } from './math-textarea-field';
import { useFieldError } from './use-field-error';

type ChoiceValue = { isCorrect?: boolean };

export function McqChoicesField() {
  const { control, setValue, trigger, formState } = useFormContext<QuestionFormValues>();
  const choices = useWatch({ control, name: 'choices' }) as ChoiceValue[] | undefined;
  const error = useFieldError('choices');

  function markCorrect(correctIndex: number) {
    MCQ_CHOICE_LABELS.forEach((_, index) => {
      setValue(`choices.${index}.isCorrect`, index === correctIndex, { shouldDirty: true });
    });
    if (formState.isSubmitted) void trigger('choices');
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-sm font-medium text-ink-muted">
        Phương án A, B, C, D (chọn đúng một đáp án đúng)
      </legend>
      {MCQ_CHOICE_LABELS.map((label, index) => {
        const isCorrect = choices?.[index]?.isCorrect ?? false;
        return (
          <div
            key={label}
            className={`flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-start sm:gap-4 ${
              isCorrect ? 'border-correct bg-correct-subtle' : 'border-line'
            }`}
          >
            <label className="flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium text-ink sm:w-36">
              <input
                type="radio"
                name="mcq-correct-choice"
                checked={isCorrect}
                onChange={() => markCorrect(index)}
                className="size-5 accent-primary"
              />
              Đáp án {label}
              {isCorrect ? <CircleCheck aria-label="đúng" className="size-4 text-correct" /> : null}
            </label>
            <div className="flex-1">
              <MathTextareaField name={`choices.${index}.content`} label={`Nội dung phương án ${label}`} rows={2} />
            </div>
          </div>
        );
      })}
      {error ? (
        <p role="alert" className="text-xs text-pen">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

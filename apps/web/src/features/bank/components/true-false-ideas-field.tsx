'use client';

import { useFormContext, useWatch } from 'react-hook-form';
import { TRUE_FALSE_IDEA_LABELS, type QuestionFormValues } from '@educational-arena/shared';
import { MathTextareaField } from './math-textarea-field';
import { useFieldError } from './use-field-error';

type IdeaValue = { correctTf?: boolean | null };

const ANSWER_OPTIONS = [
  { value: true, label: 'Đúng' },
  { value: false, label: 'Sai' },
] as const;

function TrueFalseAnswerField({ index, label }: { index: number; label: string }) {
  const { control, setValue, trigger, formState } = useFormContext<QuestionFormValues>();
  const ideas = useWatch({ control, name: 'ideas' }) as IdeaValue[] | undefined;
  const answer = ideas?.[index]?.correctTf;
  const error = useFieldError(`ideas.${index}.correctTf`);

  function chooseAnswer(value: boolean) {
    setValue(`ideas.${index}.correctTf`, value, { shouldDirty: true });
    if (formState.isSubmitted) void trigger(`ideas.${index}.correctTf`);
  }

  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="text-sm font-medium text-ink-muted">Đáp án ý {label}</legend>
      <div className="flex gap-4">
        {ANSWER_OPTIONS.map((option) => (
          <label key={option.label} className="flex min-h-11 items-center gap-2 text-sm text-ink">
            <input
              type="radio"
              name={`tf-answer-${index}`}
              checked={answer === option.value}
              onChange={() => chooseAnswer(option.value)}
              className="size-5 accent-primary"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error ? <p className="text-xs text-pen">{error}</p> : null}
    </fieldset>
  );
}

export function TrueFalseIdeasField() {
  const error = useFieldError('ideas');

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-sm font-medium text-ink-muted">
        Bốn ý a, b, c, d (mỗi ý chọn Đúng hoặc Sai)
      </legend>
      {TRUE_FALSE_IDEA_LABELS.map((label, index) => (
        <div key={label} className="flex flex-col gap-3 rounded-md border border-line p-3">
          <MathTextareaField name={`ideas.${index}.stemIdea`} label={`Nội dung ý ${label}`} rows={2} />
          <TrueFalseAnswerField index={index} label={label} />
          <MathTextareaField
            name={`ideas.${index}.explanation`}
            label={`Giải thích ý ${label} (không bắt buộc)`}
            rows={2}
          />
        </div>
      ))}
      {error ? (
        <p role="alert" className="text-xs text-pen">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

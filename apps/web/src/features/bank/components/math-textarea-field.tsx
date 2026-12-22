'use client';

import type { ReactNode } from 'react';
import { useFormContext, useWatch, type Path } from 'react-hook-form';
import type { QuestionFormValues } from '@educational-arena/shared';
import { MathText } from '@/components/math-text';
import { TextareaField } from '@/components/ui/textarea-field';
import { useFieldError } from './use-field-error';

type MathTextareaFieldProps = {
  name: Path<QuestionFormValues>;
  label: string;
  hint?: ReactNode;
  rows?: number;
};

/** Textarea with a live KaTeX preview underneath. */
export function MathTextareaField({ name, label, hint, rows }: MathTextareaFieldProps) {
  const { register, control } = useFormContext<QuestionFormValues>();
  const text: unknown = useWatch({ control, name });
  const error = useFieldError(name);
  const hasPreview = typeof text === 'string' && text.trim().length > 0;

  return (
    <div className="flex flex-col gap-2">
      <TextareaField label={label} rows={rows} hint={hint} error={error} {...register(name)} />
      {hasPreview ? (
        <div className="rounded-md border border-dashed border-line-strong bg-sunken px-3 py-2">
          <p className="text-xs font-medium text-ink-subtle">Xem trước</p>
          <div className="text-ink">
            <MathText text={text} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

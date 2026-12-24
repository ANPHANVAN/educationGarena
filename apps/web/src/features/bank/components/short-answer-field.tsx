'use client';

import { useState } from 'react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import {
  ANSWER_TYPES,
  SHORT_ANSWER_MAX_ACCEPTED,
  matchesShortAnswer,
  normalizeShortAnswer,
  type AnswerType,
  type QuestionFormValues,
} from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { SelectField } from '@/components/ui/select-field';
import { TextField } from '@/components/ui/text-field';
import { ANSWER_TYPE_LABELS } from '../labels';
import { useFieldError } from './use-field-error';

type AcceptedAnswerValue = { value?: string; aliases?: string[] };

const ALIAS_SEPARATOR = ';';

/** Aliases are edited as one line split on ";" and kept as a string array in the form. */
function AliasesInput({ index, label }: { index: number; label: string }) {
  const { getValues, setValue } = useFormContext<QuestionFormValues>();
  const [text, setText] = useState(() => {
    const aliases = getValues(`acceptedAnswers.${index}.aliases`) as string[] | undefined;
    return (aliases ?? []).join(`${ALIAS_SEPARATOR} `);
  });
  const error = useFieldError(`acceptedAnswers.${index}.aliases`);

  function updateAliases(nextText: string) {
    setText(nextText);
    const aliases = nextText
      .split(ALIAS_SEPARATOR)
      .map((alias) => alias.trim())
      .filter(Boolean);
    setValue(`acceptedAnswers.${index}.aliases`, aliases, { shouldDirty: true });
  }

  return (
    <TextField
      label={label}
      hint={`Không bắt buộc. Cách nhau bằng dấu "${ALIAS_SEPARATOR}", ví dụ: 1/2${ALIAS_SEPARATOR} 0,5`}
      error={error}
      value={text}
      onChange={(event) => updateAliases(event.target.value)}
    />
  );
}

function AnswerTester() {
  const { control } = useFormContext<QuestionFormValues>();
  const [attempt, setAttempt] = useState('');
  const answerType = (useWatch({ control, name: 'answerType' }) ?? ANSWER_TYPES.NUMBER) as AnswerType;
  const answers = (useWatch({ control, name: 'acceptedAnswers' }) ?? []) as AcceptedAnswerValue[];
  const normalize = (raw: string) => normalizeShortAnswer(raw, answerType);
  const stored = answers.map((answer) => ({
    valueNormalized: normalize(answer.value ?? ''),
    aliases: (answer.aliases ?? []).map(normalize),
  }));
  const hasAttempt = attempt.trim().length > 0;
  const isMatch = matchesShortAnswer(attempt, stored, answerType);

  return (
    <div className="flex flex-col gap-2 rounded-md border border-dashed border-line-strong bg-sunken p-3">
      <TextField
        label="Thử đáp án như học sinh nhập"
        value={attempt}
        onChange={(event) => setAttempt(event.target.value)}
      />
      {hasAttempt ? (
        <p role="status" className={`text-sm font-medium ${isMatch ? 'text-correct' : 'text-pen'}`}>
          {isMatch ? 'Khớp đáp án' : 'Không khớp'}
          <span className="font-normal text-ink-muted"> · sau chuẩn hóa: {normalize(attempt) || '(trống)'}</span>
        </p>
      ) : null}
    </div>
  );
}

export function ShortAnswerField() {
  const { control, register } = useFormContext<QuestionFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'acceptedAnswers' });
  const answerTypeError = useFieldError('answerType');
  const answersError = useFieldError('acceptedAnswers');

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-1 text-sm font-medium text-ink-muted">Đáp án trả lời ngắn</legend>
      <p className="max-w-prose text-sm text-ink-muted">
        Chấm khớp tuyệt đối, không có sai số. Ghi rõ trong đề cách làm tròn và đơn vị, ví dụ
        &quot;làm tròn đến hàng phần mười&quot;.
      </p>
      <SelectField label="Kiểu đáp án" error={answerTypeError} {...register('answerType')}>
        {Object.values(ANSWER_TYPES).map((answerType) => (
          <option key={answerType} value={answerType}>
            {ANSWER_TYPE_LABELS[answerType]}
          </option>
        ))}
      </SelectField>

      {fields.map((field, index) => (
        <AcceptedAnswerRow
          key={field.id}
          index={index}
          canRemove={fields.length > 1}
          onRemove={() => remove(index)}
        />
      ))}
      {answersError ? (
        <p role="alert" className="text-xs text-pen">
          {answersError}
        </p>
      ) : null}
      {fields.length < SHORT_ANSWER_MAX_ACCEPTED ? (
        <div>
          <Button variant="secondary" onClick={() => append({ value: '', aliases: [] })}>
            <Plus aria-hidden className="size-4" />
            Thêm đáp án đúng
          </Button>
        </div>
      ) : null}
      <AnswerTester />
    </fieldset>
  );
}

type AcceptedAnswerRowProps = { index: number; canRemove: boolean; onRemove: () => void };

function AcceptedAnswerRow({ index, canRemove, onRemove }: AcceptedAnswerRowProps) {
  const { register } = useFormContext<QuestionFormValues>();
  const valueError = useFieldError(`acceptedAnswers.${index}.value`);
  const order = index + 1;

  return (
    <div className="flex flex-col gap-3 rounded-md border border-line p-3">
      <TextField
        label={`Đáp án đúng ${order}`}
        error={valueError}
        {...register(`acceptedAnswers.${index}.value`)}
      />
      <AliasesInput index={index} label={`Cách viết khác của đáp án ${order}`} />
      {canRemove ? (
        <div>
          <Button variant="danger" onClick={onRemove}>
            <Trash2 aria-hidden className="size-4" />
            Bỏ đáp án {order}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

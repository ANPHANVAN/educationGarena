'use client';

import type { ChangeEvent } from 'react';
import { useFormContext, useWatch, type Path } from 'react-hook-form';
import {
  ITEM_FORMATS,
  type BankLookups,
  type ItemFormat,
  type OwnershipLayer,
  type QuestionFormValues,
} from '@educational-arena/shared';
import { SelectField } from '@/components/ui/select-field';
import { findLookupName } from '../labels';
import { createEmptyContent } from '../question-form-values';
import { listTopicOptions } from '../topics';
import { useFieldError } from './use-field-error';

type QuestionClassificationFieldsProps = {
  lookups: BankLookups;
  /** Set when editing: format is locked, ownership keeps its saved layer. */
  saved?: { ownershipLayer: OwnershipLayer; canLeaveSystem: boolean };
};

const SUPPORTED_FORMATS = new Set<string>(Object.values(ITEM_FORMATS));

function ReadOnlyValue({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium text-ink-muted">{label}</span>
      <span className="flex min-h-11 items-center rounded-md border border-line bg-sunken px-3 text-base text-ink">
        {value}
      </span>
      <span className="text-xs text-ink-subtle">{hint}</span>
    </div>
  );
}

function CheckboxGroup({
  legend,
  name,
  options,
}: {
  legend: string;
  name: 'gradeCodes' | 'secondaryTopicIds';
  options: { value: string; label: string }[];
}) {
  const { register } = useFormContext<QuestionFormValues>();
  const error = useFieldError(name);
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-sm font-medium text-ink-muted">{legend}</legend>
      <div className="flex flex-wrap gap-x-4">
        {options.map((option) => (
          <label key={option.value} className="flex min-h-11 items-center gap-2 text-sm text-ink">
            <input type="checkbox" value={option.value} className="size-5 accent-primary" {...register(name)} />
            {option.label}
          </label>
        ))}
      </div>
      {error ? <p className="text-xs text-pen">{error}</p> : null}
    </fieldset>
  );
}

export function QuestionClassificationFields({ lookups, saved }: QuestionClassificationFieldsProps) {
  const { register, control, setValue, getValues } = useFormContext<QuestionFormValues>();

  /** Switching format keeps what was typed for the other format, so switching back loses nothing. */
  function fillMissingContent(itemFormat: ItemFormat) {
    for (const [key, value] of Object.entries(createEmptyContent(itemFormat))) {
      const path = key as Path<QuestionFormValues>;
      if (key !== 'itemFormat' && getValues(path) === undefined) setValue(path, value as never);
    }
  }
  const subjectId = useWatch({ control, name: 'subjectId' });
  const primaryTopicId = useWatch({ control, name: 'primaryTopicId' });
  const itemFormat = useWatch({ control, name: 'itemFormat' });
  const secondaryTopicIds = useWatch({ control, name: 'secondaryTopicIds' }) as unknown;
  const secondaryCount = Array.isArray(secondaryTopicIds) ? secondaryTopicIds.length : 0;
  const topicOptions = listTopicOptions(lookups.subjects.find((subject) => subject.id === subjectId));
  const formatOptions = lookups.itemFormats.filter((format) => SUPPORTED_FORMATS.has(format.code));
  const ownershipCodes = new Set<string>(lookups.selectableOwnershipLayers.map((layer) => layer.code));
  if (saved) ownershipCodes.add(saved.ownershipLayer);
  const ownershipOptions = lookups.ownershipLayers.filter((layer) => ownershipCodes.has(layer.code));
  const isSystemLocked = saved?.ownershipLayer === 'system' && !saved.canLeaveSystem;

  const subjectError = useFieldError('subjectId');
  const primaryTopicError = useFieldError('primaryTopicId');
  const levelError = useFieldError('cognitiveLevel');
  const formatError = useFieldError('itemFormat');
  const ownershipError = useFieldError('ownershipLayer');
  const competencyError = useFieldError('competencyCode');

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SelectField
        label="Môn"
        error={subjectError}
        {...register('subjectId', {
          onChange: () => {
            setValue('primaryTopicId', '');
            setValue('secondaryTopicIds', []);
          },
        })}
      >
        {lookups.subjects.map((subject) => (
          <option key={subject.id} value={subject.id}>
            {subject.name}
          </option>
        ))}
      </SelectField>

      <SelectField label="Chủ đề chính" error={primaryTopicError} {...register('primaryTopicId')}>
        <option value="">Chọn chủ đề</option>
        {topicOptions.map((topic) => (
          <option key={topic.id} value={topic.id}>
            {topic.label}
          </option>
        ))}
      </SelectField>

      <SelectField label="Mức nhận thức" error={levelError} {...register('cognitiveLevel')}>
        <option value="">Chọn mức</option>
        {lookups.cognitiveLevels.map((level) => (
          <option key={level.code} value={level.code}>
            {level.name}
          </option>
        ))}
      </SelectField>

      {saved ? (
        <ReadOnlyValue
          label="Dạng thức"
          value={findLookupName(lookups.itemFormats, itemFormat)}
          hint="Không đổi được dạng thức sau khi lưu."
        />
      ) : (
        <SelectField
          label="Dạng thức"
          error={formatError}
          {...register('itemFormat', {
            onChange: (event: ChangeEvent<HTMLSelectElement>) =>
              fillMissingContent(event.target.value as ItemFormat),
          })}
        >
          {formatOptions.map((format) => (
            <option key={format.code} value={format.code}>
              {format.name}
            </option>
          ))}
        </SelectField>
      )}

      {isSystemLocked ? (
        <ReadOnlyValue
          label="Lớp sở hữu"
          value={findLookupName(lookups.ownershipLayers, 'system')}
          hint="Câu của kho hệ thống giữ nguyên lớp sở hữu."
        />
      ) : (
        <SelectField label="Lớp sở hữu" error={ownershipError} {...register('ownershipLayer')}>
          {ownershipOptions.map((layer) => (
            <option key={layer.code} value={layer.code}>
              {layer.name}
            </option>
          ))}
        </SelectField>
      )}

      <SelectField label="Năng lực (không bắt buộc)" error={competencyError} {...register('competencyCode')}>
        <option value="">Không gắn năng lực</option>
        {lookups.competencies.map((competency) => (
          <option key={competency.code} value={competency.code}>
            {competency.name}
          </option>
        ))}
      </SelectField>

      <div className="sm:col-span-2">
        <CheckboxGroup
          legend="Lớp"
          name="gradeCodes"
          options={lookups.gradeLevels.map((grade) => ({ value: grade.code, label: grade.name }))}
        />
      </div>

      {topicOptions.length > 1 ? (
        <details className="rounded-md border border-line px-3 sm:col-span-2" open={secondaryCount > 0}>
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-ink-muted">
            Chủ đề phụ (không bắt buộc){secondaryCount > 0 ? `: đã chọn ${secondaryCount}` : ''}
          </summary>
          <div className="pb-3">
            <CheckboxGroup
              legend="Chọn tối đa 5 chủ đề phụ"
              name="secondaryTopicIds"
              options={topicOptions
                .filter((topic) => topic.id !== primaryTopicId)
                .map((topic) => ({ value: topic.id, label: topic.label }))}
            />
          </div>
        </details>
      ) : null}
    </div>
  );
}

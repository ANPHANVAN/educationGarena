'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, RotateCw } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import type { QuestionFormValues, StimulusBrief, StimulusSummary } from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { SelectField } from '@/components/ui/select-field';
import { getStimulus, listStimuli } from '../api';
import { useFieldError } from '../components/use-field-error';
import { StimulusView } from './stimulus-view';

const OPTION_PREVIEW_LENGTH = 80;

function toOptionLabel(content: string): string {
  const flat = content.replace(/\s+/g, ' ').trim();
  return flat.length > OPTION_PREVIEW_LENGTH ? `${flat.slice(0, OPTION_PREVIEW_LENGTH)}…` : flat;
}

type StimulusPickerProps = {
  /** The stimulus the saved question already uses (may be outside the reader's list). */
  initialStimulus: StimulusBrief | null;
};

/** Attach an existing stimulus of the question's subject; new ones are written on their own page. */
export function StimulusPicker({ initialStimulus }: StimulusPickerProps) {
  const { register, control } = useFormContext<QuestionFormValues>();
  const subjectId = useWatch({ control, name: 'subjectId' });
  const stimulusId = useWatch({ control, name: 'stimulusId' });
  const error = useFieldError('stimulusId');
  const [loaded, setLoaded] = useState<{ subjectId: string; items: StimulusSummary[] } | null>(null);
  const [hasLoadFailed, setHasLoadFailed] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const [briefs, setBriefs] = useState(
    () => new Map(initialStimulus ? [[initialStimulus.id, initialStimulus]] : []),
  );

  useEffect(() => {
    if (!subjectId) return;
    let isCurrent = true;
    listStimuli(subjectId)
      .then((page) => {
        if (!isCurrent) return;
        setLoaded({ subjectId, items: page.items });
        setHasLoadFailed(false);
      })
      .catch(() => {
        if (isCurrent) setHasLoadFailed(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [subjectId, reloadCount]);

  const options = loaded?.subjectId === subjectId ? loaded.items : [];

  useEffect(() => {
    if (!stimulusId || briefs.has(stimulusId)) return;
    let isCurrent = true;
    getStimulus(stimulusId)
      .then((stimulus) => {
        if (isCurrent) setBriefs((current) => new Map(current).set(stimulus.id, stimulus));
      })
      .catch(() => undefined);
    return () => {
      isCurrent = false;
    };
  }, [stimulusId, briefs]);

  const isInitialListed = options.some((option) => option.id === initialStimulus?.id);
  const selected = stimulusId ? briefs.get(stimulusId) : undefined;

  return (
    <div className="flex flex-col gap-3">
      <SelectField
        label="Ngữ liệu chung (không bắt buộc)"
        hint={
          hasLoadFailed
            ? 'Không tải được danh sách ngữ liệu. Bấm "Tải lại danh sách".'
            : 'Dùng khi nhiều câu cùng đọc một đoạn đề, bảng số liệu hoặc hình.'
        }
        error={error}
        {...register('stimulusId')}
      >
        <option value="">Không gắn ngữ liệu</option>
        {initialStimulus && !isInitialListed ? (
          <option value={initialStimulus.id}>{toOptionLabel(initialStimulus.content)}</option>
        ) : null}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {toOptionLabel(option.content)} ({option.questionCount} câu)
          </option>
        ))}
      </SelectField>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/app/bank/stimuli/new"
          target="_blank"
          className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-primary underline-offset-2 hover:underline"
        >
          <ExternalLink aria-hidden className="size-4" />
          Tạo ngữ liệu mới (tab mới)
        </Link>
        <Button variant="secondary" onClick={() => setReloadCount((count) => count + 1)}>
          <RotateCw aria-hidden className="size-4" />
          Tải lại danh sách
        </Button>
      </div>
      {selected ? <StimulusView stimulus={selected} /> : null}
    </div>
  );
}

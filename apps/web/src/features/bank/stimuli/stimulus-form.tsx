'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  BUNDLE_POLICIES,
  STIMULUS_IMAGES_MAX,
  stimulusInputSchema,
  type BankLookups,
  type StimulusDetail,
  type StimulusFormValues,
  type StimulusInput,
} from '@educational-arena/shared';
import { Button, buttonClassName } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { SelectField } from '@/components/ui/select-field';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { createStimulus, updateStimulus } from '../api';
import { ImageUploadField } from '../components/image-upload-field';
import { MathTextareaField } from '../components/math-textarea-field';
import { BUNDLE_POLICY_LABELS } from '../labels';

type StimulusFormProps = { lookups: BankLookups; stimulus?: StimulusDetail };

export function StimulusForm({ lookups, stimulus }: StimulusFormProps) {
  const router = useRouter();
  const [hasFailed, setHasFailed] = useState(false);
  const form = useForm<StimulusFormValues, unknown, StimulusInput>({
    resolver: zodResolver(stimulusInputSchema),
    defaultValues: stimulus
      ? {
          subjectId: stimulus.subjectId,
          content: stimulus.content,
          bundlePolicy: stimulus.bundlePolicy,
          imageIds: stimulus.imageIds,
        }
      : {
          subjectId: lookups.subjects[0]?.id ?? '',
          content: '',
          bundlePolicy: BUNDLE_POLICIES.ATOMIC,
          imageIds: [],
        },
  });
  const { errors, isSubmitting } = form.formState;
  const isSubjectLocked = (stimulus?.questionCount ?? 0) > 0;

  async function saveStimulus(values: StimulusInput) {
    setHasFailed(false);
    try {
      const saved = stimulus
        ? await updateStimulus(stimulus.id, values)
        : await createStimulus(values);
      router.push(`/app/bank/stimuli/${saved.id}`);
      router.refresh();
    } catch (error) {
      if (!applyApiFieldErrors(error, form.setError)) setHasFailed(true);
    }
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(saveStimulus)} noValidate className="flex flex-col gap-6">
        <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:p-6">
          {isSubjectLocked ? (
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium text-ink-muted">Môn</span>
              <span className="text-ink">
                {lookups.subjects.find((subject) => subject.id === stimulus?.subjectId)?.name}
              </span>
              <span className="text-xs text-ink-subtle">
                Ngữ liệu đang có câu gắn nên giữ nguyên môn.
              </span>
            </div>
          ) : (
            <SelectField
              label="Môn"
              error={errors.subjectId?.message}
              {...form.register('subjectId')}
            >
              {lookups.subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </SelectField>
          )}
          <MathTextareaField
            name="content"
            label="Nội dung ngữ liệu"
            rows={6}
            hint="Đoạn đề, bảng số liệu hoặc tình huống chung. Viết công thức trong $...$."
          />
          <ImageUploadField
            name="imageIds"
            label="Ảnh cho ngữ liệu (không bắt buộc)"
            max={STIMULUS_IMAGES_MAX}
            initialImages={stimulus?.images ?? []}
            describes="ngữ liệu"
          />
          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-medium text-ink-muted">Khi sinh đề</legend>
            {Object.entries(BUNDLE_POLICY_LABELS).map(([policy, label]) => (
              <label key={policy} className="flex min-h-11 items-start gap-3 py-2">
                <input
                  type="radio"
                  value={policy}
                  className="mt-1 size-4 accent-primary"
                  {...form.register('bundlePolicy')}
                />
                <span className="flex flex-col">
                  <span className="text-ink">{label.name}</span>
                  <span className="text-xs text-ink-subtle">{label.hint}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </section>

        {hasFailed ? (
          <FormAlert tone="error">Chưa lưu được ngữ liệu. Kiểm tra mạng rồi thử lại.</FormAlert>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Đang lưu…' : stimulus ? 'Lưu thay đổi' : 'Lưu ngữ liệu'}
          </Button>
          <Link
            href={stimulus ? `/app/bank/stimuli/${stimulus.id}` : '/app/bank/stimuli'}
            className={buttonClassName('secondary')}
          >
            Hủy
          </Link>
        </div>
      </form>
    </FormProvider>
  );
}

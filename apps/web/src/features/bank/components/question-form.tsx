'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  QUESTION_ACTIONS,
  QUESTION_STEM_IMAGES_MAX,
  questionInputSchema,
  type BankLookups,
  type QuestionDetail,
  type QuestionFormValues,
  type QuestionInput,
} from '@educational-arena/shared';
import { Button, buttonClassName } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { TextareaField } from '@/components/ui/textarea-field';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { createQuestion, updateQuestion } from '../api';
import { createEmptyQuestionValues, toQuestionFormValues } from '../question-form-values';
import { StimulusPicker } from '../stimuli/stimulus-picker';
import { ImageUploadField } from './image-upload-field';
import { MathTextareaField } from './math-textarea-field';
import { QuestionClassificationFields } from './question-classification-fields';
import { QuestionContentFields } from './question-content-fields';
import { StemDuplicateWarning } from './stem-duplicate-warning';

type QuestionFormProps = { lookups: BankLookups; question?: QuestionDetail };

const MATH_HINT = 'Viết công thức trong $...$ (cùng dòng) hoặc $$...$$ (dòng riêng).';

export function QuestionForm({ lookups, question }: QuestionFormProps) {
  const router = useRouter();
  const [hasFailed, setHasFailed] = useState(false);
  const form = useForm<QuestionFormValues, unknown, QuestionInput>({
    resolver: zodResolver(questionInputSchema),
    defaultValues: question ? toQuestionFormValues(question) : createEmptyQuestionValues(lookups),
  });
  const yccdError = form.formState.errors.yccd?.message;

  async function saveQuestion(values: QuestionInput) {
    setHasFailed(false);
    try {
      const saved = question ? await updateQuestion(question.id, values) : await createQuestion(values);
      router.push(`/app/bank/${saved.id}`);
      router.refresh();
    } catch (error) {
      if (!applyApiFieldErrors(error, form.setError)) setHasFailed(true);
    }
  }

  const cancelHref = question ? `/app/bank/${question.id}` : '/app/bank';
  const isSubmitting = form.formState.isSubmitting;

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(saveQuestion)} noValidate className="flex flex-col gap-8">
        <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:p-6">
          <h2 className="text-xl">Phân loại</h2>
          <QuestionClassificationFields
            lookups={lookups}
            saved={
              question
                ? {
                    ownershipLayer: question.ownershipLayer,
                    canLeaveSystem: question.allowedActions.includes(QUESTION_ACTIONS.SUBMIT_REVIEW),
                  }
                : undefined
            }
          />
        </section>

        <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:p-6">
          <h2 className="text-xl">Nội dung</h2>
          <StimulusPicker initialStimulus={question?.stimulus ?? null} />
          <MathTextareaField name="stem" label="Đề bài" rows={4} hint={MATH_HINT} />
          <StemDuplicateWarning questionId={question?.id} />
          <ImageUploadField
            name="stemImageIds"
            label="Ảnh cho đề bài (không bắt buộc)"
            max={QUESTION_STEM_IMAGES_MAX}
            initialImages={question?.stemImages ?? []}
            describes="đề bài"
          />
          <QuestionContentFields />
          <MathTextareaField name="solution" label="Lời giải (không bắt buộc)" rows={3} />
          <TextareaField
            label="Yêu cầu cần đạt (không bắt buộc)"
            rows={2}
            error={yccdError}
            {...form.register('yccd')}
          />
        </section>

        {hasFailed ? <FormAlert tone="error">Chưa lưu được câu hỏi. Kiểm tra mạng rồi thử lại.</FormAlert> : null}

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Đang lưu…' : question ? 'Lưu thay đổi' : 'Lưu câu hỏi'}
          </Button>
          <Link href={cancelHref} className={buttonClassName('secondary')}>
            Hủy
          </Link>
        </div>
      </form>
    </FormProvider>
  );
}

import type { ReactNode } from 'react';
import type { StimulusBrief } from '@educational-arena/shared';
import { MathText } from '@/components/math-text';
import { QuestionImages } from '../components/question-images';
import { QuestionTag } from '../components/question-tag';
import { BUNDLE_POLICY_LABELS } from '../labels';

type StimulusViewProps = {
  stimulus: Pick<StimulusBrief, 'content' | 'bundlePolicy' | 'images'>;
  /** Extra links under the passage (e.g. "Xem các câu cùng ngữ liệu"). */
  footer?: ReactNode;
};

/** Shared passage, shown above the stem of every question that uses it. */
export function StimulusView({ stimulus, footer }: StimulusViewProps) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-line bg-sunken p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg">Ngữ liệu chung</h2>
        <QuestionTag>{BUNDLE_POLICY_LABELS[stimulus.bundlePolicy].name}</QuestionTag>
      </div>
      <p className="text-ink">
        <MathText text={stimulus.content} />
      </p>
      <QuestionImages images={stimulus.images} describes="ngữ liệu" />
      {footer}
    </section>
  );
}

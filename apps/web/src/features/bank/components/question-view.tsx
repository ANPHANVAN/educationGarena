import Link from 'next/link';
import type { BankLookups, QuestionDetail } from '@educational-arena/shared';
import { MathText } from '@/components/math-text';
import { findLookupName } from '../labels';
import { StimulusView } from '../stimuli/stimulus-view';
import { findTopicLabel } from '../topics';
import { QuestionAnswerView } from './question-answer-view';
import { QuestionImages } from './question-images';
import { QuestionStatusTag } from './question-status-tag';
import { QuestionTag } from './question-tag';

type QuestionViewProps = { question: QuestionDetail; lookups: BankLookups };

const dateFormatter = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

export function QuestionView({ question, lookups }: QuestionViewProps) {
  const subject = lookups.subjects.find((candidate) => candidate.id === question.subjectId);
  const metadata: { label: string; value: string }[] = [
    { label: 'Môn', value: subject?.name ?? '' },
    { label: 'Chủ đề chính', value: findTopicLabel(lookups.subjects, question.primaryTopicId) },
    {
      label: 'Chủ đề phụ',
      value: question.secondaryTopicIds
        .map((topicId) => findTopicLabel(lookups.subjects, topicId))
        .join(', '),
    },
    {
      label: 'Lớp',
      value: question.gradeCodes.map((code) => findLookupName(lookups.gradeLevels, code)).join(', '),
    },
    { label: 'Năng lực', value: findLookupName(lookups.competencies, question.competencyCode) },
    { label: 'Yêu cầu cần đạt', value: question.yccd ?? '' },
    { label: 'Tác giả', value: question.authorName },
    { label: 'Cập nhật', value: dateFormatter.format(new Date(question.updatedAt)) },
  ].filter((entry) => entry.value);

  return (
    <article className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <QuestionTag>{findLookupName(lookups.itemFormats, question.itemFormat)}</QuestionTag>
        <QuestionTag>{findLookupName(lookups.cognitiveLevels, question.cognitiveLevel)}</QuestionTag>
        <QuestionStatusTag status={question.status} />
        <QuestionTag>{findLookupName(lookups.ownershipLayers, question.ownershipLayer)}</QuestionTag>
      </div>

      {question.stimulus ? (
        <StimulusView
          stimulus={question.stimulus}
          footer={
            <Link
              href={`/app/bank?stimulusId=${question.stimulus.id}`}
              className="inline-flex min-h-11 items-center self-start text-sm font-medium text-primary underline-offset-2 hover:underline"
            >
              Xem các câu cùng ngữ liệu
            </Link>
          }
        />
      ) : null}

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:p-6">
        <p className="text-lg text-ink">
          <MathText text={question.stem} />
        </p>
        <QuestionImages images={question.stemImages} />
        <QuestionAnswerView content={question} />
      </section>

      {question.solution ? (
        <section className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4 sm:p-6">
          <h2 className="text-xl">Lời giải</h2>
          <p className="text-ink">
            <MathText text={question.solution} />
          </p>
        </section>
      ) : null}

      <dl className="grid gap-x-6 gap-y-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2 sm:p-6">
        {metadata.map((entry) => (
          <div key={entry.label} className="flex flex-col">
            <dt className="text-xs font-medium text-ink-subtle">{entry.label}</dt>
            <dd className="text-sm text-ink">{entry.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

import Link from 'next/link';
import type { BankLookups, QuestionSummary } from '@educational-arena/shared';
import { MathText } from '@/components/math-text';
import { findLookupName } from '../labels';
import { QuestionStatusTag } from './question-status-tag';
import { QuestionTag } from './question-tag';

type QuestionListProps = { questions: QuestionSummary[]; lookups: BankLookups };

export function QuestionList({ questions, lookups }: QuestionListProps) {
  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
      {questions.map((question) => (
        <li key={question.id}>
          <Link
            href={`/app/bank/${question.id}`}
            className="flex min-h-11 flex-col gap-2 px-4 py-3 hover:bg-sunken"
          >
            <span className="line-clamp-3 text-ink">
              <MathText text={question.stem} />
            </span>
            <span className="flex flex-wrap items-center gap-2">
              <QuestionTag>{findLookupName(lookups.itemFormats, question.itemFormat)}</QuestionTag>
              <QuestionTag>{findLookupName(lookups.cognitiveLevels, question.cognitiveLevel)}</QuestionTag>
              <QuestionTag>{question.primaryTopic.name}</QuestionTag>
              {question.stimulusId ? <QuestionTag>Có ngữ liệu chung</QuestionTag> : null}
              <QuestionStatusTag status={question.status} />
              <QuestionTag>{findLookupName(lookups.ownershipLayers, question.ownershipLayer)}</QuestionTag>
              <span className="text-xs text-ink-subtle">
                {question.isMine ? 'Của bạn' : question.authorName}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

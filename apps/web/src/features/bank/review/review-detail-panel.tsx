import Link from 'next/link';
import { PERMISSIONS, QUESTION_STATUSES } from '@educational-arena/shared';
import { BackLink } from '@/components/back-link';
import { MathText } from '@/components/math-text';
import { NoAccessNotice } from '@/components/no-access-notice';
import { requireCurrentUser } from '@/features/auth/session';
import { QUESTION_STATUS_LABELS } from '../labels';
import { findDuplicateQuestions, getBankLookups } from '../server-api';
import { findQuestionOrNotFound } from '../components/question-detail-panel';
import { QuestionView } from '../components/question-view';
import { ReviewDecisionForm } from './review-decision-form';

export async function ReviewDetailPanel({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireCurrentUser();
  const backLink = <BackLink href="/app/bank/review">Về hàng đợi duyệt</BackLink>;
  if (!user.permissions.includes(PERMISSIONS.BANK_REVIEW)) {
    return (
      <section className="flex flex-col gap-4">
        {backLink}
        <NoAccessNotice />
      </section>
    );
  }

  const { id } = await params;
  const [question, lookups] = await Promise.all([findQuestionOrNotFound(id), getBankLookups()]);
  const isWaiting = question.status === QUESTION_STATUSES.IN_REVIEW;
  const duplicates = isWaiting
    ? await findDuplicateQuestions(question.stem, question.id).then(
        (found) => found.items,
        () => [],
      )
    : [];

  return (
    <section className="flex flex-col gap-6">
      {backLink}
      <h1 className="text-3xl">Duyệt câu hỏi</h1>
      {duplicates.length > 0 ? (
        <section className="flex flex-col gap-2 rounded-lg border border-flag bg-flag-subtle p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-flag-text">
            Đề bài trùng với {duplicates.length} câu đã có
          </h2>
          <ul className="flex flex-col gap-1">
            {duplicates.map((duplicate) => (
              <li key={duplicate.id} className="text-sm">
                <Link
                  href={`/app/bank/${duplicate.id}`}
                  className="inline-flex min-h-11 items-center gap-2 text-primary underline"
                >
                  <span className="line-clamp-1">
                    <MathText text={duplicate.stem} />
                  </span>
                  <span className="shrink-0 text-ink-muted">
                    ({QUESTION_STATUS_LABELS[duplicate.status]})
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <QuestionView question={question} lookups={lookups} />
      {isWaiting ? (
        <ReviewDecisionForm questionId={question.id} />
      ) : (
        <p className="rounded-lg border border-line bg-surface p-4 text-ink-muted sm:p-6">
          Câu này không còn chờ duyệt (trạng thái: {QUESTION_STATUS_LABELS[question.status]}).
        </p>
      )}
    </section>
  );
}

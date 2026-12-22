import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Pencil } from 'lucide-react';
import { ERROR_CODES, QUESTION_ACTIONS, type QuestionDetail } from '@educational-arena/shared';
import { BackLink } from '@/components/back-link';
import { buttonClassName } from '@/components/ui/button';
import { ApiError } from '@/lib/api';
import { getBankLookups, getQuestion } from '../server-api';
import { DeleteQuestionButton } from './delete-question-button';
import { QuestionLifecycleActions } from './question-lifecycle-actions';
import { QuestionReviewNote } from './question-review-note';
import { QuestionView } from './question-view';

const NOT_FOUND_CODES = new Set<string>([ERROR_CODES.NOT_FOUND, ERROR_CODES.VALIDATION]);

/** Missing, outside the read scope, or a malformed id all render the not-found page. */
export async function findQuestionOrNotFound(questionId: string): Promise<QuestionDetail> {
  try {
    return await getQuestion(questionId);
  } catch (error) {
    if (error instanceof ApiError && NOT_FOUND_CODES.has(error.code)) notFound();
    throw error;
  }
}

export async function QuestionDetailPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [question, lookups] = await Promise.all([findQuestionOrNotFound(id), getBankLookups()]);
  const canEdit = question.allowedActions.includes(QUESTION_ACTIONS.EDIT);
  const canDelete = question.allowedActions.includes(QUESTION_ACTIONS.DELETE);

  return (
    <section className="flex flex-col gap-6">
      <BackLink href="/app/bank">Về ngân hàng câu hỏi</BackLink>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-3xl">Chi tiết câu hỏi</h1>
        {canEdit ? (
          <Link href={`/app/bank/${question.id}/edit`} className={buttonClassName('primary')}>
            <Pencil aria-hidden className="size-4" />
            Sửa câu hỏi
          </Link>
        ) : null}
      </div>
      <QuestionReviewNote review={question.review} status={question.status} />
      <QuestionView question={question} lookups={lookups} />
      <QuestionLifecycleActions
        questionId={question.id}
        status={question.status}
        allowedActions={question.allowedActions}
      />
      {canDelete ? <DeleteQuestionButton questionId={question.id} /> : null}
    </section>
  );
}

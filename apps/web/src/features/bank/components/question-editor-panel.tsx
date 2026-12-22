import { PERMISSIONS, QUESTION_ACTIONS } from '@educational-arena/shared';
import { BackLink } from '@/components/back-link';
import { NoAccessNotice } from '@/components/no-access-notice';
import { requireCurrentUser } from '@/features/auth/session';
import { getBankLookups } from '../server-api';
import { findQuestionOrNotFound } from './question-detail-panel';
import { QuestionForm } from './question-form';

export async function NewQuestionPanel() {
  const user = await requireCurrentUser();
  const header = (
    <>
      <BackLink href="/app/bank">Về ngân hàng câu hỏi</BackLink>
      <h1 className="text-3xl">Tạo câu hỏi</h1>
    </>
  );
  if (!user.permissions.includes(PERMISSIONS.BANK_WRITE)) {
    return (
      <section className="flex flex-col gap-4">
        {header}
        <NoAccessNotice />
      </section>
    );
  }
  const lookups = await getBankLookups();
  return (
    <section className="flex flex-col gap-6">
      {header}
      <QuestionForm lookups={lookups} />
    </section>
  );
}

export async function EditQuestionPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [question, lookups] = await Promise.all([findQuestionOrNotFound(id), getBankLookups()]);
  const header = (
    <>
      <BackLink href={`/app/bank/${question.id}`}>Về chi tiết câu hỏi</BackLink>
      <h1 className="text-3xl">Sửa câu hỏi</h1>
    </>
  );
  if (!question.allowedActions.includes(QUESTION_ACTIONS.EDIT)) {
    return (
      <section className="flex flex-col gap-4">
        {header}
        <NoAccessNotice />
      </section>
    );
  }
  return (
    <section className="flex flex-col gap-6">
      {header}
      <QuestionForm lookups={lookups} question={question} />
    </section>
  );
}

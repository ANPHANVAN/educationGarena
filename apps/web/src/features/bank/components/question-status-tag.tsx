import { QUESTION_STATUSES, type QuestionStatus } from '@educational-arena/shared';
import { QUESTION_STATUS_LABELS } from '../labels';
import { QuestionTag, type QuestionTagTone } from './question-tag';

const STATUS_TONES: Record<QuestionStatus, QuestionTagTone> = {
  [QUESTION_STATUSES.DRAFT]: 'neutral',
  [QUESTION_STATUSES.IN_REVIEW]: 'flag',
  [QUESTION_STATUSES.APPROVED]: 'correct',
  [QUESTION_STATUSES.REJECTED]: 'pen',
  [QUESTION_STATUSES.ARCHIVED]: 'neutral',
};

export function QuestionStatusTag({ status }: { status: QuestionStatus }) {
  return <QuestionTag tone={STATUS_TONES[status]}>{QUESTION_STATUS_LABELS[status]}</QuestionTag>;
}

import {
  ANSWER_TYPES,
  QUESTION_STATUSES,
  type AnswerType,
  type LookupOption,
  type QuestionStatus,
} from '@educational-arena/shared';

export const ANSWER_TYPE_LABELS: Record<AnswerType, string> = {
  [ANSWER_TYPES.NUMBER]: 'Số',
  [ANSWER_TYPES.STRING]: 'Chữ',
  [ANSWER_TYPES.EXPRESSION]: 'Biểu thức',
};

export const QUESTION_STATUS_LABELS: Record<QuestionStatus, string> = {
  [QUESTION_STATUSES.DRAFT]: 'Nháp',
  [QUESTION_STATUSES.IN_REVIEW]: 'Chờ duyệt',
  [QUESTION_STATUSES.APPROVED]: 'Sẵn sàng dùng',
  [QUESTION_STATUSES.REJECTED]: 'Bị từ chối',
  [QUESTION_STATUSES.ARCHIVED]: 'Lưu trữ',
};

export function findLookupName(options: readonly LookupOption[], code: string | null): string {
  if (!code) return '';
  return options.find((option) => option.code === code)?.name ?? code;
}

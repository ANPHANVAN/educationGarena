import type { QuestionDetail, QuestionInput } from '@educational-arena/shared';
import { apiFetch } from '@/lib/api';

export function createQuestion(input: QuestionInput): Promise<QuestionDetail> {
  return apiFetch('/bank/questions', { method: 'POST', json: input });
}

export function updateQuestion(questionId: string, input: QuestionInput): Promise<QuestionDetail> {
  return apiFetch(`/bank/questions/${questionId}`, { method: 'PATCH', json: input });
}

export async function deleteQuestion(questionId: string): Promise<void> {
  await apiFetch(`/bank/questions/${questionId}`, { method: 'DELETE' });
}

import 'server-only';
import type {
  BankLookups,
  QuestionDetail,
  QuestionListQuery,
  QuestionPage,
} from '@educational-arena/shared';
import { serverApiFetch } from '@/lib/server-api';
import { toQuestionSearch } from './question-query';

/** Server Component reads; client mutations live in `./api`. */
export function getBankLookups(): Promise<BankLookups> {
  return serverApiFetch('/bank/lookups');
}

export function listQuestions(query: QuestionListQuery): Promise<QuestionPage> {
  return serverApiFetch(`/bank/questions${toQuestionSearch(query)}`);
}

export function getQuestion(questionId: string): Promise<QuestionDetail> {
  return serverApiFetch(`/bank/questions/${questionId}`);
}

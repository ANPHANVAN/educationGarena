import 'server-only';
import type {
  BankLookups,
  QuestionDetail,
  QuestionDuplicates,
  QuestionListQuery,
  QuestionPage,
  ReviewQueuePage,
  StimulusDetail,
  StimulusPage,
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

export function listReviewQueue(page: number): Promise<ReviewQueuePage> {
  return serverApiFetch(`/bank/review/questions?page=${page}`);
}

export function findDuplicateQuestions(stem: string, excludeId: string): Promise<QuestionDuplicates> {
  return serverApiFetch(`/bank/questions/duplicates?${new URLSearchParams({ stem, excludeId })}`);
}

export function listStimuli(page: number): Promise<StimulusPage> {
  return serverApiFetch(`/bank/stimuli?page=${page}`);
}

export function getStimulus(stimulusId: string): Promise<StimulusDetail> {
  return serverApiFetch(`/bank/stimuli/${stimulusId}`);
}

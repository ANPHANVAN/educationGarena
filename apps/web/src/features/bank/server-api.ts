import 'server-only';
import type {
  BankLookups,
  InventoryGrid,
  InventoryQuery,
  PageQuery,
  QuestionDetail,
  QuestionDuplicates,
  QuestionListQuery,
  QuestionPage,
  ReviewQueuePage,
  StimulusDetail,
  StimulusPage,
} from '@educational-arena/shared';
import { toPageSearchParams, toSearchSuffix } from '@/lib/search-params';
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

export function listReviewQueue(query: PageQuery): Promise<ReviewQueuePage> {
  return serverApiFetch(`/bank/review/questions${toSearchSuffix(toPageSearchParams(query))}`);
}

export function findDuplicateQuestions(stem: string, excludeId: string): Promise<QuestionDuplicates> {
  return serverApiFetch(`/bank/questions/duplicates?${new URLSearchParams({ stem, excludeId })}`);
}

export function listStimuli(query: PageQuery): Promise<StimulusPage> {
  return serverApiFetch(`/bank/stimuli${toSearchSuffix(toPageSearchParams(query))}`);
}

export function getStimulus(stimulusId: string): Promise<StimulusDetail> {
  return serverApiFetch(`/bank/stimuli/${stimulusId}`);
}

export function getInventory(query: InventoryQuery): Promise<InventoryGrid> {
  const search = new URLSearchParams({ subjectId: query.subjectId });
  if (query.gradeCode) search.set('gradeCode', query.gradeCode);
  if (query.ownershipLayer) search.set('ownershipLayer', query.ownershipLayer);
  return serverApiFetch(`/bank/inventory?${search}`);
}

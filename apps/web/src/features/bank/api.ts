import {
  IMAGE_UPLOAD_FIELD,
  PAGE_SIZE_MAX,
  type LifecycleAction,
  type QuestionDetail,
  type QuestionDuplicates,
  type QuestionInput,
  type StimulusDetail,
  type StimulusInput,
  type StimulusPage,
  type StoredImage,
} from '@educational-arena/shared';
import { apiFetch, apiUpload } from '@/lib/api';

export function createQuestion(input: QuestionInput): Promise<QuestionDetail> {
  return apiFetch('/bank/questions', { method: 'POST', json: input });
}

export function updateQuestion(questionId: string, input: QuestionInput): Promise<QuestionDetail> {
  return apiFetch(`/bank/questions/${questionId}`, { method: 'PATCH', json: input });
}

export async function deleteQuestion(questionId: string): Promise<void> {
  await apiFetch(`/bank/questions/${questionId}`, { method: 'DELETE' });
}

const TRANSITION_PATHS: Record<LifecycleAction, string> = {
  publish: 'publish',
  submit_review: 'submit-review',
  approve: 'approve',
  reject: 'reject',
  archive: 'archive',
  unarchive: 'unarchive',
};

export function transitionQuestion(
  questionId: string,
  action: LifecycleAction,
  note?: string,
): Promise<QuestionDetail> {
  return apiFetch(`/bank/questions/${questionId}/${TRANSITION_PATHS[action]}`, {
    method: 'POST',
    json: note === undefined ? {} : { note },
  });
}

export function uploadImage(file: File): Promise<StoredImage> {
  const formData = new FormData();
  formData.append(IMAGE_UPLOAD_FIELD, file);
  return apiUpload('/files/images', formData);
}

export function findDuplicateQuestions(stem: string, excludeId?: string): Promise<QuestionDuplicates> {
  const search = new URLSearchParams({ stem });
  if (excludeId) search.set('excludeId', excludeId);
  return apiFetch(`/bank/questions/duplicates?${search.toString()}`);
}

/** The picker shows one page only, so it asks for the largest one. */
export function listStimuli(subjectId: string): Promise<StimulusPage> {
  const search = new URLSearchParams({ subjectId, pageSize: String(PAGE_SIZE_MAX) });
  return apiFetch(`/bank/stimuli?${search}`);
}

export function getStimulus(stimulusId: string): Promise<StimulusDetail> {
  return apiFetch(`/bank/stimuli/${stimulusId}`);
}

export function createStimulus(input: StimulusInput): Promise<StimulusDetail> {
  return apiFetch('/bank/stimuli', { method: 'POST', json: input });
}

export function updateStimulus(stimulusId: string, input: StimulusInput): Promise<StimulusDetail> {
  return apiFetch(`/bank/stimuli/${stimulusId}`, { method: 'PATCH', json: input });
}

export async function deleteStimulus(stimulusId: string): Promise<void> {
  await apiFetch(`/bank/stimuli/${stimulusId}`, { method: 'DELETE' });
}

import { z } from 'zod';
import type { StoredImage } from '../files.js';
import { mathTextSchema } from './question.js';

/** How exam generation treats the questions of one stimulus (checked at exam lock, M4). */
export const BUNDLE_POLICIES = {
  /** All questions of the stimulus go into the exam together. */
  ATOMIC: 'atomic',
  /** Questions may be picked one by one. */
  SHARED: 'shared',
} as const;

export type BundlePolicy = (typeof BUNDLE_POLICIES)[keyof typeof BUNDLE_POLICIES];

export const STIMULUS_IMAGES_MAX = 4;

export const stimulusInputSchema = z.strictObject({
  subjectId: z.uuid({ error: 'Chọn môn' }),
  content: mathTextSchema('Nhập nội dung ngữ liệu'),
  bundlePolicy: z
    .enum(Object.values(BUNDLE_POLICIES), { error: 'Chọn cách bốc câu' })
    .default(BUNDLE_POLICIES.ATOMIC),
  imageIds: z
    .array(z.uuid({ error: 'Ảnh không hợp lệ' }))
    .max(STIMULUS_IMAGES_MAX, { error: `Tối đa ${STIMULUS_IMAGES_MAX} ảnh cho ngữ liệu` })
    .default([]),
});

export type StimulusInput = z.output<typeof stimulusInputSchema>;
export type StimulusFormValues = z.input<typeof stimulusInputSchema>;

export const STIMULUS_PAGE_SIZE = 50;

export const stimulusListQuerySchema = z.object({
  subjectId: z.preprocess((raw) => (raw === '' ? undefined : raw), z.uuid().optional()),
  page: z.coerce.number().int().min(1).default(1),
});

export type StimulusListQuery = z.output<typeof stimulusListQuerySchema>;

/** What a question carries about its stimulus. */
export type StimulusBrief = {
  id: string;
  content: string;
  bundlePolicy: BundlePolicy;
  images: StoredImage[];
};

export const STIMULUS_ACTIONS = {
  EDIT: 'edit',
  DELETE: 'delete',
} as const;

export type StimulusAction = (typeof STIMULUS_ACTIONS)[keyof typeof STIMULUS_ACTIONS];

export type StimulusSummary = {
  id: string;
  subjectId: string;
  content: string;
  bundlePolicy: BundlePolicy;
  /** Live questions attached, whoever wrote them. */
  questionCount: number;
  authorName: string;
  isMine: boolean;
  updatedAt: string;
};

export type StimulusPage = {
  items: StimulusSummary[];
  total: number;
  page: number;
  pageSize: number;
};

export type StimulusDetail = StimulusSummary & {
  imageIds: string[];
  images: StoredImage[];
  allowedActions: StimulusAction[];
};

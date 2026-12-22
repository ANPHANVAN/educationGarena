import { z } from 'zod';
import {
  ITEM_FORMATS,
  MCQ_CHOICE_LABELS,
  OWNERSHIP_LAYERS,
  QUESTION_STATUSES,
  TRUE_FALSE_IDEA_LABELS,
  type ItemFormat,
  type OwnershipLayer,
  type QuestionStatus,
} from './constants.js';
import { ANSWER_TYPES } from './short-answer.js';
import type { StoredImage } from '../files.js';
import type { StimulusBrief } from './stimulus.js';

export const MATH_TEXT_MAX_LENGTH = 10_000;

/** Plain text with LaTeX in `$…$` / `$$…$$`; no markdown or HTML (P0). */
export function mathTextSchema(emptyMessage: string) {
  return z
    .string({ error: emptyMessage })
    .trim()
    .min(1, { error: emptyMessage })
    .max(MATH_TEXT_MAX_LENGTH, { error: `Tối đa ${MATH_TEXT_MAX_LENGTH} ký tự` });
}

const optionalMathTextSchema = z
  .string()
  .trim()
  .max(MATH_TEXT_MAX_LENGTH, { error: `Tối đa ${MATH_TEXT_MAX_LENGTH} ký tự` })
  .nullish()
  .transform((text) => text || null);

const optionalCodeSchema = z
  .string()
  .trim()
  .nullish()
  .transform((code) => code || null);

/** Layers a question form may carry; `system` is kept only on questions already in the system bank. */
export const EDITABLE_OWNERSHIP_LAYERS = [
  OWNERSHIP_LAYERS.PERSONAL,
  OWNERSHIP_LAYERS.CENTER,
  OWNERSHIP_LAYERS.SYSTEM,
] as const;

export const QUESTION_STEM_IMAGES_MAX = 4;

const questionMetadataSchema = z.object({
  subjectId: z.uuid({ error: 'Chọn môn' }),
  primaryTopicId: z.uuid({ error: 'Chọn chủ đề chính' }),
  secondaryTopicIds: z
    .array(z.uuid({ error: 'Chủ đề không hợp lệ' }))
    .max(5, { error: 'Tối đa 5 chủ đề phụ' })
    .default([]),
  gradeCodes: z
    .array(z.string().trim().min(1))
    .min(1, { error: 'Chọn ít nhất một lớp' }),
  cognitiveLevel: z.string({ error: 'Chọn mức độ' }).trim().min(1, { error: 'Chọn mức độ' }),
  ownershipLayer: z
    .enum(EDITABLE_OWNERSHIP_LAYERS, { error: 'Lớp sở hữu không hợp lệ' })
    .default(OWNERSHIP_LAYERS.PERSONAL),
  competencyCode: optionalCodeSchema,
  stem: mathTextSchema('Nhập nội dung câu hỏi'),
  stemImageIds: z
    .array(z.uuid({ error: 'Ảnh không hợp lệ' }))
    .max(QUESTION_STEM_IMAGES_MAX, { error: `Tối đa ${QUESTION_STEM_IMAGES_MAX} ảnh cho đề bài` })
    .default([]),
  stimulusId: z
    .union([z.uuid({ error: 'Ngữ liệu không hợp lệ' }), z.literal('')])
    .nullish()
    .transform((stimulusId) => stimulusId || null),
  solution: optionalMathTextSchema,
  yccd: optionalMathTextSchema,
});

const mcqChoiceSchema = z.object({
  label: z.enum(MCQ_CHOICE_LABELS, { error: 'Nhãn phương án phải là A, B, C hoặc D' }),
  content: mathTextSchema('Nhập nội dung phương án'),
  isCorrect: z.boolean(),
});

export const mcqContentSchema = z.object({
  itemFormat: z.literal(ITEM_FORMATS.MCQ_SINGLE),
  choices: z
    .array(mcqChoiceSchema)
    .length(MCQ_CHOICE_LABELS.length, { error: 'Cần đúng 4 phương án A, B, C, D' })
    .refine(
      (choices) => choices.every((choice, index) => choice.label === MCQ_CHOICE_LABELS[index]),
      { error: 'Phương án phải theo thứ tự A, B, C, D' },
    )
    .refine((choices) => choices.filter((choice) => choice.isCorrect).length === 1, {
      error: 'Chọn đúng một đáp án đúng',
    }),
});

export type McqContent = z.output<typeof mcqContentSchema>;

/** Strict: the cognitive level belongs to the whole question, never to one idea. */
const trueFalseIdeaSchema = z.strictObject(
  {
    stemIdea: mathTextSchema('Nhập nội dung ý'),
    correctTf: z.boolean().nullable().pipe(z.boolean({ error: 'Chọn Đúng hoặc Sai' })),
    explanation: optionalMathTextSchema,
  },
  { error: 'Ý chỉ gồm nội dung, đáp án Đúng/Sai và giải thích; mức độ đặt trên cả câu' },
);

export const trueFalseContentSchema = z.object({
  itemFormat: z.literal(ITEM_FORMATS.TRUE_FALSE_GROUP),
  ideas: z
    .array(trueFalseIdeaSchema)
    .length(TRUE_FALSE_IDEA_LABELS.length, { error: 'Cần đúng 4 ý a, b, c, d' }),
});

export type TrueFalseContent = z.output<typeof trueFalseContentSchema>;

export const SHORT_ANSWER_MAX_LENGTH = 200;
export const SHORT_ANSWER_MAX_ACCEPTED = 10;

const shortAnswerTextSchema = z
  .string()
  .trim()
  .max(SHORT_ANSWER_MAX_LENGTH, { error: `Tối đa ${SHORT_ANSWER_MAX_LENGTH} ký tự` });

const acceptedAnswerSchema = z.object({
  value: shortAnswerTextSchema.min(1, { error: 'Nhập đáp án' }),
  aliases: z
    .array(shortAnswerTextSchema.min(1, { error: 'Bỏ cách viết trống' }))
    .max(SHORT_ANSWER_MAX_ACCEPTED, { error: `Tối đa ${SHORT_ANSWER_MAX_ACCEPTED} cách viết khác` })
    .default([]),
});

/** No tolerance field on purpose: P0 grades short answers by exact match only. */
export const shortAnswerContentSchema = z.object({
  itemFormat: z.literal(ITEM_FORMATS.SHORT_ANSWER),
  answerType: z.enum(Object.values(ANSWER_TYPES), { error: 'Chọn kiểu đáp án' }),
  acceptedAnswers: z
    .array(acceptedAnswerSchema)
    .min(1, { error: 'Cần ít nhất một đáp án đúng' })
    .max(SHORT_ANSWER_MAX_ACCEPTED, { error: `Tối đa ${SHORT_ANSWER_MAX_ACCEPTED} đáp án` }),
});

export type ShortAnswerContent = z.output<typeof shortAnswerContentSchema>;

/** Format-specific part of a question; the same shape is used for input and for reading back. */
export type QuestionContent = McqContent | TrueFalseContent | ShortAnswerContent;

export const questionInputSchema = z.discriminatedUnion('itemFormat', [
  questionMetadataSchema.extend(mcqContentSchema.shape),
  questionMetadataSchema.extend(trueFalseContentSchema.shape),
  questionMetadataSchema.extend(shortAnswerContentSchema.shape),
]);

export type QuestionInput = z.output<typeof questionInputSchema>;
export type QuestionFormValues = z.input<typeof questionInputSchema>;

/** Empty query-string values (`?topicId=`) mean "no filter". */
function optionalQueryParam<T extends z.ZodType>(schema: T) {
  return z.preprocess((raw) => (raw === '' ? undefined : raw), schema.optional());
}

export const QUESTION_PAGE_SIZE_DEFAULT = 20;
export const QUESTION_PAGE_SIZE_MAX = 100;

export const questionListQuerySchema = z.object({
  subjectId: optionalQueryParam(z.uuid()),
  topicId: optionalQueryParam(z.uuid()),
  cognitiveLevel: optionalQueryParam(z.string().trim().min(1)),
  itemFormat: optionalQueryParam(z.enum(Object.values(ITEM_FORMATS))),
  ownershipLayer: optionalQueryParam(z.enum(Object.values(OWNERSHIP_LAYERS))),
  status: optionalQueryParam(z.enum(Object.values(QUESTION_STATUSES))),
  stimulusId: optionalQueryParam(z.uuid()),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(QUESTION_PAGE_SIZE_MAX)
    .default(QUESTION_PAGE_SIZE_DEFAULT),
});

export type QuestionListQuery = z.output<typeof questionListQuerySchema>;

export type LookupOption = { code: string; name: string };

export type BankTopic = {
  id: string;
  parentId: string | null;
  code: string;
  name: string;
  depth: number;
};

export type BankSubject = { id: string; code: string; name: string; topics: BankTopic[] };

export type BankLookups = {
  subjects: BankSubject[];
  itemFormats: LookupOption[];
  cognitiveLevels: LookupOption[];
  gradeLevels: LookupOption[];
  ownershipLayers: LookupOption[];
  /** Layers the current user may pick when creating a question. */
  selectableOwnershipLayers: LookupOption[];
  competencies: LookupOption[];
};

/** What the current user may do with a question; the UI shows buttons from this list only. */
export const LIFECYCLE_ACTIONS = {
  PUBLISH: 'publish',
  SUBMIT_REVIEW: 'submit_review',
  APPROVE: 'approve',
  REJECT: 'reject',
  ARCHIVE: 'archive',
  UNARCHIVE: 'unarchive',
} as const;

export type LifecycleAction = (typeof LIFECYCLE_ACTIONS)[keyof typeof LIFECYCLE_ACTIONS];

export const QUESTION_ACTIONS = {
  EDIT: 'edit',
  DELETE: 'delete',
  ...LIFECYCLE_ACTIONS,
} as const;

export type QuestionAction = (typeof QUESTION_ACTIONS)[keyof typeof QUESTION_ACTIONS];

export const REVIEW_NOTE_MAX_LENGTH = 2000;

export const questionApproveInputSchema = z.strictObject({
  note: z.string().trim().max(REVIEW_NOTE_MAX_LENGTH).optional(),
});

export type QuestionApproveInput = z.output<typeof questionApproveInputSchema>;

export const questionRejectInputSchema = z.strictObject({
  note: z
    .string({ error: 'Nhập lý do trả lại để tác giả sửa' })
    .trim()
    .min(1, 'Nhập lý do trả lại để tác giả sửa')
    .max(REVIEW_NOTE_MAX_LENGTH),
});

export type QuestionRejectInput = z.output<typeof questionRejectInputSchema>;

export const questionDuplicatesQuerySchema = z.object({
  stem: z.string().trim().min(1).max(MATH_TEXT_MAX_LENGTH),
  excludeId: optionalQueryParam(z.uuid()),
});

export type QuestionDuplicatesQuery = z.output<typeof questionDuplicatesQuerySchema>;

/** A readable question whose normalized stem equals the one being checked. */
export type QuestionDuplicate = {
  id: string;
  stem: string;
  status: QuestionStatus;
  ownershipLayer: OwnershipLayer;
};

export type QuestionDuplicates = { items: QuestionDuplicate[] };

export const reviewQueueQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
});

export type ReviewQueueQuery = z.output<typeof reviewQueueQuerySchema>;

export type QuestionSummary = {
  id: string;
  subjectId: string;
  itemFormat: ItemFormat;
  cognitiveLevel: string;
  ownershipLayer: OwnershipLayer;
  status: QuestionStatus;
  stem: string;
  primaryTopic: { id: string; name: string };
  gradeCodes: string[];
  stimulusId: string | null;
  authorName: string;
  isMine: boolean;
  updatedAt: string;
};

export type QuestionPage = {
  items: QuestionSummary[];
  total: number;
  page: number;
  pageSize: number;
};

/** `Omit` that keeps each member of a discriminated union apart. */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type QuestionDetail = DistributiveOmit<QuestionInput, 'ownershipLayer'> & {
  id: string;
  ownershipLayer: OwnershipLayer;
  status: QuestionStatus;
  organizationId: string | null;
  createdById: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  /** Same order as `stemImageIds`, each with a short-lived URL. */
  stemImages: StoredImage[];
  /** Shared passage shown above the stem; readable with the question even if not authored by the reader. */
  stimulus: StimulusBrief | null;
  /** Last review decision; earlier rounds live in the audit log only. */
  review: QuestionReview | null;
  allowedActions: QuestionAction[];
};

export type QuestionReview = {
  reviewerName: string | null;
  reviewedAt: string;
  note: string | null;
};

export type ReviewQueueItem = QuestionSummary & {
  /** Other readable questions with the same normalized stem. */
  duplicateCount: number;
};

export type ReviewQueuePage = {
  items: ReviewQueueItem[];
  total: number;
  page: number;
  pageSize: number;
};

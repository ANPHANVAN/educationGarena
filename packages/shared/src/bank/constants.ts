/** Item format codes; rows of `item_formats` share these codes. */
export const ITEM_FORMATS = {
  MCQ_SINGLE: 'MCQ_SINGLE',
  TRUE_FALSE_GROUP: 'TRUE_FALSE_GROUP',
  SHORT_ANSWER: 'SHORT_ANSWER',
} as const;

export type ItemFormat = (typeof ITEM_FORMATS)[keyof typeof ITEM_FORMATS];

/** Mirrors the Prisma `question_status` enum. */
export const QUESTION_STATUSES = {
  DRAFT: 'draft',
  IN_REVIEW: 'in_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  ARCHIVED: 'archived',
} as const;

export type QuestionStatus = (typeof QUESTION_STATUSES)[keyof typeof QUESTION_STATUSES];

/** Ownership layer codes; rows of `ownership_layers` share these codes. */
export const OWNERSHIP_LAYERS = {
  PERSONAL: 'personal',
  CENTER: 'center',
  SYSTEM: 'system',
  SECRET: 'secret',
} as const;

export type OwnershipLayer = (typeof OWNERSHIP_LAYERS)[keyof typeof OWNERSHIP_LAYERS];

export const MCQ_CHOICE_LABELS = ['A', 'B', 'C', 'D'] as const;

export type McqChoiceLabel = (typeof MCQ_CHOICE_LABELS)[number];

/** Display labels of the four true/false ideas, by position. */
export const TRUE_FALSE_IDEA_LABELS = ['a', 'b', 'c', 'd'] as const;

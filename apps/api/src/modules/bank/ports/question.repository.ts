import type {
  AnswerType,
  ItemFormat,
  OwnershipLayer,
  QuestionListQuery,
  QuestionStatus,
} from '@educational-arena/shared';
import type { QuestionScope } from '../questions/question-scope.js';

export const QUESTION_REPOSITORY = Symbol('QUESTION_REPOSITORY');

/** One `question_items` row with its children, independent of format. */
export type QuestionItemDraft = {
  position: number;
  stemIdea: string | null;
  correctTf: boolean | null;
  explanation: string | null;
  choices: { label: string; content: string; isCorrect: boolean; position: number }[];
  acceptedAnswers: { valueNormalized: string; aliases: string[] }[];
};

/** Everything the aggregate writes; `topicIds` already contains the primary topic. */
export type QuestionDraft = {
  subjectId: string;
  primaryTopicId: string;
  topicIds: string[];
  gradeCodes: string[];
  itemFormat: ItemFormat;
  answerType: AnswerType | null;
  cognitiveLevel: string;
  ownershipLayer: OwnershipLayer;
  organizationId: string | null;
  competencyCode: string | null;
  stem: string;
  stemNormalized: string;
  solution: string | null;
  yccd: string | null;
  items: QuestionItemDraft[];
};

/** Fields every access rule (read scope, edit, lifecycle) decides on. */
export type QuestionAccessFacts = {
  createdById: string;
  ownershipLayer: OwnershipLayer;
  status: QuestionStatus;
  organizationId: string | null;
};

export type QuestionRecord = QuestionAccessFacts & {
  id: string;
  subjectId: string;
  primaryTopicId: string;
  secondaryTopicIds: string[];
  gradeCodes: string[];
  itemFormat: ItemFormat;
  answerType: AnswerType | null;
  cognitiveLevel: string;
  competencyCode: string | null;
  stem: string;
  solution: string | null;
  yccd: string | null;
  items: QuestionItemDraft[];
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
};

export type QuestionSummaryRecord = QuestionAccessFacts & {
  id: string;
  subjectId: string;
  itemFormat: ItemFormat;
  cognitiveLevel: string;
  stem: string;
  primaryTopic: { id: string; name: string };
  gradeCodes: string[];
  authorName: string;
  updatedAt: Date;
};

export type QuestionListFilter = Omit<QuestionListQuery, 'page' | 'pageSize'>;
export type PageRequest = { page: number; pageSize: number };

export interface QuestionRepository {
  create(question: QuestionDraft & { createdById: string }): Promise<string>;
  /** Overwrites items, choices, answers, topics and grades in place. */
  replace(questionId: string, question: QuestionDraft & { updatedById: string }): Promise<void>;
  /** Live (not soft-deleted) question, or null. */
  findById(questionId: string): Promise<QuestionRecord | null>;
  list(
    filter: QuestionListFilter,
    scope: QuestionScope,
    page: PageRequest,
  ): Promise<{ items: QuestionSummaryRecord[]; total: number }>;
  softDelete(questionId: string, deletion: { deletedById: string; deletedAt: Date }): Promise<void>;
}

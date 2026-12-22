import {
  OWNERSHIP_LAYERS,
  QUESTION_ACTIONS,
  QUESTION_STATUSES,
  type QuestionAction,
  type QuestionStatus,
} from '@educational-arena/shared';
import type { BankActor } from '../bank-actor.js';
import type { QuestionAccessFacts } from '../ports/question.repository.js';
import { listAllowedTransitions } from './question-lifecycle.js';

const DELETABLE_STATUSES: readonly QuestionStatus[] = [
  QUESTION_STATUSES.DRAFT,
  QUESTION_STATUSES.REJECTED,
];

const LOCKED_STATUSES: readonly QuestionStatus[] = [
  QUESTION_STATUSES.IN_REVIEW,
  QUESTION_STATUSES.ARCHIVED,
];

/**
 * Nobody edits a question under review or archived. In the system layer a reviewer edits;
 * the author only edits their returned draft. Elsewhere the author edits, even after approval.
 */
export function canEditQuestion(question: QuestionAccessFacts, actor: BankActor): boolean {
  if (LOCKED_STATUSES.includes(question.status)) return false;
  const isAuthor = question.createdById === actor.userId;
  if (question.ownershipLayer !== OWNERSHIP_LAYERS.SYSTEM) return isAuthor;
  return actor.canReview || (isAuthor && question.status === QUESTION_STATUSES.DRAFT);
}

/** Only unused questions are soft-deleted; approved ones get archived instead. */
export function canDeleteQuestion(question: QuestionAccessFacts, actor: BankActor): boolean {
  return canEditQuestion(question, actor) && DELETABLE_STATUSES.includes(question.status);
}

export function listAllowedActions(
  question: QuestionAccessFacts,
  actor: BankActor,
): QuestionAction[] {
  const actions: QuestionAction[] = [];
  if (canEditQuestion(question, actor)) actions.push(QUESTION_ACTIONS.EDIT);
  if (canDeleteQuestion(question, actor)) actions.push(QUESTION_ACTIONS.DELETE);
  return [...actions, ...listAllowedTransitions(question, actor)];
}

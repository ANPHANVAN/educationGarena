import {
  OWNERSHIP_LAYERS,
  QUESTION_ACTIONS,
  QUESTION_STATUSES,
  type QuestionAction,
  type QuestionStatus,
} from '@educational-arena/shared';
import type { BankActor } from '../bank-actor.js';
import type { QuestionAccessFacts } from '../ports/question.repository.js';

const DELETABLE_STATUSES: readonly QuestionStatus[] = [
  QUESTION_STATUSES.DRAFT,
  QUESTION_STATUSES.REJECTED,
];

/** Author edits their own question; a reviewer also edits any system question. */
export function canEditQuestion(question: QuestionAccessFacts, actor: BankActor): boolean {
  const isAuthor = question.createdById === actor.userId;
  const isSystemReviewer = actor.canReview && question.ownershipLayer === OWNERSHIP_LAYERS.SYSTEM;
  return isAuthor || isSystemReviewer;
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
  return actions;
}

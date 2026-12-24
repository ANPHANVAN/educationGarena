import {
  OWNERSHIP_LAYERS,
  QUESTION_STATUSES,
  type OwnershipLayer,
  type QuestionStatus,
} from '@educational-arena/shared';
import type { BankActor } from '../bank-actor.js';
import type { QuestionAccessFacts } from '../ports/question.repository.js';

/** Every set field must equal the question's field. */
export type QuestionScopeClause = {
  createdById?: string;
  ownershipLayer?: OwnershipLayer;
  status?: QuestionStatus;
  organizationId?: string;
};

/**
 * Questions visible to someone: a question is in scope when it matches at least one clause.
 * Kept as data so the same rule runs in memory (detail) and as a Prisma `where` (list).
 */
export type QuestionScope = readonly QuestionScopeClause[];

export function questionReadScope(actor: BankActor): QuestionScope {
  const clauses: QuestionScopeClause[] = [
    { createdById: actor.userId },
    actor.canReview
      ? { ownershipLayer: OWNERSHIP_LAYERS.SYSTEM }
      : { ownershipLayer: OWNERSHIP_LAYERS.SYSTEM, status: QUESTION_STATUSES.APPROVED },
  ];
  if (actor.organizationId) {
    clauses.push({
      ownershipLayer: OWNERSHIP_LAYERS.CENTER,
      organizationId: actor.organizationId,
      status: QUESTION_STATUSES.APPROVED,
    });
  }
  return clauses;
}

/**
 * Questions an exam may draw from: approved and readable (own, system, or the actor's center).
 * Callers also exclude the `secret` layer, which a personal author could otherwise reach.
 */
export function inventoryScope(actor: BankActor): QuestionScope {
  const approved = QUESTION_STATUSES.APPROVED;
  const clauses: QuestionScopeClause[] = [
    { createdById: actor.userId, status: approved },
    { ownershipLayer: OWNERSHIP_LAYERS.SYSTEM, status: approved },
  ];
  if (actor.organizationId) {
    clauses.push({
      ownershipLayer: OWNERSHIP_LAYERS.CENTER,
      organizationId: actor.organizationId,
      status: approved,
    });
  }
  return clauses;
}

function matchesClause(question: QuestionAccessFacts, clause: QuestionScopeClause): boolean {
  return (
    (clause.createdById === undefined || clause.createdById === question.createdById) &&
    (clause.ownershipLayer === undefined || clause.ownershipLayer === question.ownershipLayer) &&
    (clause.status === undefined || clause.status === question.status) &&
    (clause.organizationId === undefined || clause.organizationId === question.organizationId)
  );
}

export function isInScope(question: QuestionAccessFacts, scope: QuestionScope): boolean {
  return scope.some((clause) => matchesClause(question, clause));
}

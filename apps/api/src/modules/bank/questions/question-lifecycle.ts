import {
  LIFECYCLE_ACTIONS,
  OWNERSHIP_LAYERS,
  QUESTION_STATUSES,
  type LifecycleAction,
  type OwnershipLayer,
  type QuestionStatus,
} from '@educational-arena/shared';
import type { BankActor } from '../bank-actor.js';
import type { QuestionAccessFacts } from '../ports/question.repository.js';

type TransitionRule = {
  action: LifecycleAction;
  layers: readonly OwnershipLayer[];
  from: readonly QuestionStatus[];
  /** `author` = the question's creator; `reviewer` = holder of `bank.review`. */
  by: 'author' | 'reviewer';
  to: QuestionStatus;
  /** Set when the transition also moves the question to another layer. */
  toLayer?: OwnershipLayer;
};

const { PERSONAL, CENTER, SYSTEM } = OWNERSHIP_LAYERS;
const { DRAFT, IN_REVIEW, APPROVED, ARCHIVED } = QUESTION_STATUSES;

/**
 * State machine table: the only place listing legal status moves (BA 05 §4).
 * Personal/center questions skip review; system questions go through a reviewer.
 * Rejecting sends a question back to draft and keeps it in the system layer.
 */
const TRANSITIONS: readonly TransitionRule[] = [
  {
    action: LIFECYCLE_ACTIONS.PUBLISH,
    layers: [PERSONAL, CENTER],
    from: [DRAFT],
    by: 'author',
    to: APPROVED,
  },
  {
    action: LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
    layers: [PERSONAL, CENTER],
    from: [DRAFT, APPROVED],
    by: 'author',
    to: IN_REVIEW,
    toLayer: SYSTEM,
  },
  {
    action: LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
    layers: [SYSTEM],
    from: [DRAFT],
    by: 'author',
    to: IN_REVIEW,
  },
  {
    action: LIFECYCLE_ACTIONS.APPROVE,
    layers: [SYSTEM],
    from: [IN_REVIEW],
    by: 'reviewer',
    to: APPROVED,
  },
  {
    action: LIFECYCLE_ACTIONS.REJECT,
    layers: [SYSTEM],
    from: [IN_REVIEW],
    by: 'reviewer',
    to: DRAFT,
  },
  {
    action: LIFECYCLE_ACTIONS.ARCHIVE,
    layers: [PERSONAL, CENTER],
    from: [APPROVED],
    by: 'author',
    to: ARCHIVED,
  },
  {
    action: LIFECYCLE_ACTIONS.ARCHIVE,
    layers: [SYSTEM],
    from: [APPROVED],
    by: 'reviewer',
    to: ARCHIVED,
  },
  {
    action: LIFECYCLE_ACTIONS.UNARCHIVE,
    layers: [PERSONAL, CENTER],
    from: [ARCHIVED],
    by: 'author',
    to: APPROVED,
  },
  {
    action: LIFECYCLE_ACTIONS.UNARCHIVE,
    layers: [SYSTEM],
    from: [ARCHIVED],
    by: 'reviewer',
    to: APPROVED,
  },
];

export type LifecycleState = {
  status: QuestionStatus;
  ownershipLayer: OwnershipLayer;
};

export type TransitionResult =
  | { outcome: 'allowed'; next: LifecycleState }
  /** The move exists from this state, but this actor may not make it. */
  | { outcome: 'forbidden' }
  /** No such move from this status and layer. */
  | { outcome: 'invalid' };

function isPerformedBy(
  rule: TransitionRule,
  question: QuestionAccessFacts,
  actor: BankActor,
): boolean {
  return rule.by === 'reviewer'
    ? actor.canReview
    : question.createdById === actor.userId;
}

export function transitionQuestion(
  question: QuestionAccessFacts,
  action: LifecycleAction,
  actor: BankActor,
): TransitionResult {
  const rule = TRANSITIONS.find(
    (candidate) =>
      candidate.action === action &&
      candidate.layers.includes(question.ownershipLayer) &&
      candidate.from.includes(question.status),
  );
  if (!rule) return { outcome: 'invalid' };
  if (!isPerformedBy(rule, question, actor)) return { outcome: 'forbidden' };
  return {
    outcome: 'allowed',
    next: {
      status: rule.to,
      ownershipLayer: rule.toLayer ?? question.ownershipLayer,
    },
  };
}

export function listAllowedTransitions(
  question: QuestionAccessFacts,
  actor: BankActor,
): LifecycleAction[] {
  return Object.values(LIFECYCLE_ACTIONS).filter(
    (action) =>
      transitionQuestion(question, action, actor).outcome === 'allowed',
  );
}

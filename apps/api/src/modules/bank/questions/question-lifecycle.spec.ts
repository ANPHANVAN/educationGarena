import { describe, expect, it } from 'vitest';
import {
  LIFECYCLE_ACTIONS,
  OWNERSHIP_LAYERS,
  QUESTION_STATUSES,
  type LifecycleAction,
  type OwnershipLayer,
  type QuestionStatus,
} from '@educational-arena/shared';
import type { BankActor } from '../bank-actor.js';
import {
  transitionQuestion,
  type TransitionResult,
} from './question-lifecycle.js';

const author: BankActor = {
  userId: 'author-1',
  organizationId: 'org-1',
  canReview: false,
};
const reviewer: BankActor = {
  userId: 'reviewer-1',
  organizationId: null,
  canReview: true,
};
const stranger: BankActor = {
  userId: 'teacher-9',
  organizationId: 'org-1',
  canReview: false,
};

const { PERSONAL, CENTER, SYSTEM } = OWNERSHIP_LAYERS;
const { DRAFT, IN_REVIEW, APPROVED, REJECTED, ARCHIVED } = QUESTION_STATUSES;

function attempt(
  ownershipLayer: OwnershipLayer,
  status: QuestionStatus,
  action: LifecycleAction,
  actor: BankActor,
): TransitionResult {
  return transitionQuestion(
    {
      createdById: author.userId,
      ownershipLayer,
      status,
      organizationId: null,
    },
    action,
    actor,
  );
}

function allowed(
  status: QuestionStatus,
  ownershipLayer: OwnershipLayer,
): TransitionResult {
  return { outcome: 'allowed', next: { status, ownershipLayer } };
}

describe('transitionQuestion', () => {
  it.each([
    [
      PERSONAL,
      DRAFT,
      LIFECYCLE_ACTIONS.PUBLISH,
      author,
      allowed(APPROVED, PERSONAL),
    ],
    [
      CENTER,
      DRAFT,
      LIFECYCLE_ACTIONS.PUBLISH,
      author,
      allowed(APPROVED, CENTER),
    ],
    [
      PERSONAL,
      DRAFT,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      author,
      allowed(IN_REVIEW, SYSTEM),
    ],
    [
      CENTER,
      APPROVED,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      author,
      allowed(IN_REVIEW, SYSTEM),
    ],
    [
      SYSTEM,
      DRAFT,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      author,
      allowed(IN_REVIEW, SYSTEM),
    ],
    [
      SYSTEM,
      IN_REVIEW,
      LIFECYCLE_ACTIONS.APPROVE,
      reviewer,
      allowed(APPROVED, SYSTEM),
    ],
    [
      SYSTEM,
      IN_REVIEW,
      LIFECYCLE_ACTIONS.REJECT,
      reviewer,
      allowed(DRAFT, SYSTEM),
    ],
    [
      PERSONAL,
      APPROVED,
      LIFECYCLE_ACTIONS.ARCHIVE,
      author,
      allowed(ARCHIVED, PERSONAL),
    ],
    [
      SYSTEM,
      APPROVED,
      LIFECYCLE_ACTIONS.ARCHIVE,
      reviewer,
      allowed(ARCHIVED, SYSTEM),
    ],
    [
      PERSONAL,
      ARCHIVED,
      LIFECYCLE_ACTIONS.UNARCHIVE,
      author,
      allowed(APPROVED, PERSONAL),
    ],
    [
      SYSTEM,
      ARCHIVED,
      LIFECYCLE_ACTIONS.UNARCHIVE,
      reviewer,
      allowed(APPROVED, SYSTEM),
    ],
  ])('%s/%s --%s--> allowed', (layer, status, action, actor, expected) => {
    expect(attempt(layer, status, action, actor)).toEqual(expected);
  });

  it.each([
    [
      SYSTEM,
      DRAFT,
      LIFECYCLE_ACTIONS.PUBLISH,
      'system questions only become approved by review',
    ],
    [PERSONAL, APPROVED, LIFECYCLE_ACTIONS.PUBLISH, 'already approved'],
    [
      SYSTEM,
      APPROVED,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      'already in the system bank',
    ],
    [SYSTEM, IN_REVIEW, LIFECYCLE_ACTIONS.SUBMIT_REVIEW, 'already submitted'],
    [
      PERSONAL,
      DRAFT,
      LIFECYCLE_ACTIONS.APPROVE,
      'personal questions skip review',
    ],
    [SYSTEM, DRAFT, LIFECYCLE_ACTIONS.REJECT, 'not submitted'],
    [
      PERSONAL,
      DRAFT,
      LIFECYCLE_ACTIONS.ARCHIVE,
      'drafts are deleted, not archived',
    ],
    [SYSTEM, IN_REVIEW, LIFECYCLE_ACTIONS.ARCHIVE, 'under review'],
    [PERSONAL, APPROVED, LIFECYCLE_ACTIONS.UNARCHIVE, 'not archived'],
    [
      PERSONAL,
      REJECTED,
      LIFECYCLE_ACTIONS.PUBLISH,
      'legacy rejected status has no moves',
    ],
  ])('%s/%s --%s--> invalid (%s)', (layer, status, action, _reason) => {
    expect(attempt(layer, status, action, reviewer)).toEqual({
      outcome: 'invalid',
    });
    expect(attempt(layer, status, action, author)).toEqual({
      outcome: 'invalid',
    });
  });

  it.each([
    [SYSTEM, IN_REVIEW, LIFECYCLE_ACTIONS.APPROVE, author],
    [SYSTEM, IN_REVIEW, LIFECYCLE_ACTIONS.REJECT, author],
    [SYSTEM, APPROVED, LIFECYCLE_ACTIONS.ARCHIVE, author],
    [PERSONAL, DRAFT, LIFECYCLE_ACTIONS.PUBLISH, stranger],
    [PERSONAL, DRAFT, LIFECYCLE_ACTIONS.SUBMIT_REVIEW, reviewer],
  ])(
    '%s/%s --%s--> forbidden for the wrong actor',
    (layer, status, action, actor) => {
      expect(attempt(layer, status, action, actor)).toEqual({
        outcome: 'forbidden',
      });
    },
  );
});

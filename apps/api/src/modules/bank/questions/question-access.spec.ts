import { describe, expect, it } from 'vitest';
import { OWNERSHIP_LAYERS, QUESTION_STATUSES } from '@educational-arena/shared';
import type { BankActor } from '../bank-actor.js';
import type { QuestionAccessFacts } from '../ports/question.repository.js';
import { canDeleteQuestion, canEditQuestion, listAllowedActions } from './question-access.js';
import { isInScope, questionReadScope } from './question-scope.js';

const teacher: BankActor = { userId: 'teacher-1', organizationId: 'org-1', canReview: false };
const reviewer: BankActor = { userId: 'reviewer-1', organizationId: null, canReview: true };

function question(overrides: Partial<QuestionAccessFacts> = {}): QuestionAccessFacts {
  return {
    createdById: 'someone-else',
    ownershipLayer: OWNERSHIP_LAYERS.PERSONAL,
    status: QUESTION_STATUSES.DRAFT,
    organizationId: null,
    ...overrides,
  };
}

function canRead(facts: QuestionAccessFacts, actor: BankActor): boolean {
  return isInScope(facts, questionReadScope(actor));
}

describe('question read scope', () => {
  it('shows the author every own question, whatever the layer or status', () => {
    for (const ownershipLayer of Object.values(OWNERSHIP_LAYERS)) {
      expect(canRead(question({ createdById: teacher.userId, ownershipLayer }), teacher)).toBe(true);
    }
  });

  it("hides someone else's personal and secret questions", () => {
    expect(canRead(question(), teacher)).toBe(false);
    expect(
      canRead(
        question({ ownershipLayer: OWNERSHIP_LAYERS.SECRET, status: QUESTION_STATUSES.APPROVED }),
        teacher,
      ),
    ).toBe(false);
  });

  it('shows system questions only once approved, except to reviewers', () => {
    const systemDraft = question({ ownershipLayer: OWNERSHIP_LAYERS.SYSTEM });
    const systemApproved = question({
      ownershipLayer: OWNERSHIP_LAYERS.SYSTEM,
      status: QUESTION_STATUSES.APPROVED,
    });

    expect(canRead(systemApproved, teacher)).toBe(true);
    expect(canRead(systemDraft, teacher)).toBe(false);
    expect(canRead(systemDraft, reviewer)).toBe(true);
  });

  it('shows approved center questions to members of the same center only', () => {
    const centerApproved = question({
      ownershipLayer: OWNERSHIP_LAYERS.CENTER,
      status: QUESTION_STATUSES.APPROVED,
      organizationId: 'org-1',
    });

    expect(canRead(centerApproved, teacher)).toBe(true);
    expect(canRead({ ...centerApproved, organizationId: 'org-2' }, teacher)).toBe(false);
    expect(canRead(centerApproved, reviewer)).toBe(false);
  });
});

describe('question edit rights', () => {
  it("refuses editing another teacher's question", () => {
    expect(canEditQuestion(question(), teacher)).toBe(false);
    expect(listAllowedActions(question(), teacher)).toEqual([]);
  });

  it('lets the author edit and delete a draft', () => {
    const ownDraft = question({ createdById: teacher.userId });
    expect(listAllowedActions(ownDraft, teacher)).toEqual(['edit', 'delete']);
  });

  it('lets a reviewer edit system questions but not personal ones', () => {
    expect(canEditQuestion(question({ ownershipLayer: OWNERSHIP_LAYERS.SYSTEM }), reviewer)).toBe(
      true,
    );
    expect(canEditQuestion(question(), reviewer)).toBe(false);
  });

  it('never deletes an approved question', () => {
    const ownApproved = question({
      createdById: teacher.userId,
      status: QUESTION_STATUSES.APPROVED,
    });
    expect(canDeleteQuestion(ownApproved, teacher)).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import {
  AUDIT_ACTIONS,
  ERROR_CODES,
  LIFECYCLE_ACTIONS,
} from '@educational-arena/shared';
import { FakeClock } from '#platform/clock/fake-clock.js';
import {
  fakeFiles,
  fakeTaxonomy,
  stimulusServiceFor,
  mcqQuestionInput,
  otherTeacherActor,
  passThroughTx,
  recordingAudit,
  reviewerActor,
  teacherActor,
} from '../testing/bank-test-fixtures.js';
import { InMemoryQuestionRepository } from '../testing/in-memory-question.repository.js';
import { QuestionLifecycleService } from './question-lifecycle.service.js';
import { QuestionFactory } from './question.factory.js';
import { QuestionService } from './question.service.js';

const now = new Date('2026-12-22T10:00:00.000Z');

function harness() {
  const questions = new InMemoryQuestionRepository();
  const { audit, audits } = recordingAudit();
  const clock = new FakeClock(now);
  const questionService = new QuestionService(
    questions,
    audit,
    passThroughTx,
    clock,
    new QuestionFactory(),
    fakeTaxonomy(),
    fakeFiles(),
    stimulusServiceFor(questions).stimulusService,
  );
  const lifecycle = new QuestionLifecycleService(
    questions,
    audit,
    passThroughTx,
    clock,
    questionService,
  );
  return { questions, questionService, lifecycle, audits };
}

describe('QuestionLifecycleService', () => {
  it('publishes a personal draft without review and audits it', async () => {
    const { questionService, lifecycle, audits } = harness();
    const { id } = await questionService.createQuestion(
      mcqQuestionInput(),
      teacherActor,
    );

    const detail = await lifecycle.transition(
      id,
      LIFECYCLE_ACTIONS.PUBLISH,
      teacherActor,
    );

    expect(detail).toMatchObject({
      status: 'approved',
      ownershipLayer: 'personal',
    });
    expect(detail.allowedActions).toEqual(['edit', 'submit_review', 'archive']);
    expect(audits).toMatchObject([
      {
        actionCode: AUDIT_ACTIONS.BANK_QUESTION_PUBLISH,
        entityId: id,
        before: { status: 'draft' },
        after: { status: 'approved' },
      },
    ]);
  });

  it('submits to the system layer at once and records both the submission and the layer change', async () => {
    const { questionService, lifecycle, audits } = harness();
    const { id } = await questionService.createQuestion(
      mcqQuestionInput(),
      teacherActor,
    );

    const detail = await lifecycle.transition(
      id,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      teacherActor,
    );

    expect(detail).toMatchObject({
      status: 'in_review',
      ownershipLayer: 'system',
      allowedActions: [],
    });
    expect(audits.map((entry) => entry.actionCode)).toEqual([
      AUDIT_ACTIONS.BANK_QUESTION_SUBMIT_REVIEW,
      AUDIT_ACTIONS.BANK_QUESTION_OWNERSHIP_CHANGE,
    ]);
  });

  it('returns a rejected question to its author as a system draft carrying the note', async () => {
    const { questionService, lifecycle } = harness();
    const { id } = await questionService.createQuestion(
      mcqQuestionInput(),
      teacherActor,
    );
    await lifecycle.transition(
      id,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      teacherActor,
    );

    await lifecycle.transition(
      id,
      LIFECYCLE_ACTIONS.REJECT,
      reviewerActor,
      'Đáp án B sai dấu',
    );
    const seenByAuthor = await questionService.getQuestion(id, teacherActor);

    expect(seenByAuthor).toMatchObject({
      status: 'draft',
      ownershipLayer: 'system',
      review: { note: 'Đáp án B sai dấu', reviewedAt: now.toISOString() },
    });
    expect(seenByAuthor.allowedActions).toEqual([
      'edit',
      'delete',
      'submit_review',
    ]);
  });

  it('approves a submitted question and stamps the reviewer', async () => {
    const { questionService, lifecycle, questions } = harness();
    const { id } = await questionService.createQuestion(
      mcqQuestionInput(),
      teacherActor,
    );
    await lifecycle.transition(
      id,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      teacherActor,
    );

    await lifecycle.transition(id, LIFECYCLE_ACTIONS.APPROVE, reviewerActor);

    expect(questions.rows.get(id)).toMatchObject({
      status: 'approved',
      review: {
        reviewerName: `Reviewer ${reviewerActor.userId}`,
        reviewedAt: now,
        note: null,
      },
    });
  });

  it('answers 403 when the author tries to approve their own submission without bank.review', async () => {
    const { questionService, lifecycle, audits } = harness();
    const { id } = await questionService.createQuestion(
      mcqQuestionInput(),
      teacherActor,
    );
    await lifecycle.transition(
      id,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      teacherActor,
    );
    audits.length = 0;

    await expect(
      lifecycle.transition(id, LIFECYCLE_ACTIONS.APPROVE, teacherActor),
    ).rejects.toMatchObject({
      code: ERROR_CODES.AUTH_FORBIDDEN,
      status: 403,
    });
    expect(audits).toEqual([]);
  });

  it('answers 409 BANK_INVALID_TRANSITION for a move the table does not allow', async () => {
    const { questionService, lifecycle } = harness();
    const { id } = await questionService.createQuestion(
      mcqQuestionInput(),
      teacherActor,
    );

    await expect(
      lifecycle.transition(id, LIFECYCLE_ACTIONS.ARCHIVE, teacherActor),
    ).rejects.toMatchObject({
      code: ERROR_CODES.BANK_INVALID_TRANSITION,
      status: 409,
    });
  });

  it("answers 404 for a question outside the actor's read scope", async () => {
    const { questionService, lifecycle } = harness();
    const { id } = await questionService.createQuestion(
      mcqQuestionInput(),
      teacherActor,
    );

    await expect(
      lifecycle.transition(id, LIFECYCLE_ACTIONS.PUBLISH, otherTeacherActor),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('lists the review queue with a duplicate-stem count per question', async () => {
    const { questionService, lifecycle } = harness();
    const original = await questionService.createQuestion(
      mcqQuestionInput({ stem: 'Câu trùng' }),
      reviewerActor,
    );
    await lifecycle.transition(
      original.id,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      reviewerActor,
    );
    await lifecycle.transition(
      original.id,
      LIFECYCLE_ACTIONS.APPROVE,
      reviewerActor,
    );
    const copy = await questionService.createQuestion(
      mcqQuestionInput({ stem: 'câu  TRÙNG' }),
      teacherActor,
    );
    const unique = await questionService.createQuestion(
      mcqQuestionInput({ stem: 'Câu khác' }),
      teacherActor,
    );
    await lifecycle.transition(
      copy.id,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      teacherActor,
    );
    await lifecycle.transition(
      unique.id,
      LIFECYCLE_ACTIONS.SUBMIT_REVIEW,
      teacherActor,
    );

    const queue = await lifecycle.listReviewQueue({ page: 1, pageSize: 20 }, reviewerActor);

    expect(queue.total).toBe(2);
    expect(
      Object.fromEntries(
        queue.items.map((item) => [item.id, item.duplicateCount]),
      ),
    ).toEqual({
      [copy.id]: 1,
      [unique.id]: 0,
    });
  });
});

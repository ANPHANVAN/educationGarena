import { describe, expect, it } from 'vitest';
import {
  ERROR_CODES,
  OWNERSHIP_LAYERS,
  QUESTION_STATUSES,
  type StimulusInput,
} from '@educational-arena/shared';
import { FakeClock } from '#platform/clock/fake-clock.js';
import {
  MATH_SUBJECT_ID,
  PHYSICS_SUBJECT_ID,
  PHYSICS_TOPIC_ID,
  fakeFiles,
  fakeTaxonomy,
  mcqQuestionInput,
  otherTeacherActor,
  passThroughTx,
  recordingAudit,
  stimulusServiceFor,
  teacherActor,
} from '../testing/bank-test-fixtures.js';
import { InMemoryQuestionRepository } from '../testing/in-memory-question.repository.js';
import { QuestionFactory } from '../questions/question.factory.js';
import { QuestionService } from '../questions/question.service.js';

function harness() {
  const questions = new InMemoryQuestionRepository();
  const { stimuli, stimulusService } = stimulusServiceFor(questions);
  const questionService = new QuestionService(
    questions,
    recordingAudit().audit,
    passThroughTx,
    new FakeClock(new Date('2026-12-22T00:00:00.000Z')),
    new QuestionFactory(),
    fakeTaxonomy(),
    fakeFiles(),
    stimulusService,
  );
  return { questions, stimuli, stimulusService, questionService };
}

function stimulusInput(overrides: Partial<StimulusInput> = {}): StimulusInput {
  return {
    subjectId: MATH_SUBJECT_ID,
    content: 'Một bể nước hình hộp chữ nhật dài $2\\,m$, rộng $1\\,m$.',
    bundlePolicy: 'atomic',
    imageIds: [],
    ...overrides,
  };
}

describe('StimulusService', () => {
  it('attaches a stimulus to a question of the same subject and shows it on the question', async () => {
    const { stimulusService, questionService } = harness();
    const stimulus = await stimulusService.createStimulus(
      stimulusInput(),
      teacherActor,
    );

    const question = await questionService.createQuestion(
      mcqQuestionInput({ stimulusId: stimulus.id }),
      teacherActor,
    );

    expect(question.stimulus).toMatchObject({
      id: stimulus.id,
      bundlePolicy: 'atomic',
    });
    await expect(
      stimulusService.getStimulus(stimulus.id, teacherActor),
    ).resolves.toMatchObject({
      questionCount: 1,
      allowedActions: ['edit'],
    });
  });

  it('rejects a stimulus of another subject with a field error (400)', async () => {
    const { stimulusService, questionService } = harness();
    const stimulus = await stimulusService.createStimulus(
      stimulusInput({ subjectId: PHYSICS_SUBJECT_ID }),
      teacherActor,
    );

    await expect(
      questionService.createQuestion(
        mcqQuestionInput({ stimulusId: stimulus.id }),
        teacherActor,
      ),
    ).rejects.toMatchObject({
      status: 400,
      details: {
        fieldErrors: { stimulusId: 'Ngữ liệu phải cùng môn với câu hỏi' },
      },
    });
  });

  it('refuses to delete a stimulus that live questions still use (409)', async () => {
    const { stimulusService, questionService } = harness();
    const stimulus = await stimulusService.createStimulus(
      stimulusInput(),
      teacherActor,
    );
    const question = await questionService.createQuestion(
      mcqQuestionInput({ stimulusId: stimulus.id }),
      teacherActor,
    );

    await expect(
      stimulusService.deleteStimulus(stimulus.id, teacherActor),
    ).rejects.toMatchObject({
      code: ERROR_CODES.CONFLICT,
      status: 409,
    });

    await questionService.deleteQuestion(question.id, teacherActor);
    await stimulusService.deleteStimulus(stimulus.id, teacherActor);
    await expect(
      stimulusService.getStimulus(stimulus.id, teacherActor),
    ).rejects.toMatchObject({
      status: 404,
    });
  });

  it('keeps the subject fixed once questions use the stimulus', async () => {
    const { stimulusService, questionService } = harness();
    const stimulus = await stimulusService.createStimulus(
      stimulusInput(),
      teacherActor,
    );
    await questionService.createQuestion(
      mcqQuestionInput({ stimulusId: stimulus.id }),
      teacherActor,
    );

    await expect(
      stimulusService.updateStimulus(
        stimulus.id,
        stimulusInput({ subjectId: PHYSICS_SUBJECT_ID }),
        teacherActor,
      ),
    ).rejects.toMatchObject({
      status: 400,
      details: { fieldErrors: { subjectId: expect.any(String) } },
    });
  });

  it('lets others read a stimulus only once an approved system question uses it', async () => {
    const { questions, stimulusService, questionService } = harness();
    const stimulus = await stimulusService.createStimulus(
      stimulusInput(),
      teacherActor,
    );
    const question = await questionService.createQuestion(
      mcqQuestionInput({ stimulusId: stimulus.id }),
      teacherActor,
    );

    await expect(
      stimulusService.getStimulus(stimulus.id, otherTeacherActor),
    ).rejects.toMatchObject({
      status: 404,
    });
    await expect(
      questionService.createQuestion(
        mcqQuestionInput({ stimulusId: stimulus.id }),
        otherTeacherActor,
      ),
    ).rejects.toMatchObject({
      status: 400,
      details: { fieldErrors: { stimulusId: expect.any(String) } },
    });
    expect(
      (await stimulusService.listStimuli({ page: 1, pageSize: 20 }, otherTeacherActor)).total,
    ).toBe(0);

    await questions.applyTransition(question.id, {
      status: QUESTION_STATUSES.APPROVED,
      ownershipLayer: OWNERSHIP_LAYERS.SYSTEM,
      organizationId: null,
      updatedById: 'reviewer-1',
    });

    await expect(
      stimulusService.getStimulus(stimulus.id, otherTeacherActor),
    ).resolves.toMatchObject({
      isMine: false,
      allowedActions: [],
    });
    expect(
      (await stimulusService.listStimuli({ page: 1, pageSize: 20 }, otherTeacherActor)).total,
    ).toBe(1);
    await expect(
      stimulusService.updateStimulus(
        stimulus.id,
        stimulusInput(),
        otherTeacherActor,
      ),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('filters the question list by stimulus', async () => {
    const { stimulusService, questionService } = harness();
    const stimulus = await stimulusService.createStimulus(
      stimulusInput(),
      teacherActor,
    );
    await questionService.createQuestion(
      mcqQuestionInput({ stimulusId: stimulus.id }),
      teacherActor,
    );
    await questionService.createQuestion(mcqQuestionInput(), teacherActor);

    const page = await questionService.listQuestions(
      { stimulusId: stimulus.id, page: 1, pageSize: 20 },
      teacherActor,
    );

    expect(page.items.map((item) => item.stimulusId)).toEqual([stimulus.id]);
  });

  it('accepts a physics stimulus on a physics question', async () => {
    const { stimulusService, questionService } = harness();
    const stimulus = await stimulusService.createStimulus(
      stimulusInput({ subjectId: PHYSICS_SUBJECT_ID }),
      teacherActor,
    );

    const question = await questionService.createQuestion(
      mcqQuestionInput({
        subjectId: PHYSICS_SUBJECT_ID,
        primaryTopicId: PHYSICS_TOPIC_ID,
        stimulusId: stimulus.id,
      }),
      teacherActor,
    );

    expect(question.stimulus?.id).toBe(stimulus.id);
  });
});

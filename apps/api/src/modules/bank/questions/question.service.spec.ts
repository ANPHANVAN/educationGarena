import { describe, expect, it } from 'vitest';
import { ERROR_CODES, OWNERSHIP_LAYERS, QUESTION_STATUSES, type AppError } from '@educational-arena/shared';
import { FakeClock } from '#platform/clock/fake-clock.js';
import {
  MATH_TOPIC_2_ID,
  PHYSICS_TOPIC_ID,
  fakeFiles,
  fakeTaxonomy,
  stimulusServiceFor,
  mcqQuestionInput,
  otherTeacherActor,
  passThroughTx,
  recordingAudit,
  reviewerActor,
  teacherActor,
  trueFalseQuestionInput,
} from '../testing/bank-test-fixtures.js';
import { InMemoryQuestionRepository } from '../testing/in-memory-question.repository.js';
import { QuestionFactory } from './question.factory.js';
import { QuestionService } from './question.service.js';

const now = new Date('2026-12-22T09:00:00.000Z');
const STORED_IMAGE_ID = '00000000-0000-4000-8000-0000000000f1';

function harness() {
  const questions = new InMemoryQuestionRepository();
  const { audit, audits } = recordingAudit();
  const service = new QuestionService(
    questions,
    audit,
    passThroughTx,
    new FakeClock(now),
    new QuestionFactory(),
    fakeTaxonomy(),
    fakeFiles([STORED_IMAGE_ID]),
    stimulusServiceFor(questions).stimulusService,
  );
  return { questions, service, audits };
}

describe('QuestionService', () => {
  it('creates a personal draft with the primary topic among its topics and a normalized stem', async () => {
    const { service, questions } = harness();

    const detail = await service.createQuestion(
      mcqQuestionInput({ secondaryTopicIds: [MATH_TOPIC_2_ID], stem: '  Đạo HÀM  của $x^2$' }),
      teacherActor,
    );

    expect(detail).toMatchObject({
      status: QUESTION_STATUSES.DRAFT,
      ownershipLayer: OWNERSHIP_LAYERS.PERSONAL,
      secondaryTopicIds: [MATH_TOPIC_2_ID],
      allowedActions: ['edit', 'delete', 'publish', 'submit_review'],
    });
    const stored = questions.rows.get(detail.id);
    expect(stored?.topicIds).toEqual([detail.primaryTopicId, MATH_TOPIC_2_ID]);
    expect(stored?.stemNormalized).toBe('đạo hàm của $x^2$');
  });

  it('rejects a topic from another subject with a field error', async () => {
    const { service } = harness();

    await expect(
      service.createQuestion(mcqQuestionInput({ primaryTopicId: PHYSICS_TOPIC_ID }), teacherActor),
    ).rejects.toMatchObject({
      code: ERROR_CODES.VALIDATION,
      details: { fieldErrors: { primaryTopicId: 'Chủ đề chính không thuộc môn đã chọn' } },
    } satisfies Partial<AppError>);
  });

  it('refuses the center layer for a user outside any center', async () => {
    const { service } = harness();

    await expect(
      service.createQuestion(mcqQuestionInput({ ownershipLayer: 'center' }), teacherActor),
    ).rejects.toMatchObject({
      details: { fieldErrors: { ownershipLayer: 'Tài khoản chưa thuộc trung tâm nào' } },
    });
  });

  it("answers 404 for another teacher's personal question, never revealing it exists", async () => {
    const { service } = harness();
    const { id } = await service.createQuestion(mcqQuestionInput(), teacherActor);

    await expect(service.getQuestion(id, otherTeacherActor)).rejects.toMatchObject({
      code: ERROR_CODES.NOT_FOUND,
      status: 404,
    });
    await expect(
      service.updateQuestion(id, mcqQuestionInput({ stem: 'Sửa' }), otherTeacherActor),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('answers 403 when a reader may see a question but not edit it', async () => {
    const { service, questions, audits } = harness();
    const { id } = await service.createQuestion(mcqQuestionInput(), teacherActor);
    const stored = questions.rows.get(id)!;
    questions.rows.set(id, { ...stored, ownershipLayer: 'system', status: 'approved' });

    await expect(
      service.updateQuestion(id, mcqQuestionInput({ stem: 'Sửa' }), otherTeacherActor),
    ).rejects.toMatchObject({ code: ERROR_CODES.AUTH_FORBIDDEN, status: 403 });
    await expect(
      service.updateQuestion(
        id,
        mcqQuestionInput({ stem: 'Reviewer sửa', ownershipLayer: 'system' }),
        reviewerActor,
      ),
    ).resolves.toMatchObject({ stem: 'Reviewer sửa', status: 'approved' });
    expect(audits.map((entry) => entry.actionCode)).toEqual(['bank.question.update']);
  });

  it('lets the author move a returned system draft back to personal, auditing the layer change', async () => {
    const { service, questions, audits } = harness();
    const { id } = await service.createQuestion(mcqQuestionInput(), teacherActor);
    questions.rows.set(id, { ...questions.rows.get(id)!, ownershipLayer: 'system' });

    await expect(
      service.updateQuestion(id, mcqQuestionInput({ ownershipLayer: 'personal' }), teacherActor),
    ).resolves.toMatchObject({ ownershipLayer: 'personal' });
    expect(audits).toMatchObject([
      {
        actionCode: 'bank.question.ownership_change',
        before: { ownershipLayer: 'system' },
        after: { ownershipLayer: 'personal' },
      },
    ]);
  });

  it('refuses taking an approved system question out of the system layer', async () => {
    const { service, questions } = harness();
    const { id } = await service.createQuestion(mcqQuestionInput(), teacherActor);
    questions.rows.set(id, { ...questions.rows.get(id)!, ownershipLayer: 'system', status: 'approved' });

    await expect(
      service.updateQuestion(id, mcqQuestionInput({ ownershipLayer: 'personal' }), reviewerActor),
    ).rejects.toMatchObject({ details: { fieldErrors: { ownershipLayer: expect.any(String) } } });
  });

  it('finds readable questions with the same normalized stem, excluding the one being edited', async () => {
    const { service } = harness();
    const first = await service.createQuestion(mcqQuestionInput({ stem: 'Tính  đạo hàm' }), teacherActor);
    const second = await service.createQuestion(mcqQuestionInput({ stem: 'tính đạo HÀM' }), teacherActor);
    await service.createQuestion(mcqQuestionInput({ stem: 'Tính đạo hàm' }), otherTeacherActor);

    const found = await service.findDuplicates(
      { stem: 'TÍNH đạo hàm', excludeId: first.id },
      teacherActor,
    );

    expect(found.items.map((item) => item.id)).toEqual([second.id]);
  });

  it('lists only questions inside the read scope', async () => {
    const { service } = harness();
    await service.createQuestion(mcqQuestionInput(), teacherActor);
    await service.createQuestion(mcqQuestionInput(), otherTeacherActor);

    const page = await service.listQuestions({ page: 1, pageSize: 20 }, teacherActor);

    expect(page.total).toBe(1);
    expect(page.items[0]).toMatchObject({ isMine: true });
  });

  it('keeps a true/false group as one question and refuses switching its format on update', async () => {
    const { service, questions } = harness();
    const created = await service.createQuestion(trueFalseQuestionInput(), teacherActor);

    expect(questions.rows.get(created.id)?.items).toHaveLength(4);
    expect((await service.listQuestions({ page: 1, pageSize: 20 }, teacherActor)).total).toBe(1);
    await expect(
      service.updateQuestion(created.id, mcqQuestionInput(), teacherActor),
    ).rejects.toMatchObject({
      code: ERROR_CODES.VALIDATION,
      details: { fieldErrors: { itemFormat: expect.any(String) } },
    });
    await expect(
      service.updateQuestion(created.id, trueFalseQuestionInput({ stem: 'Đề mới' }), teacherActor),
    ).resolves.toMatchObject({ itemFormat: 'TRUE_FALSE_GROUP', stem: 'Đề mới' });
  });

  it('attaches stem images and returns them with URLs; unknown images are a field error', async () => {
    const { service } = harness();

    const detail = await service.createQuestion(
      mcqQuestionInput({ stemImageIds: [STORED_IMAGE_ID] }),
      teacherActor,
    );

    expect(detail.stemImages).toEqual([
      { fileId: STORED_IMAGE_ID, url: `https://storage.test/${STORED_IMAGE_ID}` },
    ]);
    expect(detail.stemImageIds).toEqual([STORED_IMAGE_ID]);
    await expect(
      service.updateQuestion(
        detail.id,
        mcqQuestionInput({ stemImageIds: ['00000000-0000-4000-8000-0000000000f9'] }),
        teacherActor,
      ),
    ).rejects.toMatchObject({
      details: { fieldErrors: { stemImageIds: 'Ảnh không còn tồn tại. Tải ảnh lên lại.' } },
    });
    await expect(
      service.updateQuestion(detail.id, mcqQuestionInput({ stemImageIds: [] }), teacherActor),
    ).resolves.toMatchObject({ stemImages: [] });
  });

  it('soft-deletes a draft at the clock time', async () => {
    const { service, questions } = harness();
    const { id } = await service.createQuestion(mcqQuestionInput(), teacherActor);

    await service.deleteQuestion(id, teacherActor);

    expect(questions.rows.get(id)?.deletedAt).toEqual(now);
    await expect(service.getQuestion(id, teacherActor)).rejects.toMatchObject({ status: 404 });
  });
});

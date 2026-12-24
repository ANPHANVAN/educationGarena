import { describe, expect, it } from 'vitest';
import {
  APP_SETTING_KEYS,
  ITEM_FORMATS,
  OWNERSHIP_LAYERS,
  QUESTION_STATUSES,
  type OwnershipLayer,
  type QuestionStatus,
} from '@educational-arena/shared';
import type { AppSettingsPort } from '#modules/settings/ports/app-settings.port.js';
import type { QuestionDraft } from '../ports/question.repository.js';
import {
  MATH_CHILD_TOPIC_ID,
  MATH_SUBJECT_ID,
  MATH_TOPIC_2_ID,
  MATH_TOPIC_ID,
  fakeTaxonomy,
  otherTeacherActor,
  teacherActor,
} from '../testing/bank-test-fixtures.js';
import { InMemoryInventoryReader } from '../testing/in-memory-inventory.reader.js';
import { InMemoryQuestionRepository } from '../testing/in-memory-question.repository.js';
import { InventoryService } from './inventory.service.js';

function fakeSettings(stored: Record<string, unknown> = {}): AppSettingsPort {
  return {
    get: async <T>(key: string) => (stored[key] as T | undefined) ?? null,
    getOrDefault: async <T>(key: string, defaultValue: T) =>
      (stored[key] as T | undefined) ?? defaultValue,
    getStored: async () => ({ found: false }) as never,
    set: async () => undefined,
  };
}

type Seed = {
  topicIds?: string[];
  status?: QuestionStatus;
  ownershipLayer?: OwnershipLayer;
  createdById?: string;
  cognitiveLevel?: string;
  gradeCodes?: string[];
  deleted?: boolean;
};

function harness(settings: Record<string, unknown> = {}) {
  const questions = new InMemoryQuestionRepository();
  const service = new InventoryService(
    new InMemoryInventoryReader(questions),
    fakeSettings(settings),
    fakeTaxonomy(),
  );

  async function addQuestion(seed: Seed = {}) {
    const topicIds = seed.topicIds ?? [MATH_TOPIC_ID];
    const draft: QuestionDraft = {
      subjectId: MATH_SUBJECT_ID,
      primaryTopicId: topicIds[0]!,
      topicIds,
      gradeCodes: seed.gradeCodes ?? ['12'],
      itemFormat: ITEM_FORMATS.MCQ_SINGLE,
      answerType: null,
      cognitiveLevel: seed.cognitiveLevel ?? 'NB',
      ownershipLayer: seed.ownershipLayer ?? OWNERSHIP_LAYERS.SYSTEM,
      organizationId: null,
      competencyCode: null,
      stimulusId: null,
      stem: 'Câu',
      stemNormalized: 'câu',
      solution: null,
      yccd: null,
      items: [],
    };
    const id = await questions.create({
      ...draft,
      createdById: seed.createdById ?? 'author-1',
    });
    const row = questions.rows.get(id)!;
    row.status = seed.status ?? QUESTION_STATUSES.APPROVED;
    if (seed.deleted) row.deletedAt = new Date();
  }

  return { service, addQuestion };
}

const mcqNb = (topicId: string) => ({
  topicId,
  itemFormat: ITEM_FORMATS.MCQ_SINGLE,
  cognitiveLevel: 'NB',
});

describe('InventoryService', () => {
  it('counts approved live questions only, leaving out drafts, deleted and secret ones', async () => {
    const { service, addQuestion } = harness();
    await addQuestion();
    await addQuestion({ status: QUESTION_STATUSES.DRAFT });
    await addQuestion({ status: QUESTION_STATUSES.IN_REVIEW });
    await addQuestion({ deleted: true });
    await addQuestion({
      ownershipLayer: OWNERSHIP_LAYERS.SECRET,
      createdById: teacherActor.userId,
    });

    await expect(
      service.countByCells(
        MATH_SUBJECT_ID,
        [mcqNb(MATH_TOPIC_ID)],
        teacherActor,
      ),
    ).resolves.toEqual([1]);
  });

  it('counts own personal questions for their author only', async () => {
    const { service, addQuestion } = harness();
    await addQuestion({
      ownershipLayer: OWNERSHIP_LAYERS.PERSONAL,
      createdById: teacherActor.userId,
    });

    const cell = [mcqNb(MATH_TOPIC_ID)];
    await expect(
      service.countByCells(MATH_SUBJECT_ID, cell, teacherActor),
    ).resolves.toEqual([1]);
    await expect(
      service.countByCells(MATH_SUBJECT_ID, cell, otherTeacherActor),
    ).resolves.toEqual([0]);
  });

  it('counts secondary topics and rolls children up into the parent once per question', async () => {
    const { service, addQuestion } = harness();
    await addQuestion({ topicIds: [MATH_TOPIC_2_ID, MATH_CHILD_TOPIC_ID] });
    await addQuestion({ topicIds: [MATH_CHILD_TOPIC_ID, MATH_TOPIC_ID] });

    await expect(
      service.countByCells(
        MATH_SUBJECT_ID,
        [
          mcqNb(MATH_TOPIC_2_ID),
          mcqNb(MATH_CHILD_TOPIC_ID),
          mcqNb(MATH_TOPIC_ID),
        ],
        teacherActor,
      ),
    ).resolves.toEqual([1, 2, 2]);
  });

  it('splits by level and filters by grade and ownership layer', async () => {
    const { service, addQuestion } = harness();
    await addQuestion({ cognitiveLevel: 'NB', gradeCodes: ['11'] });
    await addQuestion({ cognitiveLevel: 'TH' });
    await addQuestion({
      ownershipLayer: OWNERSHIP_LAYERS.PERSONAL,
      createdById: teacherActor.userId,
    });

    const grid = await service.getGrid(
      {
        subjectId: MATH_SUBJECT_ID,
        gradeCode: '12',
        ownershipLayer: OWNERSHIP_LAYERS.SYSTEM,
      },
      teacherActor,
    );

    expect(grid.totalQuestions).toBe(1);
    expect(grid.cells).toEqual([
      {
        topicId: MATH_TOPIC_ID,
        itemFormat: ITEM_FORMATS.MCQ_SINGLE,
        cognitiveLevel: 'TH',
        count: 1,
      },
    ]);
  });

  it('reads the enough/short threshold from app settings', async () => {
    await expect(
      harness().service.getGrid({ subjectId: MATH_SUBJECT_ID }, teacherActor),
    ).resolves.toMatchObject({
      minPerCell: 5,
    });
    await expect(
      harness({
        [APP_SETTING_KEYS.BANK_INVENTORY_MIN_PER_CELL]: 8,
      }).service.getGrid({ subjectId: MATH_SUBJECT_ID }, teacherActor),
    ).resolves.toMatchObject({ minPerCell: 8 });
  });

  it('rejects an unknown subject with a field error', async () => {
    await expect(
      harness().service.getGrid(
        { subjectId: '00000000-0000-4000-8000-0000000000ff' },
        teacherActor,
      ),
    ).rejects.toMatchObject({
      status: 400,
      details: { fieldErrors: { subjectId: 'Môn không hợp lệ' } },
    });
  });
});

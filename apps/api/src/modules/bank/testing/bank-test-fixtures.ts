import { ITEM_FORMATS, type QuestionInput } from '@educational-arena/shared';
import type { AuditEntry, AuditPort } from '#modules/audit/ports/audit.port.js';
import type { FileService } from '#modules/files/file.service.js';
import type { AttachmentTarget } from '#modules/files/ports/file-object.repository.js';
import type { TransactionPort } from '#platform/database/transaction.port.js';
import type { TaxonomyService } from '#modules/taxonomy/taxonomy.service.js';
import { FakeClock } from '#platform/clock/fake-clock.js';
import type { BankActor } from '../bank-actor.js';
import { StimulusService } from '../stimuli/stimulus.service.js';
import type { InMemoryQuestionRepository } from './in-memory-question.repository.js';
import { InMemoryStimulusRepository } from './in-memory-stimulus.repository.js';

export const MATH_SUBJECT_ID = '00000000-0000-4000-8000-0000000000a1';
export const PHYSICS_SUBJECT_ID = '00000000-0000-4000-8000-0000000000a2';
export const MATH_TOPIC_ID = '00000000-0000-4000-8000-0000000000b1';
export const MATH_TOPIC_2_ID = '00000000-0000-4000-8000-0000000000b2';
export const PHYSICS_TOPIC_ID = '00000000-0000-4000-8000-0000000000b3';
/** Child of MATH_TOPIC_ID. */
export const MATH_CHILD_TOPIC_ID = '00000000-0000-4000-8000-0000000000b4';

export const teacherActor: BankActor = { userId: 'teacher-1', organizationId: null, canReview: false };
export const otherTeacherActor: BankActor = {
  userId: 'teacher-2',
  organizationId: null,
  canReview: false,
};
export const reviewerActor: BankActor = { userId: 'reviewer-1', organizationId: null, canReview: true };

/** Test helper: the slice of TaxonomyService the bank reads, backed by fixed fixtures. */
export function fakeTaxonomy(): TaxonomyService {
  const topics = [
    { id: MATH_TOPIC_ID, subjectId: MATH_SUBJECT_ID, parentId: null, code: 'm1', name: 'T1', depth: 1 },
    { id: MATH_TOPIC_2_ID, subjectId: MATH_SUBJECT_ID, parentId: null, code: 'm2', name: 'T2', depth: 1 },
    {
      id: MATH_CHILD_TOPIC_ID,
      subjectId: MATH_SUBJECT_ID,
      parentId: MATH_TOPIC_ID,
      code: 'm1c',
      name: 'T1 › C',
      depth: 2,
    },
    {
      id: PHYSICS_TOPIC_ID,
      subjectId: PHYSICS_SUBJECT_ID,
      parentId: null,
      code: 'p1',
      name: 'P1',
      depth: 1,
    },
  ];
  return {
    listSubjects: async () =>
      [MATH_SUBJECT_ID, PHYSICS_SUBJECT_ID].map((id) => ({
        id,
        topics: topics.filter((topic) => topic.subjectId === id),
      })),
    listTopicsByIds: async (topicIds: readonly string[]) =>
      topics.filter((topic) => topicIds.includes(topic.id)),
    listClassificationLookups: async () => ({
      itemFormats: Object.values(ITEM_FORMATS).map((code) => ({ code, name: code })),
      cognitiveLevels: ['NB', 'TH', 'VD', 'VDC'].map((code) => ({ code, name: code })),
      gradeLevels: ['10', '11', '12'].map((code) => ({ code, name: code })),
      ownershipLayers: [],
      competencies: [{ code: 'TD', name: 'TD' }],
    }),
  } as unknown as TaxonomyService;
}

export const passThroughTx: TransactionPort = { run: (work) => work() };

/** Test helper: the slice of FileService the bank uses; `knownFileIds` are the stored files. */
export function fakeFiles(knownFileIds: readonly string[] = []): FileService {
  const attachments = new Map<string, string[]>();
  const keyOf = (target: AttachmentTarget) => `${target.entityType}:${target.entityId}:${target.role}`;
  return {
    findUnknownFileIds: async (fileIds: readonly string[]) =>
      fileIds.filter((fileId) => !knownFileIds.includes(fileId)),
    replaceAttachments: async (target: AttachmentTarget, fileIds: readonly string[]) => {
      attachments.set(keyOf(target), [...fileIds]);
    },
    listAttachedFileIds: async (target: AttachmentTarget) => attachments.get(keyOf(target)) ?? [],
    presignImages: async (fileIds: readonly string[]) =>
      fileIds.map((fileId) => ({ fileId, url: `https://storage.test/${fileId}` })),
  } as unknown as FileService;
}

/** Test helper: AuditPort that keeps every entry for assertions. */
export function recordingAudit(): { audit: AuditPort; audits: AuditEntry[] } {
  const audits: AuditEntry[] = [];
  return {
    audits,
    audit: {
      record: async (entry) => {
        audits.push(entry);
      },
    },
  };
}

export function mcqQuestionInput(overrides: Partial<QuestionInput> = {}): QuestionInput {
  return {
    itemFormat: ITEM_FORMATS.MCQ_SINGLE,
    subjectId: MATH_SUBJECT_ID,
    primaryTopicId: MATH_TOPIC_ID,
    secondaryTopicIds: [],
    gradeCodes: ['12'],
    cognitiveLevel: 'NB',
    ownershipLayer: 'personal',
    competencyCode: null,
    stem: 'Đạo hàm của $y = x^2$ là',
    stemImageIds: [],
    stimulusId: null,
    solution: null,
    yccd: null,
    choices: [
      { label: 'A', content: '$2x$', isCorrect: true },
      { label: 'B', content: '$x$', isCorrect: false },
      { label: 'C', content: '$x^2$', isCorrect: false },
      { label: 'D', content: '$2$', isCorrect: false },
    ],
    ...overrides,
  } as QuestionInput;
}

export function shortAnswerQuestionInput(overrides: Record<string, unknown> = {}): QuestionInput {
  return {
    ...mcqQuestionInput(),
    choices: undefined,
    itemFormat: ITEM_FORMATS.SHORT_ANSWER,
    stem: 'Tính $\\int_0^1 x\\,dx$ (ghi kết quả dạng số thập phân).',
    answerType: 'number',
    acceptedAnswers: [{ value: '0,5', aliases: ['1/2'] }],
    ...overrides,
  } as unknown as QuestionInput;
}

export function trueFalseQuestionInput(overrides: Record<string, unknown> = {}): QuestionInput {
  return {
    ...mcqQuestionInput(),
    choices: undefined,
    itemFormat: ITEM_FORMATS.TRUE_FALSE_GROUP,
    cognitiveLevel: 'TH',
    stem: 'Cho hàm số $f(x) = x^3 - 3x$. Xét tính đúng sai của các mệnh đề sau.',
    ideas: [
      { stemIdea: "$f'(x) = 3x^2 - 3$", correctTf: true, explanation: null },
      { stemIdea: 'Hàm số đồng biến trên $\\mathbb{R}$', correctTf: false, explanation: null },
      { stemIdea: 'Cực đại tại $x = -1$', correctTf: true, explanation: "$f'$ đổi dấu" },
      { stemIdea: 'Giá trị cực tiểu bằng $2$', correctTf: false, explanation: null },
    ],
    ...overrides,
  } as unknown as QuestionInput;
}

/** Test helper: the bank services over in-memory repositories sharing one question store. */
export function stimulusServiceFor(
  questions: InMemoryQuestionRepository,
  files: FileService = fakeFiles(),
): { stimuli: InMemoryStimulusRepository; stimulusService: StimulusService } {
  const stimuli = new InMemoryStimulusRepository(questions);
  const stimulusService = new StimulusService(
    stimuli,
    passThroughTx,
    new FakeClock(new Date('2026-12-22T00:00:00.000Z')),
    fakeTaxonomy(),
    files,
  );
  return { stimuli, stimulusService };
}

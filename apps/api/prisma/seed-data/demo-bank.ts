import type { PrismaClient } from '@prisma/client';
import {
  ANSWER_TYPES,
  BUNDLE_POLICIES,
  ITEM_FORMATS,
  normalizeShortAnswer,
  OWNERSHIP_LAYERS,
  QUESTION_STATUSES,
  type AnswerType,
} from '@educational-arena/shared';
import { normalizeStem } from '../../src/modules/bank/questions/stem-normalizer.js';

type DemoContent =
  | { format: 'mcq'; choices: { content: string; isCorrect: boolean }[] }
  | { format: 'true_false'; ideas: { stemIdea: string; correctTf: boolean }[] }
  | { format: 'short_answer'; answerType: AnswerType; value: string };

type DemoQuestion = {
  /** Fixed id so re-seeding skips questions already present. */
  id: string;
  topicCode: string;
  gradeCode: string;
  cognitiveLevel: 'NB' | 'TH' | 'VD' | 'VDC';
  stem: string;
  stimulusId?: string;
  solution?: string;
  content: DemoContent;
};

const WATER_TANK_STIMULUS = {
  id: '5e000000-0000-4000-8000-000000000001',
  content:
    'Một xưởng làm bể nước không nắp dạng hình hộp chữ nhật, đáy là hình vuông cạnh $x$ (m), thể tích $4\\,m^3$. ' +
    'Chi phí làm mỗi $m^2$ đáy và thành bể đều là $500\\,000$ đồng.',
};

const STIMULUS_QUESTIONS: DemoQuestion[] = [
  {
    id: '5e000000-0000-4000-8000-000000000101',
    topicCode: 'm12_khao_sat_ham_so__thuc_te',
    gradeCode: '12',
    cognitiveLevel: 'TH',
    stem: 'Diện tích cần làm (đáy và bốn mặt bên) theo $x$ là',
    stimulusId: WATER_TANK_STIMULUS.id,
    solution:
      'Chiều cao $h = \\dfrac{4}{x^2}$ nên $S = x^2 + 4xh = x^2 + \\dfrac{16}{x}$.',
    content: {
      format: 'mcq',
      choices: [
        { content: '$S(x) = x^2 + \\dfrac{16}{x}$', isCorrect: true },
        { content: '$S(x) = x^2 + \\dfrac{8}{x}$', isCorrect: false },
        { content: '$S(x) = 2x^2 + \\dfrac{16}{x}$', isCorrect: false },
        { content: '$S(x) = x^2 + 16x$', isCorrect: false },
      ],
    },
  },
  {
    id: '5e000000-0000-4000-8000-000000000102',
    topicCode: 'm12_khao_sat_ham_so__thuc_te',
    gradeCode: '12',
    cognitiveLevel: 'VD',
    stem: 'Xét tính đúng sai của các mệnh đề sau về chi phí làm bể.',
    stimulusId: WATER_TANK_STIMULUS.id,
    content: {
      format: 'true_false',
      ideas: [
        {
          stemIdea: 'Chiều cao bể là $h = \\dfrac{4}{x^2}$ (m).',
          correctTf: true,
        },
        { stemIdea: "$S'(x) = 2x - \\dfrac{16}{x^2}$.", correctTf: true },
        {
          stemIdea: 'Diện tích cần làm nhỏ nhất bằng $16\\,m^2$.',
          correctTf: false,
        },
        { stemIdea: 'Chi phí thấp nhất là $6$ triệu đồng.', correctTf: true },
      ],
    },
  },
  {
    id: '5e000000-0000-4000-8000-000000000103',
    topicCode: 'm12_khao_sat_ham_so__thuc_te',
    gradeCode: '12',
    cognitiveLevel: 'VD',
    stem: 'Cạnh đáy $x$ bằng bao nhiêu mét thì chi phí làm bể thấp nhất?',
    stimulusId: WATER_TANK_STIMULUS.id,
    solution: "$S'(x) = 0 \\iff x^3 = 8 \\iff x = 2$.",
    content: {
      format: 'short_answer',
      answerType: ANSWER_TYPES.NUMBER,
      value: '2',
    },
  },
];

const CHOICE_LABELS = ['A', 'B', 'C', 'D'];

function toStoredContent(content: DemoContent) {
  switch (content.format) {
    case 'mcq':
      return {
        itemFormatCode: ITEM_FORMATS.MCQ_SINGLE,
        answerType: null,
        items: [
          {
            position: 1,
            choices: {
              create: content.choices.map((choice, index) => ({
                label: CHOICE_LABELS[index]!,
                content: choice.content,
                isCorrect: choice.isCorrect,
                position: index + 1,
              })),
            },
          },
        ],
      };
    case 'true_false':
      return {
        itemFormatCode: ITEM_FORMATS.TRUE_FALSE_GROUP,
        answerType: null,
        items: content.ideas.map((idea, index) => ({
          position: index + 1,
          stemIdea: idea.stemIdea,
          correctTf: idea.correctTf,
        })),
      };
    case 'short_answer':
      return {
        itemFormatCode: ITEM_FORMATS.SHORT_ANSWER,
        answerType: content.answerType,
        items: [
          {
            position: 1,
            acceptedAnswers: {
              create: [
                {
                  valueNormalized: normalizeShortAnswer(
                    content.value,
                    content.answerType,
                  ),
                  aliases: [],
                },
              ],
            },
          },
        ],
      };
  }
}

async function seedDemoQuestion(
  prisma: PrismaClient,
  question: DemoQuestion,
  context: {
    subjectId: string;
    authorId: string;
    topicIdByCode: Map<string, string>;
  },
) {
  const exists = await prisma.question.findUnique({
    where: { id: question.id },
    select: { id: true },
  });
  if (exists) return;
  const topicId = context.topicIdByCode.get(question.topicCode);
  if (!topicId)
    throw new Error(`Missing topic ${question.topicCode} for demo question`);
  const { items, ...format } = toStoredContent(question.content);
  await prisma.question.create({
    data: {
      id: question.id,
      subjectId: context.subjectId,
      primaryTopicId: topicId,
      ...format,
      cognitiveLevelCode: question.cognitiveLevel,
      ownershipLayerCode: OWNERSHIP_LAYERS.PERSONAL,
      status: QUESTION_STATUSES.APPROVED,
      stimulusId: question.stimulusId ?? null,
      stem: question.stem,
      stemNormalized: normalizeStem(question.stem),
      solution: question.solution ?? null,
      createdById: context.authorId,
      items: { create: items },
      topics: { create: [{ topicId, isPrimary: true }] },
      grades: { create: [{ gradeCode: question.gradeCode }] },
    },
  });
}

/** Demo bank for the demo teacher: approved personal questions, idempotent by fixed ids. */
export async function seedDemoBank(
  prisma: PrismaClient,
  context: { subjectId: string; authorId: string },
) {
  const topics = await prisma.topic.findMany({
    where: { subjectId: context.subjectId },
    select: { id: true, code: true },
  });
  const topicIdByCode = new Map(topics.map((topic) => [topic.code, topic.id]));

  await prisma.stimulus.upsert({
    where: { id: WATER_TANK_STIMULUS.id },
    update: {},
    create: {
      id: WATER_TANK_STIMULUS.id,
      subjectId: context.subjectId,
      content: WATER_TANK_STIMULUS.content,
      bundlePolicy: BUNDLE_POLICIES.ATOMIC,
      createdById: context.authorId,
    },
  });

  for (const question of STIMULUS_QUESTIONS) {
    await seedDemoQuestion(prisma, question, { ...context, topicIdByCode });
  }
}

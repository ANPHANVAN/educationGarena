import type { PrismaClient } from '@prisma/client';
import {
  ANSWER_TYPES,
  BUNDLE_POLICIES,
  ITEM_FORMATS,
  normalizeShortAnswer,
  OWNERSHIP_LAYERS,
  QUESTION_STATUSES,
} from '@educational-arena/shared';
import { normalizeStem } from '../../src/modules/bank/questions/stem-normalizer.js';
import {
  demoId,
  MATH_DEMO_QUESTIONS,
  type DemoContent,
  type DemoQuestion,
} from './math-questions.js';

const WATER_TANK_STIMULUS = {
  id: demoId(1),
  content:
    'Một xưởng làm bể nước không nắp dạng hình hộp chữ nhật, đáy là hình vuông cạnh $x$ (m), thể tích $4\\,m^3$. ' +
    'Chi phí làm mỗi $m^2$ đáy và thành bể đều là $500\\,000$ đồng.',
};

const STIMULUS_QUESTIONS: DemoQuestion[] = [
  {
    id: demoId(101),
    topicCode: 'm12_khao_sat_ham_so__thuc_te',
    gradeCode: '12',
    cognitiveLevel: 'TH',
    stem: 'Diện tích cần làm (đáy và bốn mặt bên) theo $x$ là',
    stimulusId: WATER_TANK_STIMULUS.id,
    solution:
      'Chiều cao $h = \\dfrac{4}{x^2}$ nên $S = x^2 + 4xh = x^2 + \\dfrac{16}{x}$.',
    content: {
      format: 'mcq',
      correct: '$S(x) = x^2 + \\dfrac{16}{x}$',
      distractors: [
        '$S(x) = x^2 + \\dfrac{8}{x}$',
        '$S(x) = 2x^2 + \\dfrac{16}{x}$',
        '$S(x) = x^2 + 16x$',
      ],
    },
  },
  {
    id: demoId(102),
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
    id: demoId(103),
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

/** Spreads the correct choice over A–D, stable per question id. */
function correctPosition(questionId: string): number {
  return (
    [...questionId].reduce((sum, char) => sum + char.charCodeAt(0), 0) %
    CHOICE_LABELS.length
  );
}

function toStoredContent(questionId: string, content: DemoContent) {
  switch (content.format) {
    case 'mcq': {
      const choices = [...content.distractors];
      choices.splice(correctPosition(questionId), 0, content.correct);
      return {
        itemFormatCode: ITEM_FORMATS.MCQ_SINGLE,
        answerType: null,
        items: [
          {
            position: 1,
            choices: {
              create: choices.map((choice, index) => ({
                label: CHOICE_LABELS[index]!,
                content: choice,
                isCorrect: choice === content.correct,
                position: index + 1,
              })),
            },
          },
        ],
      };
    }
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

type SeedContext = {
  subjectId: string;
  authorId: string;
  reviewerId: string;
  topicIdByCode: Map<string, string>;
};

/** Approved system question; an existing row keeps its content and only gets the demo status back. */
async function seedDemoQuestion(
  prisma: PrismaClient,
  question: DemoQuestion,
  context: SeedContext,
) {
  const published = {
    ownershipLayerCode: OWNERSHIP_LAYERS.SYSTEM,
    status: QUESTION_STATUSES.APPROVED,
    organizationId: null,
    reviewedById: context.reviewerId,
    reviewedAt: new Date(),
  };
  const exists = await prisma.question.findUnique({
    where: { id: question.id },
    select: { id: true },
  });
  if (exists) {
    await prisma.question.update({
      where: { id: question.id },
      data: published,
    });
    return;
  }
  const topicId = context.topicIdByCode.get(question.topicCode);
  if (!topicId)
    throw new Error(`Missing topic ${question.topicCode} for demo question`);
  const { items, ...format } = toStoredContent(question.id, question.content);
  await prisma.question.create({
    data: {
      id: question.id,
      subjectId: context.subjectId,
      primaryTopicId: topicId,
      ...format,
      ...published,
      cognitiveLevelCode: question.cognitiveLevel,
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

/** Demo Toán bank in the system layer, idempotent by fixed ids. Returns how many questions it holds. */
export async function seedDemoBank(
  prisma: PrismaClient,
  context: Omit<SeedContext, 'topicIdByCode'>,
): Promise<number> {
  const topics = await prisma.topic.findMany({
    where: { subjectId: context.subjectId },
    select: { id: true, code: true },
  });
  const seedContext = {
    ...context,
    topicIdByCode: new Map(topics.map((topic) => [topic.code, topic.id])),
  };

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

  const questions = [...STIMULUS_QUESTIONS, ...MATH_DEMO_QUESTIONS];
  for (const question of questions) {
    await seedDemoQuestion(prisma, question, seedContext);
  }
  return questions.length;
}

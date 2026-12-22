import { ANSWER_TYPES, type AnswerType } from '@educational-arena/shared';

export type DemoContent =
  | { format: 'mcq'; correct: string; distractors: string[] }
  | { format: 'true_false'; ideas: { stemIdea: string; correctTf: boolean }[] }
  | { format: 'short_answer'; answerType: AnswerType; value: string };

export type DemoQuestion = {
  /** Fixed id so re-seeding never duplicates a question. */
  id: string;
  topicCode: string;
  gradeCode: string;
  cognitiveLevel: 'NB' | 'TH' | 'VD' | 'VDC';
  stem: string;
  stimulusId?: string;
  solution?: string;
  content: DemoContent;
};

export function demoId(n: number): string {
  return `5e000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
}

const ANTIDERIVATIVE = 'm12_nguyen_ham_tich_phan__nguyen_ham';
const VECTORS = 'm12_oxyz__vecto';

/** Three distinct wrong answers, none equal to the correct one. */
function mcq(correct: string, candidates: string[]): DemoContent {
  const distractors = [...new Set(candidates)]
    .filter((candidate) => candidate !== correct)
    .slice(0, 3);
  if (distractors.length < 3)
    throw new Error(`Not enough distractors for ${correct}`);
  return { format: 'mcq', correct, distractors };
}

const point = (x: number, y: number, z: number) => `(${x}; ${y}; ${z})`;
const math = (text: string) => `$${text}$`;

function antiderivativeQuestions(): DemoQuestion[] {
  const base = { topicCode: ANTIDERIVATIVE, gradeCode: '12' };
  const recognise = [2, 3, 4, 5, 6, 7].map((n, index): DemoQuestion => ({
    ...base,
    id: demoId(1001 + index),
    cognitiveLevel: 'NB',
    stem: `Họ nguyên hàm của hàm số $f(x) = x^{${n}}$ là`,
    content: mcq(math(`\\dfrac{x^{${n + 1}}}{${n + 1}} + C`), [
      math(`${n}x^{${n - 1}} + C`),
      math(`x^{${n + 1}} + C`),
      math(`\\dfrac{x^{${n}}}{${n}} + C`),
    ]),
  }));
  const understand = [
    [2, 1],
    [4, 3],
    [6, 5],
    [8, 7],
    [10, 9],
    [12, 11],
  ].map(([a, b], index): DemoQuestion => {
    const square = a === 2 ? 'x^2' : `${a! / 2}x^2`;
    return {
      ...base,
      id: demoId(1101 + index),
      cognitiveLevel: 'TH',
      stem: `Họ nguyên hàm của hàm số $f(x) = ${a}x + ${b}$ là`,
      content: mcq(math(`${square} + ${b}x + C`), [
        math(`${a}x^2 + ${b}x + C`),
        math(`${square} + C`),
        math(`${square} + ${b} + C`),
      ]),
    };
  });
  const apply = [2, 3, 4, 5, 6, 7].map((k, index): DemoQuestion => ({
    ...base,
    id: demoId(1201 + index),
    cognitiveLevel: 'VD',
    stem: `Tích phân $\\displaystyle\\int_0^{${k}} (3x^2 + 1)\\,dx$ bằng`,
    solution: `$\\displaystyle\\int_0^{${k}} (3x^2 + 1)\\,dx = \\left[x^3 + x\\right]_0^{${k}} = ${k ** 3 + k}$.`,
    content: mcq(math(`${k ** 3 + k}`), [
      math(`${k ** 3}`),
      math(`${3 * k ** 3 + k}`),
      math(`${k ** 2 + k}`),
    ]),
  }));
  return [...recognise, ...understand, ...apply];
}

function vectorQuestions(): DemoQuestion[] {
  const base = { topicCode: VECTORS, gradeCode: '12' };
  const recognise = [
    [1, 3, -2],
    [3, -1, 4],
    [-2, 5, 1],
    [4, 1, -3],
    [5, -2, 3],
    [-3, 4, 5],
  ].map(([a, b, c], index): DemoQuestion => ({
    ...base,
    id: demoId(2001 + index),
    cognitiveLevel: 'NB',
    stem: `Trong không gian $Oxyz$, cho $\\vec{u} = ${point(a!, b!, c!)}$. Tọa độ của vectơ $2\\vec{u}$ là`,
    content: mcq(math(point(2 * a!, 2 * b!, 2 * c!)), [
      math(point(a! + 2, b! + 2, c! + 2)),
      math(point(2 * a!, 2 * b!, c!)),
      math(point(a!, b!, 2 * c!)),
    ]),
  }));
  const understand = [
    [1, 2, 3, 4, -1, 5],
    [2, -1, 0, 5, 3, -2],
    [-1, 4, 2, 3, 1, 6],
    [0, 3, -2, 2, -1, 1],
    [3, 0, 1, -1, 2, 4],
    [-2, -3, 4, 1, 2, -1],
  ].map(([a1, a2, a3, b1, b2, b3], index): DemoQuestion => {
    const [x1, y1, z1, x2, y2, z2] = [a1!, a2!, a3!, b1!, b2!, b3!];
    return {
      ...base,
      id: demoId(2101 + index),
      cognitiveLevel: 'TH',
      stem:
        `Trong không gian $Oxyz$, cho hai điểm $A${point(x1, y1, z1)}$ và $B${point(x2, y2, z2)}$. ` +
        'Tọa độ của vectơ $\\overrightarrow{AB}$ là',
      content: mcq(math(point(x2 - x1, y2 - y1, z2 - z1)), [
        math(point(x1 - x2, y1 - y2, z1 - z2)),
        math(point(x1 + x2, y1 + y2, z1 + z2)),
        math(point(x2 - x1, y2 - y1, z1 - z2)),
        math(point(x2 - x1, y1 - y2, z2 - z1)),
      ]),
    };
  });
  const apply = [
    [2, 1, 1],
    [-1, 3, 2],
    [3, -1, 2],
    [1, 2, -3],
    [-2, 1, 3],
    [4, -1, 1],
  ].map(([m, q, r], index): DemoQuestion => {
    const p = -m! * q! - 2 * r!;
    return {
      ...base,
      id: demoId(2201 + index),
      cognitiveLevel: 'VD',
      stem:
        `Trong không gian $Oxyz$, cho $\\vec{u} = (1; m; 2)$ và $\\vec{v} = ${point(p, q!, r!)}$. ` +
        'Giá trị của $m$ để $\\vec{u} \\perp \\vec{v}$ là',
      solution: `$\\vec{u} \\cdot \\vec{v} = ${p} + ${q}m + ${2 * r!} = 0 \\iff m = ${m}$.`,
      content: mcq(
        math(`m = ${m}`),
        [-m!, m! + 1, m! - 1, 2 * m!].map((value) => math(`m = ${value}`)),
      ),
    };
  });
  return [...recognise, ...understand, ...apply];
}

const OTHER_FORMATS: DemoQuestion[] = [
  {
    id: demoId(3001),
    topicCode: ANTIDERIVATIVE,
    gradeCode: '12',
    cognitiveLevel: 'TH',
    stem: 'Cho hàm số $f(x) = 3x^2 - 4x + 1$. Xét tính đúng sai của các mệnh đề sau.',
    content: {
      format: 'true_false',
      ideas: [
        {
          stemIdea: '$\\int f(x)\\,dx = x^3 - 2x^2 + x + C$.',
          correctTf: true,
        },
        {
          stemIdea: '$\\displaystyle\\int_0^1 f(x)\\,dx = 0$.',
          correctTf: true,
        },
        {
          stemIdea: '$\\displaystyle\\int_1^2 f(x)\\,dx = 1$.',
          correctTf: false,
        },
        {
          stemIdea:
            'Nguyên hàm $F(x)$ của $f(x)$ thỏa $F(0) = 2$ là $F(x) = x^3 - 2x^2 + x + 2$.',
          correctTf: true,
        },
      ],
    },
  },
  {
    id: demoId(3002),
    topicCode: VECTORS,
    gradeCode: '12',
    cognitiveLevel: 'TH',
    stem: 'Trong không gian $Oxyz$, cho $A(1; 2; -1)$ và $B(3; 0; 1)$. Xét tính đúng sai của các mệnh đề sau.',
    content: {
      format: 'true_false',
      ideas: [
        { stemIdea: '$\\overrightarrow{AB} = (2; -2; 2)$.', correctTf: true },
        { stemIdea: '$AB = 2\\sqrt{3}$.', correctTf: true },
        {
          stemIdea: 'Trung điểm của đoạn $AB$ là $I(2; 1; 0)$.',
          correctTf: true,
        },
        {
          stemIdea:
            '$\\overrightarrow{AB}$ cùng phương với $\\vec{w} = (1; 1; 1)$.',
          correctTf: false,
        },
      ],
    },
  },
  {
    id: demoId(3101),
    topicCode: ANTIDERIVATIVE,
    gradeCode: '12',
    cognitiveLevel: 'VD',
    stem: 'Tính $\\displaystyle\\int_0^{2} (2x + 3)\\,dx$.',
    solution: '$\\left[x^2 + 3x\\right]_0^2 = 10$.',
    content: {
      format: 'short_answer',
      answerType: ANSWER_TYPES.NUMBER,
      value: '10',
    },
  },
  {
    id: demoId(3102),
    topicCode: VECTORS,
    gradeCode: '12',
    cognitiveLevel: 'TH',
    stem: 'Trong không gian $Oxyz$, cho $A(1; 0; 2)$ và $B(3; 2; 3)$. Tính độ dài đoạn $AB$.',
    solution:
      '$\\overrightarrow{AB} = (2; 2; 1)$ nên $AB = \\sqrt{4 + 4 + 1} = 3$.',
    content: {
      format: 'short_answer',
      answerType: ANSWER_TYPES.NUMBER,
      value: '3',
    },
  },
];

/** Enough for an M4 demo matrix: 2 topics × 3 levels × 6 MCQ, plus a few Đ/S and short answers. */
export const MATH_DEMO_QUESTIONS: DemoQuestion[] = [
  ...antiderivativeQuestions(),
  ...vectorQuestions(),
  ...OTHER_FORMATS,
];

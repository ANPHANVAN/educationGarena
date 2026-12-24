import { describe, expect, it } from 'vitest';
import { ITEM_FORMATS } from './constants.js';
import { questionInputSchema } from './question.js';

const metadata = {
  subjectId: '00000000-0000-4000-8000-000000000001',
  primaryTopicId: '00000000-0000-4000-8000-000000000002',
  gradeCodes: ['12'],
  cognitiveLevel: 'TH',
  stem: 'Cho hàm số $f(x) = x^3 - 3x$. Xét tính đúng sai của các mệnh đề sau.',
};

const fourIdeas = [
  { stemIdea: "$f'(x) = 3x^2 - 3$", correctTf: true },
  { stemIdea: 'Hàm số đồng biến trên $\\mathbb{R}$', correctTf: false },
  { stemIdea: 'Hàm số đạt cực đại tại $x = -1$', correctTf: true, explanation: "$f'$ đổi dấu + sang -" },
  { stemIdea: 'Giá trị cực tiểu bằng $2$', correctTf: false },
];

function issuesOf(input: unknown) {
  const parsed = questionInputSchema.safeParse(input);
  return parsed.success ? [] : parsed.error.issues.map((issue) => issue.path.join('.'));
}

describe('questionInputSchema (TRUE_FALSE_GROUP)', () => {
  it('accepts a common stem with exactly four ideas and fills optional explanations', () => {
    const parsed = questionInputSchema.parse({
      ...metadata,
      itemFormat: ITEM_FORMATS.TRUE_FALSE_GROUP,
      ideas: fourIdeas,
    });

    expect(parsed.itemFormat).toBe(ITEM_FORMATS.TRUE_FALSE_GROUP);
    expect(parsed).toMatchObject({ ideas: [{ explanation: null }, {}, {}, { explanation: null }] });
  });

  it('rejects three or five ideas', () => {
    const base = { ...metadata, itemFormat: ITEM_FORMATS.TRUE_FALSE_GROUP };
    expect(issuesOf({ ...base, ideas: fourIdeas.slice(0, 3) })).toEqual(['ideas']);
    expect(issuesOf({ ...base, ideas: [...fourIdeas, fourIdeas[0]] })).toEqual(['ideas']);
  });

  it('requires a true/false answer on every idea', () => {
    const ideas = fourIdeas.map((idea, index) => (index === 1 ? { ...idea, correctTf: null } : idea));
    expect(
      issuesOf({ ...metadata, itemFormat: ITEM_FORMATS.TRUE_FALSE_GROUP, ideas }),
    ).toEqual(['ideas.1.correctTf']);
  });

  it('refuses a cognitive level on an idea', () => {
    const ideas = fourIdeas.map((idea, index) =>
      index === 0 ? { ...idea, cognitiveLevel: 'VD' } : idea,
    );
    expect(
      issuesOf({ ...metadata, itemFormat: ITEM_FORMATS.TRUE_FALSE_GROUP, ideas }),
    ).toEqual(['ideas.0']);
  });
});

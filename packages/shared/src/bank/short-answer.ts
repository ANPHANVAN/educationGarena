/** Mirrors the Prisma `answer_type` enum. */
export const ANSWER_TYPES = {
  NUMBER: 'number',
  STRING: 'string',
  EXPRESSION: 'expression',
} as const;

export type AnswerType = (typeof ANSWER_TYPES)[keyof typeof ANSWER_TYPES];

/** One accepted answer as stored: value and aliases already normalized. */
export type StoredAcceptedAnswer = { valueNormalized: string; aliases: readonly string[] };

const DECIMAL_PATTERN = /^(-?)(\d*)(?:\.(\d*))?$/;

function collapseWhitespace(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/**
 * Canonical decimal on the string itself (no float parsing, no rounding):
 * `0,50` → `0.5`, `+007` → `7`, `2.0` → `2`, `-0` → `0`. Not a number → trimmed input.
 */
function normalizeNumber(raw: string): string {
  const trimmed = collapseWhitespace(raw);
  const compact = trimmed.replace(/\s+/g, '').replace(',', '.').replace(/^\+/, '');
  const match = DECIMAL_PATTERN.exec(compact);
  const [, sign = '', integerDigits = '', fractionDigits = ''] = match ?? [];
  if (!match || (integerDigits === '' && fractionDigits === '')) return trimmed;

  const integer = integerDigits.replace(/^0+/, '') || '0';
  const fraction = fractionDigits.replace(/0+$/, '');
  const unsigned = fraction ? `${integer}.${fraction}` : integer;
  return unsigned === '0' ? '0' : `${sign}${unsigned}`;
}

/** The single normalize rule shared by the form preview, the bank on save, and grading (M5). */
export function normalizeShortAnswer(raw: string, answerType: AnswerType): string {
  switch (answerType) {
    case ANSWER_TYPES.NUMBER:
      return normalizeNumber(raw);
    case ANSWER_TYPES.STRING:
      return collapseWhitespace(raw).toLocaleLowerCase('vi');
    case ANSWER_TYPES.EXPRESSION:
      return raw.replace(/\s+/g, '');
  }
}

/** Strict match: the normalized answer equals a stored value or alias; no tolerance. */
export function matchesShortAnswer(
  raw: string,
  answers: readonly StoredAcceptedAnswer[],
  answerType: AnswerType,
): boolean {
  const normalized = normalizeShortAnswer(raw, answerType);
  if (normalized === '') return false;
  return answers.some(
    (answer) => answer.valueNormalized === normalized || answer.aliases.includes(normalized),
  );
}

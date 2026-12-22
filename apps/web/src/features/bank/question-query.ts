import {
  QUESTION_PAGE_SIZE_DEFAULT,
  questionListQuerySchema,
  type QuestionListQuery,
} from '@educational-arena/shared';

type RawSearchParams = Record<string, string | string[] | undefined>;

/** Page URL → list query; an invalid filter falls back to "no filter" instead of erroring. */
export function toQuestionListQuery(searchParams: RawSearchParams): QuestionListQuery {
  const firstValues = Object.fromEntries(
    Object.entries(searchParams).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );
  const parsed = questionListQuerySchema.safeParse(firstValues);
  return parsed.success
    ? parsed.data
    : { page: 1, pageSize: QUESTION_PAGE_SIZE_DEFAULT };
}

/** `?key=value` for the set filters only; `''` when nothing is set. */
export function toQuestionSearch(query: Partial<QuestionListQuery>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === '') continue;
    if (key === 'page' && value === 1) continue;
    if (key === 'pageSize' && value === QUESTION_PAGE_SIZE_DEFAULT) continue;
    params.set(key, String(value));
  }
  const search = params.toString();
  return search ? `?${search}` : '';
}

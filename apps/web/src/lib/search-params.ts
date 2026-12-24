import { PAGE_SIZE_DEFAULT, pageQuerySchema, type PageQuery } from '@educational-arena/shared';

type RawSearchParams = Record<string, string | string[] | undefined>;

/** The `searchParams` prop Next passes to a page. */
export type PageSearchParams = Promise<RawSearchParams>;

export function firstSearchParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Page URL → `page`/`pageSize`; a malformed value falls back to the first page at the default size. */
export function toPageQuery(params: RawSearchParams): PageQuery {
  const parsed = pageQuerySchema.safeParse({
    page: firstSearchParam(params.page),
    pageSize: firstSearchParam(params.pageSize),
  });
  return parsed.success ? parsed.data : { page: 1, pageSize: PAGE_SIZE_DEFAULT };
}

/** `page`/`pageSize` params, leaving out defaults so URLs stay short. */
export function toPageSearchParams({ page, pageSize }: PageQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (page !== 1) params.set('page', String(page));
  if (pageSize !== PAGE_SIZE_DEFAULT) params.set('pageSize', String(pageSize));
  return params;
}

/** `?query` with the leading `?`, or `''` when there is nothing to add. */
export function toSearchSuffix(params: URLSearchParams): string {
  const search = params.toString();
  return search ? `?${search}` : '';
}

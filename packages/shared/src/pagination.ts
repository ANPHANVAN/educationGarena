import { z } from 'zod';

/** Sizes the list screens offer; the API accepts any size up to `PAGE_SIZE_MAX`. */
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export const PAGE_SIZE_DEFAULT = 20;
export const PAGE_SIZE_MAX = 100;

/** `page` + `pageSize` query params shared by every paginated list endpoint. */
export const pageQueryShape = {
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(PAGE_SIZE_MAX).default(PAGE_SIZE_DEFAULT),
};

export const pageQuerySchema = z.object(pageQueryShape);

export type PageQuery = z.output<typeof pageQuerySchema>;

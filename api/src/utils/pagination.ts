import type { QueryFilter as FilterQuery, Model, PopulateOptions, SortOrder } from 'mongoose';
import type { PageMeta } from './response.js';

export interface PaginateOptions {
  page?: unknown;
  limit?: unknown;
  sort?: string | Record<string, SortOrder>;
  select?: string;
  populate?: PopulateOptions | (string | PopulateOptions)[];
  maxLimit?: number;
}

export function parsePaging(page: unknown, limit: unknown, maxLimit = 100) {
  const p = Math.max(1, parseInt(String(page ?? 1), 10) || 1);
  const l = Math.min(maxLimit, Math.max(1, parseInt(String(limit ?? 12), 10) || 12));
  return { page: p, limit: l };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function paginate<T = any>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>,
  filter: FilterQuery<T> = {},
  opts: PaginateOptions = {},
): Promise<{ items: T[]; meta: PageMeta }> {
  const { page, limit } = parsePaging(opts.page, opts.limit, opts.maxLimit);
  let q = model
    .find(filter)
    .sort(opts.sort ?? { createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  if (opts.select) q = q.select(opts.select);
  if (opts.populate) q = q.populate(opts.populate as PopulateOptions);
  const [items, total] = await Promise.all([q.lean().exec(), model.countDocuments(filter)]);
  return {
    items: items as unknown as T[],
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

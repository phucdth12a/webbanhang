import slugify from 'slugify';
import type { Model } from 'mongoose';

export function toSlug(text: string): string {
  return slugify(text, { lower: true, strict: true, locale: 'vi' });
}

/** Sinh slug duy nhất trong model: trùng thì thêm -2, -3... */
export async function uniqueSlug(
  model: Model<any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  text: string,
  excludeId?: unknown,
): Promise<string> {
  const base = toSlug(text) || 'item';
  let slug = base;
  let i = 2;
  while (await model.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

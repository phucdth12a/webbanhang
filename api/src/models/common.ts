import { Schema } from 'mongoose';

export interface Seo {
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  canonical?: string;
  noindex?: boolean;
}

export const seoSchema = new Schema<Seo>(
  {
    metaTitle: String,
    metaDescription: String,
    ogImage: String,
    canonical: String,
    noindex: { type: Boolean, default: false },
  },
  { _id: false },
);

export type PublishStatus = 'draft' | 'published';
export const PUBLISH_STATUSES: PublishStatus[] = ['draft', 'published'];

/** Bỏ dấu tiếng Việt + lowercase, dùng cho tìm kiếm không dấu. */
export function removeDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

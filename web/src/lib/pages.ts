import type { Metadata } from 'next';
import { getPage } from '@/lib/api';
import { stripHtml } from '@/lib/utils';

export async function pageMetadata(slug: string, fallbackTitle: string): Promise<Metadata> {
  const p = (await getPage(slug))?.data;
  const url = `/${slug}/`;
  return {
    title: p?.seo?.metaTitle || `${p?.title || fallbackTitle} - Khử Tĩnh Điện Phú Nguyễn`,
    description: p?.seo?.metaDescription || stripHtml(p?.subtitle || p?.content),
    alternates: { canonical: p?.seo?.canonical || url },
    robots: p?.seo?.noindex ? { index: false } : undefined,
  };
}

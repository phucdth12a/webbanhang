import type { MetadataRoute } from 'next';
import { getCategories, getSitemapData } from '@/lib/api';
import { SITE_URL } from '@/lib/utils';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [data, cats] = await Promise.all([getSitemapData(), getCategories()]);
  const url = (p: string) => `${SITE_URL}${p}`;
  const d = (s?: string) => (s ? new Date(s) : undefined);

  const staticPages = ['/', '/cua-hang/', '/gioi-thieu/', '/ung-dung-giai-phap/', '/lien-he/', '/bao-gia/'].map((p) => ({
    url: url(p),
    changeFrequency: 'weekly' as const,
    priority: p === '/' ? 1 : 0.8,
  }));
  const known = new Set(['gioi-thieu', 'ung-dung-giai-phap', 'lien-he', 'bao-gia']);

  return [
    ...staticPages,
    ...(cats?.data ?? []).map((c) => ({ url: url(`/danh-muc-san-pham/${c.slug}/`), changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...(data?.data.categories ?? []).filter((c) => !(cats?.data ?? []).some((x) => x.slug === c.slug)).map((c) => ({ url: url(`/danh-muc-san-pham/${c.slug}/`), lastModified: d(c.updatedAt), priority: 0.7 })),
    ...(data?.data.products ?? []).map((p) => ({ url: url(`/san-pham/${p.slug}/`), lastModified: d(p.updatedAt), changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...(data?.data.pages ?? []).filter((p) => !known.has(p.slug)).map((p) => ({ url: url(`/${p.slug}/`), lastModified: d(p.updatedAt), priority: 0.5 })),
  ];
}

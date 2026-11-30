import type { ApiResponse, Application, Category, Faq, Page, PageMeta, Product, Review, SettingsPayload, HomeSection } from '@/types';

const SERVER_URL = process.env.API_URL_INTERNAL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
export const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

interface Opts {
  tags?: string[];
  revalidate?: number | false;
}

/** Fetch từ API ở server (Server Components). Ném lỗi nếu không thành công. */
export async function apiFetch<T>(path: string, opts: Opts = {}): Promise<ApiResponse<T>> {
  const res = await fetch(`${SERVER_URL}${path}`, {
    next: { revalidate: opts.revalidate ?? 300, tags: opts.tags },
  });
  if (res.status === 404) throw new NotFoundError(path);
  if (!res.ok) throw new Error(`API ${path} -> ${res.status}`);
  return res.json();
}

export class NotFoundError extends Error {}

/** Như apiFetch nhưng trả null khi 404 / lỗi mạng (để page tự quyết định notFound). */
export async function apiTry<T>(path: string, opts: Opts = {}): Promise<ApiResponse<T> | null> {
  try {
    return await apiFetch<T>(path, opts);
  } catch {
    return null;
  }
}

export const getSettings = () => apiTry<SettingsPayload>('/settings', { tags: ['settings'] });
export const getHome = () => apiTry<{ sections: HomeSection[]; totalProducts: number }>('/home', { tags: ['home'] });
export const getCategories = (flat = true) =>
  apiTry<Category[]>(`/categories${flat ? '?flat=true' : ''}`, { tags: ['categories'] });
export const getCategory = (slug: string) =>
  apiTry<Category & { children: Category[] }>(`/categories/${slug}`, { tags: ['categories'] });
export const getProducts = (query: Record<string, string | number | undefined>) => {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== '') qs.set(k, String(v));
  return apiTry<Product[]>(`/products?${qs}`, { tags: ['products'] });
};
export const getProduct = (slug: string) => apiTry<Product>(`/products/${slug}`, { tags: ['products'], revalidate: 300 });
export const getProductReviews = (slug: string) =>
  apiTry<{ reviews: Review[]; count: number; average: number }>(`/products/${slug}/reviews`, { tags: ['products'], revalidate: 60 });
export const getPage = (slug: string) => apiTry<Page>(`/pages/${slug}`, { tags: ['pages'] });
export const getApplications = () => apiTry<Application[]>('/applications', { tags: ['applications'] });
export const getFaqs = (group = 'home') => apiTry<Faq[]>(`/faqs?group=${group}`, { tags: ['faqs'] });
export const getSitemapData = () =>
  apiTry<{ products: { slug: string; updatedAt?: string }[]; categories: { slug: string; updatedAt?: string }[]; pages: { slug: string; updatedAt?: string }[] }>(
    '/sitemap-data',
    { tags: ['products', 'categories', 'pages'] },
  );
export const getRedirects = () => apiTry<{ from: string; to: string; code: number }[]>('/redirects', { tags: ['redirects'] });

export type { PageMeta };

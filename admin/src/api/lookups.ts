import { useQuery } from '@tanstack/react-query';
import { apiList } from './client';

export interface Option {
  value: string;
  label: string;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function useOptions(endpoint: string, label: (r: any) => string, extra?: Record<string, unknown>) {
  const q = useQuery({
    queryKey: [endpoint, 'options', extra],
    queryFn: async () => (await apiList(endpoint, { limit: 100, ...extra })).data,
    staleTime: 60_000,
  });
  const options: Option[] = (q.data ?? []).map((r: any) => ({ value: r._id, label: label(r) }));
  return { options, raw: (q.data ?? []) as any[], loading: q.isLoading };
}

export const useCategoryOptions = () => useOptions('/admin/categories', (c) => c.name);
export const useBrandOptions = () => useOptions('/admin/brands', (b) => b.name);
export const useProductOptions = (q?: string) => useOptions('/admin/products', (p) => p.name, { q: q || undefined, limit: 30 });

/** Sản phẩm theo slug (tối đa 100, đủ cho chọn nổi bật / khối thương hiệu). */
export function useProductSlugOptions() {
  const q = useQuery({
    queryKey: ['/admin/products', 'slug-options'],
    queryFn: async () => (await apiList('/admin/products', { limit: 100 })).data,
    staleTime: 60_000,
  });
  const options: Option[] = (q.data ?? []).map((r: any) => ({ value: r.slug, label: r.name }));
  return { options, loading: q.isLoading };
}
export const useBrandSlugOptions = () => {
  const { raw, loading } = useOptions('/admin/brands', (b) => b.name);
  return { options: raw.map((b: any) => ({ value: b.slug, label: b.name })), loading };
};

/** Sản phẩm theo _id (tối đa 100). */
export function useProductIdOptions() {
  const q = useQuery({
    queryKey: ['/admin/products', 'id-options'],
    queryFn: async () => (await apiList('/admin/products', { limit: 100 })).data,
    staleTime: 60_000,
  });
  const options: Option[] = (q.data ?? []).map((r: any) => ({ value: r._id, label: r.name }));
  return { options, loading: q.isLoading };
}

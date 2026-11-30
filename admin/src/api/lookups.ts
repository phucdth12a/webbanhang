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

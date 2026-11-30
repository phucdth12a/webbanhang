import axios, { AxiosError } from 'axios';

export const TOKEN_KEY = 'admin_token';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    // 401 -> về trang login (trừ chính request đăng nhập)
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem(TOKEN_KEY);
      if (!location.pathname.startsWith('/login')) {
        location.href = `/login?from=${encodeURIComponent(location.pathname + location.search)}`;
      }
    }
    return Promise.reject(error);
  },
);

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ListResult<T> {
  data: T[];
  meta: PageMeta;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Params = Record<string, any>;

export async function apiList<T = any>(path: string, params?: Params): Promise<ListResult<T>> {
  const res = await api.get(path, { params });
  return { data: res.data.data, meta: res.data.meta };
}

export async function apiGet<T = any>(path: string, params?: Params): Promise<T> {
  return (await api.get(path, { params })).data.data;
}

export async function apiPost<T = any>(path: string, body?: unknown): Promise<T> {
  return (await api.post(path, body)).data.data;
}

export async function apiPut<T = any>(path: string, body?: unknown): Promise<T> {
  return (await api.put(path, body)).data.data;
}

export async function apiPatch<T = any>(path: string, body?: unknown): Promise<T> {
  return (await api.patch(path, body)).data.data;
}

export async function apiDelete<T = any>(path: string): Promise<T> {
  return (await api.delete(path)).data.data;
}

/** Lấy thông báo lỗi dễ đọc từ lỗi axios của API. */
export function errMsg(e: unknown): string {
  const err = e as AxiosError<{ error?: { message?: string; details?: { path: string; message: string }[] } }>;
  const d = err.response?.data?.error;
  if (d?.details?.length) return d.details.map((x) => `${x.path}: ${x.message}`).join('; ');
  return d?.message || err.message || 'Có lỗi xảy ra';
}

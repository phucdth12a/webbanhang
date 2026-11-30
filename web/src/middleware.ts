import { NextResponse, type NextRequest } from 'next/server';

const API = process.env.API_URL_INTERNAL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
const TTL = 5 * 60 * 1000;

type Redirect = { from: string; to: string; code: number };
let cache: { at: number; map: Map<string, Redirect> } | null = null;

const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

async function getRedirects(): Promise<Map<string, Redirect>> {
  if (cache && Date.now() - cache.at < TTL) return cache.map;
  try {
    const res = await fetch(`${API}/redirects`, { signal: AbortSignal.timeout(2000) });
    const json = (await res.json()) as { data: Redirect[] };
    cache = { at: Date.now(), map: new Map(json.data.map((r) => [norm(r.from), r])) };
  } catch {
    cache = { at: Date.now() - TTL + 30_000, map: cache?.map ?? new Map() }; // lỗi API: thử lại sau 30s
  }
  return cache.map;
}

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // WordPress search cũ: /?s=abc -> /tim-kiem/?s=abc
  if (pathname === '/' && searchParams.has('s')) {
    const url = req.nextUrl.clone();
    url.pathname = '/tim-kiem/';
    return NextResponse.redirect(url, 301);
  }

  const r = (await getRedirects()).get(norm(pathname));
  if (r) {
    const dest = r.to.startsWith('http') ? new URL(r.to) : new URL(r.to, req.url);
    return NextResponse.redirect(dest, r.code === 302 ? 302 : 301);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api/|_next/|favicon.ico|robots.txt|sitemap.xml|.*\\.[a-zA-Z0-9]+$).*)'],
};

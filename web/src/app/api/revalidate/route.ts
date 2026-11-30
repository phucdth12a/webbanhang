import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';

const safeEqual = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Webhook từ API: { secret, tags?: string[], paths?: string[] } */
export async function POST(req: Request) {
  const expected = process.env.REVALIDATE_SECRET;
  const body = await req.json().catch(() => null);
  if (!expected || !body || typeof body.secret !== 'string' || !safeEqual(body.secret, expected)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const tags: string[] = Array.isArray(body.tags) ? body.tags.filter((t: unknown) => typeof t === 'string') : [];
  const paths: string[] = Array.isArray(body.paths) ? body.paths.filter((p: unknown) => typeof p === 'string' && p.startsWith('/')) : [];
  tags.forEach((t) => revalidateTag(t));
  paths.forEach((p) => revalidatePath(p));
  if (!tags.length && !paths.length) revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, tags, paths, at: Date.now() });
}

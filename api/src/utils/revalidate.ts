import { env } from '../config/env.js';
import { logger } from './logger.js';

/** Gọi webhook Next.js để làm mới cache. Không bao giờ throw / không chặn request. */
export function revalidateWeb(tags: string[], paths: string[] = []): void {
  if (!env.WEB_REVALIDATE_SECRET || env.NODE_ENV === 'test') return;
  void fetch(env.WEB_REVALIDATE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: env.WEB_REVALIDATE_SECRET, tags, paths }),
    signal: AbortSignal.timeout(5000),
  })
    .then((r) => {
      if (!r.ok) logger.warn(`revalidate responded ${r.status}`);
    })
    .catch((e) => logger.warn('revalidate failed:', (e as Error).message));
}

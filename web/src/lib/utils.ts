export const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

/** "0902 602 202" -> "0902602202" */
export const phoneDigits = (p?: string) => (p ?? '').replace(/[^\d+]/g, '');

export const zaloLink = (zalo?: string) => (zalo ? `https://zalo.me/${phoneDigits(zalo)}` : undefined);

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export function stripHtml(html?: string, max = 160): string {
  const t = (html ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}

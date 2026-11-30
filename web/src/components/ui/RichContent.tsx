import DOMPurify from 'isomorphic-dompurify';
import { cn } from '@/lib/utils';

/** Render HTML từ CMS an toàn (sanitize) với style typography. */
export function sanitize(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['target'],
    FORBID_TAGS: ['style', 'script', 'iframe', 'form'],
    FORBID_ATTR: ['onerror', 'onclick', 'onload'],
  });
}

export default function RichContent({ html, className, plain }: { html?: string; className?: string; plain?: boolean }) {
  if (!html) return null;
  if (plain) return <div className={cn('cms', className)} dangerouslySetInnerHTML={{ __html: sanitize(html) }} />;
  return (
    <div
      className={cn(
        'prose prose-slate max-w-none prose-headings:font-extrabold prose-headings:text-[#0e2a47] prose-a:text-primary prose-img:rounded-lg',
        'prose-table:w-full prose-th:bg-soft prose-th:p-2.5 prose-td:p-2.5 prose-th:border prose-td:border prose-th:border-border prose-td:border-border',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: sanitize(html) }}
    />
  );
}

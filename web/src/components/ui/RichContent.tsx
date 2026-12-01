import sanitizeHtml from 'sanitize-html';
import { cn } from '@/lib/utils';

/** Render HTML từ CMS an toàn (sanitize) với style typography. */
export function sanitize(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'h1', 'h2', 'span', 'figure', 'figcaption', 'u', 'mark'],
    allowedAttributes: {
      '*': ['style', 'class', 'id', 'title'],
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'srcset', 'alt', 'width', 'height', 'loading'],
      td: ['colspan', 'rowspan'],
      th: ['colspan', 'rowspan'],
    },
    allowedStyles: {
      '*': {
        color: [/^[#\w(),.%\s-]+$/],
        'background-color': [/^[#\w(),.%\s-]+$/],
        'text-align': [/^(left|right|center|justify)$/],
        'font-weight': [/^[\w]+$/],
        'font-size': [/^[\d.]+(px|pt|em|rem|%)$/],
        'line-height': [/^[\d.]+(px|pt|em|rem|%)?$/],
        padding: [/^[\d.\spxemrt%-]+$/],
        margin: [/^[\d.\spxemrt%-]+$/],
        'border-left': [/^[\w#(),.%\s-]+$/],
        'border-radius': [/^[\d.\spxemrt%-]+$/],
      },
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https', 'data'] },
  });
}

export default function RichContent({ html, className, plain }: { html?: string; className?: string; plain?: boolean }) {
  if (!html) return null;
  if (plain) return <div className={cn('cms', className)} dangerouslySetInnerHTML={{ __html: sanitize(html) }} />;
  return (
    <div
      className={cn(
        'prose prose-slate max-w-none prose-headings:font-extrabold prose-headings:text-[#2B2B2B] prose-a:text-primary prose-img:rounded-lg',
        'prose-table:w-full prose-th:bg-soft prose-th:p-2.5 prose-td:p-2.5 prose-th:border prose-td:border prose-th:border-border prose-td:border-border',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: sanitize(html) }}
    />
  );
}

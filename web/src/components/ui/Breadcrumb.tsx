import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { SITE_URL } from '@/lib/utils';

export interface Crumb {
  label: string;
  href?: string;
}

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: SITE_URL + c.href } : {}),
    })),
  };
}

export default function Breadcrumb({ items, className = '', light }: { items: Crumb[]; className?: string; light?: boolean }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className={`text-[13px] ${light ? 'text-white/80' : 'text-slate-500'} ${className}`}>
        <ol className="flex flex-wrap items-center gap-1">
          {items.map((c, i) => {
            const last = i === items.length - 1;
            return (
              <li key={i} className="flex items-center gap-1">
                {c.href && !last ? (
                  <Link href={c.href} className={light ? 'hover:text-white' : 'hover:text-primary'}>
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current={last ? 'page' : undefined} className={light ? 'font-semibold text-white' : 'font-semibold text-dark'}>
                    {c.label}
                  </span>
                )}
                {!last && <ChevronRight size={13} className="opacity-60" />}
              </li>
            );
          })}
        </ol>
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(items)) }} />
    </>
  );
}

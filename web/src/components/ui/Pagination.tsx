import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  page: number;
  totalPages: number;
  /** Trả về URL (có "?") cho trang n, giữ các query khác */
  hrefFor: (page: number) => string;
}

function range(page: number, total: number): (number | '…')[] {
  const pages = new Set([1, total, page, page - 1, page + 1, page - 2, page + 2].filter((n) => n >= 1 && n <= total));
  const sorted = Array.from(pages).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push('…');
    out.push(n);
  });
  return out;
}

export default function Pagination({ page, totalPages, hrefFor }: Props) {
  if (totalPages <= 1) return null;
  const item = 'flex h-10 min-w-10 items-center justify-center rounded-full border border-border px-3 text-sm font-semibold transition-colors';
  return (
    <nav aria-label="Phân trang" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} rel="prev" aria-label="Trang trước" className={cn(item, 'hover:bg-primary hover:text-white')}>
          <ChevronLeft size={16} />
        </Link>
      )}
      {range(page, totalPages).map((n, i) =>
        n === '…' ? (
          <span key={`e${i}`} className="px-1 text-slate-500">…</span>
        ) : (
          <Link key={n} href={hrefFor(n)} aria-current={n === page ? 'page' : undefined} className={cn(item, n === page ? 'border-primary bg-primary text-white' : 'hover:bg-soft')}>
            {n}
          </Link>
        ),
      )}
      {page < totalPages && (
        <Link href={hrefFor(page + 1)} rel="next" aria-label="Trang sau" className={cn(item, 'hover:bg-primary hover:text-white')}>
          <ChevronRight size={16} />
        </Link>
      )}
    </nav>
  );
}

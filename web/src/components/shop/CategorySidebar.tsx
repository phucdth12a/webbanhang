'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Filter, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';

interface Props {
  categories: Category[];
  activeSlug?: string;
  total: number;
}

function List({ categories, activeSlug, total }: Props) {
  const item = 'flex items-center justify-between rounded-lg px-3 py-2.5 text-[14px] transition-colors';
  return (
    <ul className="space-y-1">
      <li>
        <Link href="/cua-hang/" className={cn(item, !activeSlug ? 'bg-primary font-bold text-white' : 'hover:bg-soft hover:text-primary')}>
          <span>Tất cả sản phẩm</span>
          <span className={cn('text-[12px]', !activeSlug ? 'text-white/80' : 'text-slate-400')}>{total}</span>
        </Link>
      </li>
      {categories.map((c) => {
        const active = c.slug === activeSlug;
        return (
          <li key={c._id}>
            <Link href={`/danh-muc-san-pham/${c.slug}/`} aria-current={active ? 'page' : undefined} className={cn(item, active ? 'bg-primary font-bold text-white' : 'hover:bg-soft hover:text-primary')}>
              <span>{c.name}</span>
              <span className={cn('ml-2 shrink-0 text-[12px]', active ? 'text-white/80' : 'text-slate-400')}>{c.productCount ?? 0}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function CategorySidebar(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:block">
        <h2 className="mb-3 border-b-2 border-primary pb-2 text-[15px] font-extrabold uppercase text-[#0e2a47]">Danh mục sản phẩm</h2>
        <List {...props} />
      </aside>

      {/* Mobile: nút Lọc + drawer */}
      <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-[13.5px] font-semibold lg:hidden">
        <Filter size={16} /> Lọc
      </button>
      <div className={cn('fixed inset-0 z-[60] lg:hidden', open ? 'visible' : 'invisible')} aria-hidden={!open}>
        <div onClick={() => setOpen(false)} className={cn('absolute inset-0 bg-dark/60 transition-opacity', open ? 'opacity-100' : 'opacity-0')} />
        <div className={cn('absolute left-0 top-0 h-full w-[86%] max-w-[340px] overflow-y-auto bg-white p-4 shadow-2xl transition-transform duration-300', open ? 'translate-x-0' : '-translate-x-full')}>
          <div className="mb-3 flex items-center justify-between border-b-2 border-primary pb-2">
            <h2 className="text-[15px] font-extrabold uppercase text-[#0e2a47]">Danh mục sản phẩm</h2>
            <button type="button" aria-label="Đóng" onClick={() => setOpen(false)} className="p-1">
              <X size={20} />
            </button>
          </div>
          <div onClick={() => setOpen(false)}>
            <List {...props} />
          </div>
        </div>
      </div>
    </>
  );
}

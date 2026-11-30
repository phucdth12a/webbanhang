'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export default function Accordion({ items, defaultOpen = 0 }: { items: AccordionItem[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-white">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.id}>
            <h3>
              <button
                type="button"
                id={`acc-${it.id}`}
                aria-expanded={isOpen}
                aria-controls={`acc-panel-${it.id}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-bold text-[#0e2a47] hover:text-primary"
              >
                {it.title}
                <ChevronDown size={18} className={cn('shrink-0 transition-transform', isOpen && 'rotate-180')} />
              </button>
            </h3>
            <div id={`acc-panel-${it.id}`} role="region" aria-labelledby={`acc-${it.id}`} hidden={!isOpen} className="px-5 pb-5 text-[14.5px] leading-relaxed text-slate-600">
              {it.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}

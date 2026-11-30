'use client';

import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle, Phone } from 'lucide-react';
import { phoneDigits, zaloLink } from '@/lib/utils';
import type { Settings } from '@/types';

export default function FloatingButtons({ s }: { s: Settings }) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const zalo = s.floatingButtons?.zalo !== false && zaloLink(s.zalo || s.hotline);
  const phone = s.floatingButtons?.phone !== false && s.hotline;

  return (
    <>
      <div className="fixed bottom-5 left-4 z-40 flex flex-col gap-3">
        {zalo && (
          <a href={zalo} target="_blank" rel="noopener noreferrer" aria-label="Chat Zalo" className="float-pulse relative flex h-12 w-12 items-center justify-center rounded-full bg-[#0068ff] text-white shadow-lg">
            <MessageCircle size={24} />
          </a>
        )}
        {phone && (
          <a href={`tel:${phoneDigits(phone)}`} aria-label={`Gọi ${phone}`} className="relative flex h-12 items-center gap-2 rounded-full bg-green-600 pl-3 pr-4 text-white shadow-lg">
            <span className="float-pulse float-shake relative flex h-8 w-8 items-center justify-center rounded-full bg-green-600">
              <Phone size={20} />
            </span>
            <span className="hidden text-sm font-bold sm:inline">{phoneDigits(phone)}</span>
          </a>
        )}
      </div>
      <button
        type="button"
        aria-label="Lên đầu trang"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-5 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-all hover:bg-accent ${showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
      >
        <ArrowUp size={20} />
      </button>
    </>
  );
}

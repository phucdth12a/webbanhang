'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Loader2, Search } from 'lucide-react';

interface Hit {
  name: string;
  slug: string;
  image: string | null;
}

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export default function SearchBox({ onNavigate, autoFocus = false, className = '' }: { onNavigate?: () => void; autoFocus?: boolean; className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // debounce 300ms
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setHits([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const json = await res.json();
        setHits(json.data ?? []);
        setOpen(true);
      } catch {
        /* bỏ qua (abort / mạng) */
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setOpen(false);
    onNavigate?.();
    router.push(`/tim-kiem/?s=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div ref={box} className={`relative ${className}`}>
      <form onSubmit={submit} role="search" className="flex overflow-hidden rounded-full border border-border bg-white focus-within:border-primary">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => hits.length && setOpen(true)}
          autoFocus={autoFocus}
          type="search"
          placeholder="Tìm sản phẩm..."
          aria-label="Tìm sản phẩm"
          className="min-w-0 flex-1 bg-transparent px-4 py-2 text-sm outline-none"
        />
        <button type="submit" aria-label="Tìm kiếm" className="flex items-center px-4 text-primary">
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
        </button>
      </form>
      {open && q.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[420px] overflow-auto rounded-xl border border-border bg-white shadow-xl">
          {hits.length === 0 && !loading ? (
            <p className="px-4 py-3 text-sm text-slate-500">Không tìm thấy sản phẩm phù hợp.</p>
          ) : (
            <ul>
              {hits.map((h) => (
                <li key={h.slug}>
                  <Link
                    href={`/san-pham/${h.slug}/`}
                    onClick={() => {
                      setOpen(false);
                      onNavigate?.();
                    }}
                    className="flex items-center gap-3 px-3 py-2 hover:bg-soft"
                  >
                    {h.image ? (
                      <Image src={h.image} alt="" width={44} height={44} className="h-11 w-11 rounded object-cover" />
                    ) : (
                      <span className="h-11 w-11 rounded bg-soft" />
                    )}
                    <span className="text-sm font-medium leading-snug">{h.name}</span>
                  </Link>
                </li>
              ))}
              <li className="border-t border-border">
                <Link
                  href={`/tim-kiem/?s=${encodeURIComponent(q.trim())}`}
                  onClick={() => {
                    setOpen(false);
                    onNavigate?.();
                  }}
                  className="block px-4 py-2.5 text-center text-sm font-semibold text-primary hover:bg-soft"
                >
                  Xem tất cả kết quả
                </Link>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

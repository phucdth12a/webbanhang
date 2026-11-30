'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import Container from '@/components/ui/Container';
import { cn } from '@/lib/utils';
import type { MenuItem, Settings } from '@/types';
import SearchBox from './SearchBox';

const isActive = (url: string | undefined, path: string) => {
  if (!url || url.startsWith('http') || url.startsWith('#')) return false;
  const u = url.split('#')[0];
  return u === '/' ? path === '/' : path.startsWith(u);
};

function DesktopItem({ item, path }: { item: MenuItem; path: string }) {
  const hasChildren = !!item.children?.length;
  return (
    <li className="group relative">
      <Link
        href={item.url || '#'}
        className={cn(
          'flex items-center gap-1 border-b-2 px-3 py-[22px] text-[14px] font-semibold uppercase tracking-wide text-primary transition-colors hover:bg-[#f0f7ff]',
          isActive(item.url, path) ? 'border-primary bg-[#f0f7ff]' : 'border-transparent',
        )}
      >
        {item.label}
        {hasChildren && <ChevronDown size={14} className="transition-transform group-hover:rotate-180" />}
      </Link>
      {hasChildren && (
        <div className="invisible absolute left-0 top-full z-40 w-[320px] translate-y-2 rounded-b-xl border border-border bg-white py-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
          {item.children!.map((c) => (
            <div key={c.label}>
              <Link href={c.url || '#'} className="block px-5 py-2 text-[13.5px] font-semibold text-dark hover:bg-soft hover:text-primary">
                {c.label}
              </Link>
              {c.children?.map((g) => (
                <Link key={g.label} href={g.url || '#'} className="block py-1.5 pl-9 pr-5 text-[13px] text-slate-600 hover:bg-soft hover:text-primary">
                  – {g.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      )}
    </li>
  );
}

function MobileItem({ item, close, depth = 0 }: { item: MenuItem; close: () => void; depth?: number }) {
  const [open, setOpen] = useState(false);
  const hasChildren = !!item.children?.length;
  return (
    <li className="border-b border-border/70 last:border-0">
      <div className="flex items-center" style={{ paddingLeft: depth * 14 }}>
        <Link href={item.url || '#'} onClick={close} className={cn('flex-1 py-3 text-[14px]', depth === 0 ? 'font-bold uppercase' : 'font-medium')}>
          {item.label}
        </Link>
        {hasChildren && (
          <button type="button" aria-label="Mở menu con" aria-expanded={open} onClick={() => setOpen(!open)} className="p-3">
            <ChevronDown size={18} className={cn('transition-transform', open && 'rotate-180')} />
          </button>
        )}
      </div>
      {hasChildren && open && (
        <ul className="bg-soft/60">
          {item.children!.map((c) => (
            <MobileItem key={c.label} item={c} close={close} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function Header({ settings, menu }: { settings: Settings; menu: MenuItem[] }) {
  const path = usePathname();
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);

  useEffect(() => {
    setMobile(false);
    setSearch(false);
  }, [path]);

  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobile]);

  const links = menu.filter((m) => !m.isButton);
  const cta = menu.find((m) => m.isButton);
  const name = settings.companyName || settings.siteName || 'Logo';

  return (
    <header className="sticky top-0 z-50 bg-white shadow-[0_2px_10px_rgba(10,28,51,0.08)]">
      <Container className="flex h-[68px] max-w-[1400px] items-center justify-between gap-4 lg:h-auto">
        <Link href="/" className="shrink-0" aria-label={name}>
          {settings.logo ? (
            <Image src={settings.logo} alt={name} width={180} height={56} priority className="h-12 w-auto object-contain lg:h-14" />
          ) : (
            <span className="text-lg font-extrabold text-primary">{name}</span>
          )}
        </Link>

        <nav aria-label="Menu chính" className="hidden lg:block">
          <ul className="flex items-center">
            {links.map((m) => (
              <DesktopItem key={m.label} item={m} path={path} />
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Tìm kiếm"
            aria-expanded={search}
            onClick={() => setSearch(!search)}
            className="hidden h-10 w-10 items-center justify-center rounded-full text-dark hover:bg-soft hover:text-primary lg:flex"
          >
            {search ? <X size={20} /> : <Search size={20} />}
          </button>
          {cta && (
            <Link
              href={cta.url || '/bao-gia/'}
              className="hidden rounded-full bg-[#1262bb] px-6 py-2.5 text-[13px] font-bold uppercase text-white shadow-md transition-colors hover:bg-accent sm:inline-block"
            >
              {cta.label}
            </Link>
          )}
          <button type="button" aria-label="Mở menu" onClick={() => setMobile(true)} className="flex h-10 w-10 items-center justify-center rounded-md text-dark lg:hidden">
            <Menu size={26} />
          </button>
        </div>
      </Container>

      {search && (
        <div className="hidden border-t border-border bg-white py-3 lg:block">
          <Container>
            <SearchBox autoFocus onNavigate={() => setSearch(false)} className="mx-auto max-w-2xl" />
          </Container>
        </div>
      )}

      {/* Off-canvas mobile */}
      <div className={cn('fixed inset-0 z-[60] lg:hidden', mobile ? 'visible' : 'invisible')} aria-hidden={!mobile}>
        <div onClick={() => setMobile(false)} className={cn('absolute inset-0 bg-dark/60 transition-opacity', mobile ? 'opacity-100' : 'opacity-0')} />
        <aside
          className={cn(
            'absolute left-0 top-0 flex h-full w-[86%] max-w-[360px] flex-col bg-white shadow-2xl transition-transform duration-300',
            mobile ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="text-sm font-extrabold uppercase text-primary">Menu</span>
            <button type="button" aria-label="Đóng menu" onClick={() => setMobile(false)} className="p-2">
              <X size={22} />
            </button>
          </div>
          <div className="px-4 py-3">
            <SearchBox onNavigate={() => setMobile(false)} />
          </div>
          <ul className="flex-1 overflow-y-auto px-4">
            {links.map((m) => (
              <MobileItem key={m.label} item={m} close={() => setMobile(false)} />
            ))}
          </ul>
          {cta && (
            <div className="border-t border-border p-4">
              <Link href={cta.url || '/bao-gia/'} onClick={() => setMobile(false)} className="block rounded-full bg-primary py-3 text-center text-sm font-bold uppercase text-white">
                {cta.label}
              </Link>
            </div>
          )}
        </aside>
      </div>
    </header>
  );
}

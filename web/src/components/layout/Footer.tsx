import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import Container from '@/components/ui/Container';
import { phoneDigits } from '@/lib/utils';
import type { Category, Settings } from '@/types';

export default function Footer({ s, categories }: { s: Settings; categories: Category[] }) {
  const rows: [string, React.ReactNode][] = [
    ['Địa chỉ', s.address],
    ['Phụ trách kinh doanh', s.salesContact],
    ['Hotline / Zalo', s.hotline && <a key="h" href={`tel:${phoneDigits(s.hotline)}`} className="font-bold text-white hover:text-accent-light">{s.hotline}</a>],
    ['Email', s.emails?.length ? s.emails.map((e, i) => <span key={e}>{i > 0 && ' | '}<a href={`mailto:${e}`} className="hover:text-accent-light">{e}</a></span>) : null],
    ['Website', s.website],
    ['Giờ làm việc', s.workingHours],
  ];

  return (
    <footer className="bg-dark text-[14px] leading-relaxed text-white/80">
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <h3 className="mb-3 text-[17px] font-extrabold uppercase text-white">{s.companyName}</h3>
          {s.footer?.description && <p className="mb-5">{s.footer.description}</p>}
          <h4 className="mb-2 text-[13px] font-bold uppercase tracking-wide text-accent-light">Thông tin liên hệ</h4>
          <ul className="space-y-1.5">
            {rows.filter(([, v]) => v).map(([k, v]) => (
              <li key={k}>
                <span className="text-white/60">{k}: </span>
                {v}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-[15px] font-extrabold uppercase text-white">Danh mục sản phẩm</h4>
          <ul className="space-y-2">
            {categories.map((c) => (
              <li key={c._id}>
                <Link href={`/danh-muc-san-pham/${c.slug}/`} className="transition-colors hover:text-accent-light">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-[15px] font-extrabold uppercase text-white">Cam kết vàng</h4>
          <ul className="space-y-2.5">
            {(s.footer?.commitments ?? []).map((c) => (
              <li key={c} className="flex gap-2">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-accent-light" />
                <span>{c.replace(/^✓\s*/, '')}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10 bg-[#2B2B2B] py-4 text-center text-[13px] text-white/70">
        <Container>{s.footer?.copyright}</Container>
      </div>
    </footer>
  );
}

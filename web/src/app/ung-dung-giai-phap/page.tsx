import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/page/PageHeader';
import { buttonClass } from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import ProductCard from '@/components/ui/ProductCard';
import RichContent from '@/components/ui/RichContent';
import SectionTitle from '@/components/ui/SectionTitle';
import { getApplications, getPage } from '@/lib/api';
import { pageMetadata } from '@/lib/pages';
import type { Application } from '@/types';

export const revalidate = 300;
export const generateMetadata = () => pageMetadata('ung-dung-giai-phap', 'Ứng dụng & Giải pháp');

function AppBlock({ a, index }: { a: Application; index: number }) {
  const reverse = index % 2 === 1;
  return (
    <article id={a.slug} className="scroll-mt-28 rounded-2xl border border-[#e5edf5] bg-white p-5 md:p-8">
      <div className={`grid items-center gap-6 md:gap-10 ${a.image ? 'md:grid-cols-2' : ''}`}>
        {a.image && (
          <div className={`relative aspect-[4/3] overflow-hidden rounded-xl ${reverse ? 'md:order-2' : ''}`}>
            <Image src={a.image} alt={a.title} fill sizes="(max-width: 768px) 100vw, 560px" className="object-cover" />
          </div>
        )}
        <div>
          {a.badge && <span className="mb-3 inline-block rounded-full bg-[#e0f2fe] px-3 py-1 text-[12px] font-bold uppercase text-accent">{a.badge}</span>}
          <h3 className="mb-3 text-[22px] font-extrabold leading-snug text-[#0e2a47]">{a.title}</h3>
          <p className="mb-4 text-[14.5px] leading-relaxed text-slate-600">{a.summary}</p>
          <RichContent html={a.content} plain className="mb-4 rounded border-l-[3px] border-primary bg-[#f8fbff] px-4 py-3 text-[13.5px] text-[#1e3a8a] [&_p]:m-0" />
          {a.relatedProducts?.[0] && (
            <Link href={`/san-pham/${a.relatedProducts[0].slug}/`} className={buttonClass('primary', 'sm')}>
              Xem chi tiết ứng dụng
            </Link>
          )}
        </div>
      </div>
      {!!a.relatedProducts?.length && (
        <div className="mt-8 border-t border-border pt-6">
          <h4 className="mb-4 text-[14px] font-bold uppercase text-slate-500">Sản phẩm liên quan</h4>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {a.relatedProducts.slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

export default async function SolutionsPage() {
  const [pageRes, appsRes] = await Promise.all([getPage('ung-dung-giai-phap'), getApplications()]);
  const page = pageRes?.data;
  if (!page) notFound();
  const apps = appsRes?.data ?? [];

  return (
    <>
      <PageHeader title={page.title} subtitle={page.subtitle} crumb="Ứng Dụng & Giải Pháp" />
      {(page.sections ?? []).map((s) => {
        if (s.type === 'applications') {
          return (
            <section key={s.key} className="bg-soft py-12 md:py-16">
              <Container>
                <SectionTitle kicker={s.title ? undefined : undefined} title={s.title || 'Giải pháp theo ngành'} subtitle={s.subtitle} />
                <div className="space-y-8">
                  {apps.map((a, i) => (
                    <AppBlock key={a._id} a={a} index={i} />
                  ))}
                </div>
              </Container>
            </section>
          );
        }
        return (
          <section key={s.key} className={`py-12 md:py-16 ${s.key === 'process' ? 'bg-white' : s.key === 'cta' ? 'bg-gradient-to-r from-primary to-accent text-white' : 'bg-white'}`}>
            <Container>
              <RichContent html={s.data?.html} plain />
            </Container>
          </section>
        );
      })}
    </>
  );
}

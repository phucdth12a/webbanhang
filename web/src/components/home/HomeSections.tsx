import Image from 'next/image';
import Link from 'next/link';
import Accordion from '@/components/ui/Accordion';
import Button from '@/components/ui/Button';
import CategoryCard from '@/components/ui/CategoryCard';
import Container from '@/components/ui/Container';
import ProductCard from '@/components/ui/ProductCard';
import RichContent, { sanitize } from '@/components/ui/RichContent';
import SectionTitle from '@/components/ui/SectionTitle';
import { cn } from '@/lib/utils';
import type { Application, Banner, Category, Faq, HomeSection, Product, Settings } from '@/types';
import HeroSlider from './HeroSlider';

type Data = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function Intro({ s }: { s: HomeSection }) {
  if (!s.data.html) return null;
  return (
    <section className="bg-white py-12 md:py-16">
      <Container className="max-w-4xl text-center">
        <RichContent html={s.data.html} className="prose-p:text-[15.5px] prose-p:leading-8 prose-p:text-slate-600" />
      </Container>
    </section>
  );
}

function CategoryGrid({ s }: { s: HomeSection }) {
  const cats: Category[] = s.data.categories ?? [];
  if (!cats.length) return null;
  return (
    <section className="bg-soft py-14 md:py-20">
      <Container>
        <SectionTitle kicker={s.data.kicker} title={s.title ?? ''} subtitle={s.subtitle} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
          {cats.map((c) => (
            <CategoryCard key={c._id} category={c} />
          ))}
        </div>
      </Container>
    </section>
  );
}

function CtaBand({ s, settings }: { s: HomeSection; settings: Settings }) {
  const d = s.data as Data;
  const buttons: { label: string; url: string; style: string }[] = d.buttons ?? [];
  const tel = settings.hotline ? `tel:${settings.hotline.replace(/[^\d+]/g, '')}` : undefined;
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-primary to-accent py-14 text-white md:py-20">
      {d.image && <Image src={d.image} alt="" fill sizes="100vw" className="object-cover opacity-15 mix-blend-overlay" />}
      <Container className="relative text-center">
        <p className="mb-2 text-[13px] font-bold uppercase tracking-[1.5px] text-white/85">{s.title}</p>
        <h2 className="mx-auto mb-4 max-w-3xl text-[clamp(24px,3.4vw,38px)] font-extrabold leading-tight">{s.subtitle}</h2>
        {d.description && <p className="mx-auto mb-8 max-w-2xl text-[15.5px] text-white/90">{d.description}</p>}
        <div className="flex flex-wrap justify-center gap-3">
          {buttons.map((b) => {
            const isTel = b.url === 'tel:' || b.url?.startsWith('tel:');
            return (
              <Button key={b.label} href={isTel && tel ? tel : b.url} variant={b.style === 'outline' ? 'outline-white' : 'white'} size="lg">
                {isTel && settings.hotline ? `Hotline / Zalo: ${settings.hotline}` : b.label}
              </Button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

function ProductGrid({ products, cols = 4, priority = 0 }: { products: Product[]; cols?: 4 | 5; priority?: number }) {
  return (
    <div className={cn('grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5', cols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5')}>
      {products.map((p, i) => (
        <ProductCard key={p._id} product={p} priority={i < priority} />
      ))}
    </div>
  );
}

function Featured({ s, total }: { s: HomeSection; total: number }) {
  const products: Product[] = s.data.products ?? [];
  if (!products.length) return null;
  return (
    <section className="bg-white py-14 md:py-20">
      <Container>
        <SectionTitle kicker={s.data.kicker} title={s.title ?? ''} subtitle={s.subtitle} />
        <ProductGrid products={products} />
        <div className="mt-10 text-center">
          <Button href={s.data.buttonUrl || '/cua-hang/'} variant="outline" size="lg">
            {s.data.buttonLabel || 'Xem tất cả'} {total ? `${total} sản phẩm` : ''}
          </Button>
        </div>
      </Container>
    </section>
  );
}

function BrandBlock({ s }: { s: HomeSection }) {
  const products: Product[] = s.data.products ?? [];
  if (!products.length) return null;
  return (
    <section className="bg-soft py-14 md:py-20">
      <Container>
        <SectionTitle kicker={s.data.kicker} title={s.title ?? ''} subtitle={s.subtitle} />
        <ProductGrid products={products} cols={5} />
        {s.data.brand?.slug && (
          <div className="mt-10 text-center">
            <Button href={`/cua-hang/?brand=${s.data.brand.slug}`} variant="outline" size="lg">
              Xem thêm sản phẩm {s.data.brand.name}
            </Button>
          </div>
        )}
      </Container>
    </section>
  );
}

function Applications({ s }: { s: HomeSection }) {
  const items: { title: string; summary: string }[] = s.data.items?.length
    ? s.data.items
    : (s.data.applications ?? []).map((a: Application) => ({ title: a.title, summary: a.summary ?? '' }));
  if (!items.length) return null;
  return (
    <section className="bg-dark py-14 md:py-20">
      <Container>
        <SectionTitle kicker={s.data.kicker} title={s.title ?? ''} subtitle={s.subtitle} dark />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => (
            <Link key={it.title} href="/ung-dung-giai-phap/" className="block rounded-[10px] border border-[#1e4d7e] bg-primary-dark p-7 transition-colors hover:border-accent-light">
              <h3 className="mb-3 text-[20px] font-bold text-accent-light">{it.title}</h3>
              <p className="leading-[1.7] text-border">{it.summary}</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

function FaqSection({ s }: { s: HomeSection }) {
  const faqs: Faq[] = s.data.faqs ?? [];
  if (!faqs.length) return null;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } })),
  };
  return (
    <section className="bg-white py-14 md:py-20">
      <Container className="max-w-4xl">
        <SectionTitle kicker={s.data.kicker} title={s.title ?? ''} />
        <Accordion
          items={faqs.map((f) => ({
            id: f._id,
            title: f.question,
            content: <div dangerouslySetInnerHTML={{ __html: sanitize(f.answer) }} />,
          }))}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </Container>
    </section>
  );
}

export default function HomeSections({ sections, settings, total }: { sections: HomeSection[]; settings: Settings; total: number }) {
  return (
    <>
      {sections.map((s) => {
        switch (s.type) {
          case 'hero_slider':
            return <HeroSlider key={s.key} banners={(s.data.banners ?? []) as Banner[]} autoplayMs={s.data.autoplayMs} />;
          case 'intro':
            return <Intro key={s.key} s={s} />;
          case 'category_grid':
            return <CategoryGrid key={s.key} s={s} />;
          case 'cta_band':
            return <CtaBand key={s.key} s={s} settings={settings} />;
          case 'featured_products':
            return <Featured key={s.key} s={s} total={total} />;
          case 'brand_block':
            return <BrandBlock key={s.key} s={s} />;
          case 'applications':
            return <Applications key={s.key} s={s} />;
          case 'faq':
            return <FaqSection key={s.key} s={s} />;
          default:
            return null;
        }
      })}
    </>
  );
}

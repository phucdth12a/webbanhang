import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MessageCircle, Phone } from 'lucide-react';
import QuoteModal from '@/components/forms/QuoteModal';
import ImageGallery from '@/components/product/ImageGallery';
import RelatedCarousel from '@/components/product/RelatedCarousel';
import ReviewSection from '@/components/product/ReviewSection';
import Breadcrumb, { type Crumb } from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import RichContent from '@/components/ui/RichContent';
import SectionTitle from '@/components/ui/SectionTitle';
import Tabs from '@/components/ui/Tabs';
import { getProduct, getProductReviews, getSettings, getSitemapData } from '@/lib/api';
import { phoneDigits, SITE_URL, stripHtml, zaloLink } from '@/lib/utils';

export const revalidate = 300;

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  const res = await getSitemapData();
  return (res?.data.products ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = (await getProduct(params.slug))?.data;
  if (!p) return {};
  const url = `/san-pham/${p.slug}/`;
  const image = p.seo?.ogImage || p.images?.[0]?.url;
  const description = p.seo?.metaDescription || stripHtml(p.shortDescription);
  return {
    title: p.seo?.metaTitle ? { absolute: p.seo.metaTitle } : p.name,
    description,
    alternates: { canonical: p.seo?.canonical || url },
    robots: p.seo?.noindex ? { index: false } : undefined,
    openGraph: { type: 'website', locale: 'vi_VN', url, title: p.name, description, images: image ? [{ url: image }] : undefined },
    twitter: { card: 'summary_large_image', title: p.name, description, images: image ? [image] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const [productRes, settingsRes, reviewsRes] = await Promise.all([getProduct(params.slug), getSettings(), getProductReviews(params.slug)]);
  const p = productRes?.data;
  if (!p) notFound();
  const s = settingsRes?.data.settings ?? {};
  const reviews = reviewsRes?.data.reviews ?? [];

  const cat = p.primaryCategory ?? p.categories?.[0];
  const crumbs: Crumb[] = [
    { label: 'Trang chủ', href: '/' },
    ...(cat ? [{ label: cat.name, href: `/danh-muc-san-pham/${cat.slug}/` }] : []),
    { label: p.name },
  ];

  const hasTableInDescription = /<table/i.test(p.description ?? '');
  const zalo = zaloLink(s.zalo || s.hotline);
  const t = s.texts ?? {};
  const ctaTitle = t.productCtaTitle || 'Tư Vấn Kỹ Thuật & Báo Giá Chính Hãng';
  const ctaDesc = t.productCtaDescription || `${s.companyName ?? ''} chuyên phân phối thiết bị khử tĩnh điện — hỗ trợ khảo sát & tư vấn giải pháp 24/7.`;
  const ctaBullets = t.productCtaBullets?.length ? t.productCtaBullets : ['100% Sản phẩm chính hãng', 'Giao hàng toàn quốc', 'Bảo hành chính hãng chu đáo'];

  const descriptionTab = (
    <div>
      <RichContent html={p.description} />
      {!hasTableInDescription && !!p.specs?.length && (
        <>
          <h3 className="mb-3 mt-8 text-lg font-extrabold uppercase text-[#0e2a47]">Thông số kỹ thuật</h3>
          <table className="w-full border-collapse text-[14.5px]">
            <tbody>
              {p.specs!.map((sp) => (
                <tr key={sp.label}>
                  <th className="w-1/3 border border-border bg-soft p-2.5 text-left">{sp.label}</th>
                  <td className="border border-border p-2.5">{sp.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      {!!p.applications?.length && (
        <>
          <h3 className="mb-3 mt-8 text-lg font-extrabold uppercase text-[#0e2a47]">Ứng dụng</h3>
          <ul className="list-disc space-y-1 pl-6 text-slate-600">
            {p.applications!.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-10 rounded-xl border-l-4 border-primary bg-[#f0f7ff] p-6">
        <h3 className="mb-2 text-[17px] font-extrabold uppercase text-[#0e2a47]">{ctaTitle}</h3>
        <ul className="space-y-1 text-[14.5px] text-slate-700">
          {s.hotline && (
            <li>
              Hotline / Zalo: <a href={`tel:${phoneDigits(s.hotline)}`} className="font-bold text-primary">{s.hotline}</a>
              {s.salesContact ? ` (${s.salesContact})` : ''}
            </li>
          )}
          {s.emails?.length ? <li>Email: {s.emails.map((e, i) => <span key={e}>{i > 0 && ' | '}<a href={`mailto:${e}`} className="text-primary">{e}</a></span>)}</li> : null}
          {s.address && <li>Địa chỉ: {s.address}</li>}
        </ul>
      </div>
    </div>
  );

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      description: stripHtml(p.shortDescription, 300),
      image: p.images?.map((i) => i.url),
      sku: p.sku || undefined,
      brand: p.brand ? { '@type': 'Brand', name: p.brand.name } : undefined,
      url: `${SITE_URL}/san-pham/${p.slug}/`,
      ...(reviews.length
        ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1), reviewCount: reviews.length } }
        : {}),
    },
  ];

  return (
    <>
      <div className="border-b border-border bg-soft">
        <Container className="py-4">
          <Breadcrumb items={crumbs} />
        </Container>
      </div>

      <Container className="py-8 md:py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
          <ImageGallery images={p.images ?? []} name={p.name} />

          <div>
            <h1 className="mb-3 text-[22px] font-extrabold uppercase leading-snug text-[#0e2a47] md:text-[26px]">{p.name}</h1>
            <span className="mb-4 block h-[3px] w-14 rounded bg-primary" />
            <p className="mb-4 text-[18px] font-bold text-primary">Giá: {p.priceText || 'Liên hệ'}</p>
            {p.brand && <p className="mb-3 text-sm text-slate-500">Thương hiệu: <b className="text-dark">{p.brand.name}</b>{p.brand.country ? ` (${p.brand.country})` : ''}</p>}
            {p.shortDescription && <RichContent html={p.shortDescription} className="mb-6 prose-p:text-[15px] prose-p:text-slate-600" />}

            <div className="rounded-xl border border-[#cce3ff] bg-[#f0f7ff] p-5">
              <h2 className="mb-1 flex items-center gap-2 text-[15px] font-extrabold text-[#0e2a47]">⚡ {ctaTitle}</h2>
              <p className="mb-4 text-[13px] leading-relaxed text-slate-600">{ctaDesc}</p>
              <div className="mb-4 grid gap-2 sm:grid-cols-2">
                {zalo && (
                  <a href={zalo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-bold text-white transition-colors bg-[#0068ff] hover:bg-[#0052cc]">
                    <MessageCircle size={17} /> Chat Zalo tư vấn
                  </a>
                )}
                {s.hotline && (
                  <a href={`tel:${phoneDigits(s.hotline)}`} className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-bold text-white transition-colors bg-green-600 hover:bg-green-700">
                    <Phone size={17} /> Hotline: {s.hotline}
                  </a>
                )}
              </div>
              <QuoteModal productRef={p._id} productName={p.name} interestOptions={s.interestOptions} successMessage={t.leadSuccessMessage} />
              <p className="mt-4 border-t border-dashed border-[#cce3ff] pt-3 text-[12.5px] leading-relaxed text-slate-600">
                {ctaBullets.map((b, i) => (
                  <span key={b}>
                    {i > 0 && <>&nbsp;·&nbsp; </>}✓ {b.replace(/^✓\s*/, '')}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <Tabs
            tabs={[
              { id: 'description', label: 'Mô tả', content: descriptionTab },
              { id: 'reviews', label: `Đánh giá (${reviews.length})`, content: <ReviewSection slug={p.slug} productName={p.name} reviews={reviews} /> },
            ]}
          />
        </div>

        {!!p.related?.length && (
          <section className="mt-14">
            <SectionTitle title="Sản phẩm tương tự" align="left" className="mb-6" />
            <RelatedCarousel products={p.related} />
          </section>
        )}
      </Container>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductListing, { parseListParams, type SearchParams } from '@/components/shop/ProductListing';
import { getCategories, getCategory } from '@/lib/api';
import { stripHtml } from '@/lib/utils';

export const revalidate = 300;

export async function generateStaticParams() {
  const res = await getCategories();
  return (res?.data ?? []).map((c) => ({ slug: c.slug }));
}

type Props = { params: { slug: string }; searchParams: SearchParams };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const cat = (await getCategory(params.slug))?.data;
  if (!cat) return {};
  const { page } = parseListParams(searchParams);
  const base = `/danh-muc-san-pham/${cat.slug}/`;
  return {
    title: cat.seo?.metaTitle ? { absolute: cat.seo.metaTitle } : `${cat.name}${page > 1 ? ` - Trang ${page}` : ''}`,
    description: cat.seo?.metaDescription || stripHtml(cat.description),
    alternates: { canonical: page > 1 ? `${base}?page=${page}` : base },
    robots: cat.seo?.noindex ? { index: false } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const cat = (await getCategory(params.slug))?.data;
  if (!cat) notFound();
  return (
    <ProductListing
      title={cat.name}
      basePath={`/danh-muc-san-pham/${cat.slug}/`}
      categorySlug={cat.slug}
      description={cat.description}
      searchParams={searchParams}
      crumbs={[{ label: 'Trang chủ', href: '/' }, { label: 'Cửa hàng', href: '/cua-hang/' }, { label: cat.name }]}
    />
  );
}

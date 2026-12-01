import type { Metadata } from 'next';
import ProductListing, { parseListParams, type SearchParams } from '@/components/shop/ProductListing';

export const revalidate = 300;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { page } = parseListParams(searchParams);
  return {
    title: `Cửa hàng${page > 1 ? ` - Trang ${page}` : ''}`,
    description: 'Danh mục dây curoa, dây đai răng, V belt, băng tải và pulleys chính hãng.',
    alternates: { canonical: page > 1 ? `/cua-hang/?page=${page}` : '/cua-hang/' },
  };
}

export default function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <ProductListing
      title="Cửa hàng"
      basePath="/cua-hang/"
      searchParams={searchParams}
      crumbs={[{ label: 'Trang chủ', href: '/' }, { label: 'Cửa hàng' }]}
    />
  );
}

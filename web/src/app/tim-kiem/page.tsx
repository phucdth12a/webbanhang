import type { Metadata } from 'next';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import Pagination from '@/components/ui/Pagination';
import ProductCard from '@/components/ui/ProductCard';
import SearchBox from '@/components/layout/SearchBox';
import { getProducts } from '@/lib/api';

export const metadata: Metadata = { title: 'Tìm kiếm - Khử Tĩnh Điện Phú Nguyễn', robots: { index: false, follow: true } };

type Props = { searchParams: { s?: string; page?: string } };

export default async function SearchPage({ searchParams }: Props) {
  const q = (searchParams.s ?? '').trim();
  const page = Math.max(1, parseInt(searchParams.page ?? '1', 10) || 1);
  const res = q ? await getProducts({ q, page, limit: 12 }) : null;
  const products = res?.data ?? [];
  const meta = res?.meta;

  return (
    <>
      <div className="border-b border-border bg-soft">
        <Container className="py-4">
          <Breadcrumb items={[{ label: 'Trang chủ', href: '/' }, { label: 'Tìm kiếm' }]} />
        </Container>
      </div>
      <Container className="py-8 md:py-12">
        <h1 className="mb-5 text-[26px] font-extrabold uppercase text-[#0e2a47]">{q ? `Kết quả tìm kiếm: “${q}”` : 'Tìm kiếm sản phẩm'}</h1>
        <SearchBox className="mb-8 max-w-xl" />
        {q && <p className="mb-5 text-sm text-slate-600">{meta?.total ? `Tìm thấy ${meta.total} sản phẩm` : 'Không tìm thấy sản phẩm phù hợp. Hãy thử từ khoá khác (không cần gõ dấu).'}</p>}
        {products.length > 0 && (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
        {meta && (
          <Pagination page={meta.page} totalPages={meta.totalPages} hrefFor={(n) => `/tim-kiem/?s=${encodeURIComponent(q)}${n > 1 ? `&page=${n}` : ''}`} />
        )}
      </Container>
    </>
  );
}

import Breadcrumb, { type Crumb } from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import Pagination from '@/components/ui/Pagination';
import ProductCard from '@/components/ui/ProductCard';
import RichContent from '@/components/ui/RichContent';
import { getCategories, getProducts } from '@/lib/api';
import CategorySidebar from './CategorySidebar';
import SortSelect from './SortSelect';

export const PAGE_SIZE = 12;
export type SearchParams = { page?: string; sort?: string; brand?: string };

export function parseListParams(sp: SearchParams) {
  const page = Math.max(1, parseInt(sp.page ?? '1', 10) || 1);
  const sort = ['newest', 'name', 'popular'].includes(sp.sort ?? '') ? (sp.sort as string) : 'newest';
  return { page, sort, brand: sp.brand };
}

interface Props {
  title: string;
  basePath: string; // '/cua-hang/' hoặc '/danh-muc-san-pham/<slug>/'
  categorySlug?: string;
  description?: string;
  searchParams: SearchParams;
  crumbs: Crumb[];
}

export default async function ProductListing({ title, basePath, categorySlug, description, searchParams, crumbs }: Props) {
  const { page, sort, brand } = parseListParams(searchParams);
  const [productsRes, catsRes, allRes] = await Promise.all([
    getProducts({ category: categorySlug, brand, sort, page, limit: PAGE_SIZE }),
    getCategories(),
    categorySlug ? getProducts({ limit: 1 }) : null,
  ]);
  const products = productsRes?.data ?? [];
  const meta = productsRes?.meta ?? { page, limit: PAGE_SIZE, total: 0, totalPages: 1 };
  const grandTotal = categorySlug ? (allRes?.meta?.total ?? meta.total) : meta.total;

  const from = meta.total ? (meta.page - 1) * meta.limit + 1 : 0;
  const to = Math.min(meta.page * meta.limit, meta.total);

  const hrefFor = (n: number) => {
    const q = new URLSearchParams();
    if (n > 1) q.set('page', String(n));
    if (sort !== 'newest') q.set('sort', sort);
    if (brand) q.set('brand', brand);
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  return (
    <>
      <div className="border-b border-border bg-soft">
        <Container className="py-4">
          <Breadcrumb items={crumbs} />
        </Container>
      </div>
      <Container className="py-8 md:py-12">
        <h1 className="mb-2 text-[26px] font-extrabold uppercase leading-tight text-[#0e2a47] md:text-[32px]">{title}</h1>
        {description && <RichContent html={description} className="mb-4 prose-p:text-slate-600" />}

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <CategorySidebar categories={catsRes?.data ?? []} activeSlug={categorySlug} total={grandTotal} />

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <p className="text-[13.5px] text-slate-600">
                {meta.total ? <>Hiển thị {from}–{to} của {meta.total} kết quả</> : 'Không có sản phẩm nào'}
              </p>
              <SortSelect value={sort} />
            </div>

            <h2 className="sr-only">Danh sách sản phẩm</h2>
            {products.length ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
                {products.map((p, i) => (
                  <ProductCard key={p._id} product={p} priority={i < 4} />
                ))}
              </div>
            ) : (
              <p className="rounded-xl bg-soft px-6 py-12 text-center text-slate-500">Chưa có sản phẩm trong mục này.</p>
            )}

            <Pagination page={meta.page} totalPages={meta.totalPages} hrefFor={hrefFor} />
          </div>
        </div>
      </Container>
    </>
  );
}

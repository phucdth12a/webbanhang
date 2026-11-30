import Image from 'next/image';
import Link from 'next/link';
import type { Category } from '@/types';

export default function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/danh-muc-san-pham/${category.slug}/`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white text-center transition-all hover:-translate-y-1 hover:shadow-lg"
    >
      <span className="relative block aspect-[4/3] overflow-hidden bg-soft">
        {category.image && (
          <Image src={category.image} alt={category.name} fill sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
        )}
      </span>
      <span className="flex flex-1 flex-col p-3">
        <span className="text-[14px] font-bold leading-snug text-dark group-hover:text-primary">{category.name}</span>
        {category.homeSummary && <span className="mt-1 line-clamp-2 text-[12px] text-slate-500">{category.homeSummary}</span>}
        <span className="mt-auto pt-2 text-[12.5px] font-semibold text-accent">
          {typeof category.productCount === 'number' ? `Xem ${category.productCount} sản phẩm` : 'Xem chi tiết'}
        </span>
      </span>
    </Link>
  );
}

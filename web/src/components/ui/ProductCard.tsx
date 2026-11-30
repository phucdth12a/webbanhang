import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/types';

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const [first, second] = product.images ?? [];
  const href = `/san-pham/${product.slug}/`;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white transition-shadow hover:shadow-lg">
      <Link href={href} className="relative block aspect-square overflow-hidden bg-soft" aria-label={product.name}>
        {first ? (
          <Image
            src={first.url}
            alt={first.alt || product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            priority={priority}
            className={`object-cover transition-opacity duration-300 ${second ? 'group-hover:opacity-0' : 'transition-transform duration-300 group-hover:scale-105'}`}
          />
        ) : null}
        {second && (
          <Image
            src={second.url}
            alt=""
            aria-hidden="true"
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
      </Link>
      <div className="flex flex-1 flex-col p-3.5 text-center">
        {product.primaryCategory && <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{product.primaryCategory.name}</p>}
        <h3 className="mb-2 line-clamp-3 text-[13.5px] font-bold uppercase leading-snug text-dark">
          <Link href={href} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <p className="mt-auto text-[14px] font-semibold text-primary">Giá: {product.priceText || 'Liên hệ'}</p>
      </div>
    </article>
  );
}

'use client';

import { Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '@/components/ui/ProductCard';
import type { Product } from '@/types';

export default function RelatedCarousel({ products }: { products: Product[] }) {
  return (
    <div className="relative">
      <Swiper
        modules={[Navigation]}
        navigation={{ prevEl: '.rel-prev', nextEl: '.rel-next' }}
        spaceBetween={16}
        slidesPerView={2}
        breakpoints={{ 768: { slidesPerView: 3 }, 1024: { slidesPerView: 4, spaceBetween: 20 } }}
        className="!pb-1"
      >
        {products.map((p) => (
          <SwiperSlide key={p._id} className="!h-auto">
            <ProductCard product={p} />
          </SwiperSlide>
        ))}
      </Swiper>
      <button type="button" aria-label="Trước" className="rel-prev absolute -left-3 top-1/3 z-10 hidden h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg hover:bg-soft disabled:opacity-30 lg:flex">
        <ChevronLeft size={20} />
      </button>
      <button type="button" aria-label="Sau" className="rel-next absolute -right-3 top-1/3 z-10 hidden h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg hover:bg-soft disabled:opacity-30 lg:flex">
        <ChevronRight size={20} />
      </button>
    </div>
  );
}

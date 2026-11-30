'use client';

import Image from 'next/image';
import { Autoplay, EffectFade, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { Banner } from '@/types';

export default function HeroSlider({ banners, autoplayMs = 5000 }: { banners: Banner[]; autoplayMs?: number }) {
  if (!banners.length) return null;
  return (
    <section aria-label="Banner" className="hero-swiper relative">
      <Swiper
        modules={[Autoplay, EffectFade, Navigation, Pagination]}
        effect="fade"
        loop={banners.length > 1}
        speed={700}
        autoplay={{ delay: autoplayMs, disableOnInteraction: false, pauseOnMouseEnter: true }}
        pagination={{ clickable: true }}
        navigation={{ prevEl: '.hero-prev', nextEl: '.hero-next' }}
        className="h-[440px] md:h-[500px] lg:h-[580px]"
      >
        {banners.map((b, i) => {
          const Title = i === 0 ? 'h1' : 'h2';
          return (
            <SwiperSlide key={b._id} className="!h-full">
              <div className="relative h-full w-full bg-primary-dark">
                {b.image && <Image src={b.image} alt="" fill priority={i === 0} sizes="100vw" className={`object-cover ${b.imageMobile ? 'hidden md:block' : ''}`} />}
                {b.imageMobile && <Image src={b.imageMobile} alt="" fill priority={i === 0} sizes="100vw" className="object-cover md:hidden" />}
                <div className="absolute inset-0 bg-[rgba(10,28,51,0.52)]" />
                <div className="relative mx-auto flex h-full max-w-[1200px] items-center justify-center px-4 text-center text-white">
                  <div className="max-w-4xl">
                    {b.badge && <p className="mb-3 text-[12px] font-bold uppercase tracking-[1.5px] text-white/80 md:text-[13px]">{b.badge}</p>}
                    <Title className="mb-4 text-[26px] font-black uppercase leading-tight md:text-[40px] lg:text-[48px]">{b.title}</Title>
                    {b.description && <p className="mx-auto mb-7 max-w-3xl text-[14.5px] leading-relaxed text-white/90 md:text-[17px]">{b.description}</p>}
                    <div className="flex flex-wrap justify-center gap-3">
                      {b.buttons.map((btn) => (
                        <Button key={btn.label} href={btn.url} variant={btn.style === 'outline' ? 'outline-white' : 'primary'} size="lg">
                          {btn.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
      {banners.length > 1 && (
        <>
          <button type="button" aria-label="Slide trước" className="hero-prev absolute left-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur hover:bg-white/40 md:flex">
            <ChevronLeft size={22} />
          </button>
          <button type="button" aria-label="Slide sau" className="hero-next absolute right-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur hover:bg-white/40 md:flex">
            <ChevronRight size={22} />
          </button>
        </>
      )}
    </section>
  );
}

'use client';

import Image from 'next/image';
import { useState } from 'react';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';
import { Expand } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProductImage } from '@/types';

export default function ImageGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  if (!images.length) return <div className="aspect-square rounded-xl bg-soft" />;
  const current = images[index];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-white">
        <button type="button" onClick={() => setOpen(true)} aria-label="Phóng to ảnh" className="absolute inset-0 z-10 cursor-zoom-in" />
        <Image src={current.url} alt={current.alt || name} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-contain" />
        <span className="pointer-events-none absolute bottom-3 left-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-dark shadow">
          <Expand size={16} />
        </span>
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Xem ảnh ${i + 1}`}
                aria-current={i === index}
                className={cn('relative block aspect-square w-full overflow-hidden rounded-lg border-2 bg-white', i === index ? 'border-primary' : 'border-border hover:border-primary/50')}
              >
                <Image src={img.url} alt="" fill sizes="100px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Lightbox
        open={open}
        close={() => setOpen(false)}
        index={index}
        slides={images.map((i) => ({ src: i.url, alt: i.alt || name }))}
        plugins={[Zoom, Thumbnails]}
        on={{ view: ({ index: i }) => setIndex(i) }}
      />
    </div>
  );
}

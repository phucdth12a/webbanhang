'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import LeadForm from './LeadForm';

interface Props {
  productRef: string;
  productName: string;
  interestOptions?: string[];
  label?: string;
  successMessage?: string;
}

export default function QuoteModal({ productRef, productName, interestOptions, label = 'Yêu cầu báo giá sản phẩm này', successMessage }: Props) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={buttonClass('primary', 'lg', 'w-full')}>
        {label}
      </button>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label="Yêu cầu báo giá">
          <div className="absolute inset-0 bg-dark/70" onClick={() => setOpen(false)} />
          <div className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:max-w-xl sm:rounded-2xl">
            <button ref={closeRef} type="button" aria-label="Đóng" onClick={() => setOpen(false)} className="absolute right-3 top-3 rounded-full p-2 hover:bg-soft">
              <X size={20} />
            </button>
            <h2 className="mb-1 pr-8 text-xl font-extrabold text-[#2B2B2B]">Yêu cầu báo giá</h2>
            <p className="mb-5 text-sm text-slate-600">{productName}</p>
            <LeadForm type="quote" productRef={productRef} productName={productName} interestOptions={interestOptions} successMessage={successMessage} />
          </div>
        </div>
      )}
    </>
  );
}

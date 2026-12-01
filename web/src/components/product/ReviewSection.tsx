'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Star } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import type { Review } from '@/types';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const schema = z.object({
  rating: z.coerce.number().int().min(1, 'Vui lòng chọn số sao').max(5),
  content: z.string().trim().min(1, 'Vui lòng nhập nội dung đánh giá').max(2000),
  name: z.string().trim().min(1, 'Vui lòng nhập tên').max(100),
  email: z.string().trim().email('Email không hợp lệ'),
});
type Values = z.infer<typeof schema>;

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex" aria-label={`${value} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
      ))}
    </span>
  );
}

const field = 'w-full rounded-lg border border-border bg-white px-4 py-2.5 text-[14.5px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/15';

export default function ReviewSection({ slug, productName, reviews }: { slug: string; productName: string; reviews: Review[] }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [hover, setHover] = useState(0);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) as never, defaultValues: { rating: 0, content: '', name: '', email: '' } });
  const rating = watch('rating');

  const onSubmit = async (v: Values) => {
    setError('');
    try {
      const res = await fetch(`${API}/products/${slug}/reviews`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        setError(j?.error?.message || 'Gửi đánh giá không thành công, vui lòng thử lại.');
        return;
      }
      setSent(true);
      reset();
    } catch {
      setError('Không kết nối được máy chủ, vui lòng thử lại.');
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <h3 className="mb-4 text-lg font-extrabold text-[#2B2B2B]">Đánh giá</h3>
        {reviews.length === 0 ? (
          <p className="text-slate-500">Chưa có đánh giá nào.</p>
        ) : (
          <ul className="space-y-5">
            {reviews.map((r) => (
              <li key={r._id} className="rounded-xl border border-border p-4">
                <div className="mb-1 flex items-center justify-between gap-3">
                  <strong>{r.name}</strong>
                  <Stars value={r.rating} />
                </div>
                <p className="text-[14.5px] text-slate-600">{r.content}</p>
                <time className="mt-2 block text-xs text-slate-500" dateTime={r.createdAt}>
                  {new Date(r.createdAt).toLocaleDateString('vi-VN')}
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="mb-1 text-lg font-extrabold text-[#2B2B2B]">{reviews.length ? 'Viết đánh giá của bạn' : `Hãy là người đầu tiên nhận xét “${productName}”`}</h3>
        {sent ? (
          <p role="status" className="mt-4 rounded-xl bg-green-50 p-5 text-green-800">
            Cảm ơn bạn! Đánh giá sẽ hiển thị sau khi được duyệt.
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4">
            <div>
              <span className="mb-1 block text-[13.5px] font-semibold">
                Đánh giá của bạn <span className="text-red-500">*</span>
              </span>
              <div className="flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Số sao">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={`${n} sao`}
                    onMouseEnter={() => setHover(n)}
                    onClick={() => setValue('rating', n, { shouldValidate: true })}
                  >
                    <Star size={28} className={n <= (hover || rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
                  </button>
                ))}
              </div>
              {errors.rating && <p role="alert" className="mt-1 text-[12.5px] text-red-600">{errors.rating.message}</p>}
            </div>
            <div>
              <label htmlFor="rv-content" className="mb-1 block text-[13.5px] font-semibold">
                Nội dung <span className="text-red-500">*</span>
              </label>
              <textarea id="rv-content" rows={4} className={field} {...register('content')} />
              {errors.content && <p role="alert" className="mt-1 text-[12.5px] text-red-600">{errors.content.message}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="rv-name" className="mb-1 block text-[13.5px] font-semibold">
                  Tên <span className="text-red-500">*</span>
                </label>
                <input id="rv-name" autoComplete="name" className={field} {...register('name')} />
                {errors.name && <p role="alert" className="mt-1 text-[12.5px] text-red-600">{errors.name.message}</p>}
              </div>
              <div>
                <label htmlFor="rv-email" className="mb-1 block text-[13.5px] font-semibold">
                  Email <span className="text-red-500">*</span>
                </label>
                <input id="rv-email" type="email" autoComplete="email" className={field} {...register('email')} />
                {errors.email && <p role="alert" className="mt-1 text-[12.5px] text-red-600">{errors.email.message}</p>}
              </div>
            </div>
            {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={isSubmitting} className={buttonClass('primary', 'md', 'disabled:opacity-70')}>
              {isSubmitting && <Loader2 size={16} className="animate-spin" />} Gửi đi
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

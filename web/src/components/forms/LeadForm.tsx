'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
export const VN_PHONE = /^(0|\+84)(3|5|7|8|9)\d{8}$/;

const schema = z.object({
  fullName: z.string().trim().min(1, 'Vui lòng nhập họ và tên').max(100),
  phone: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập số điện thoại')
    .refine((v) => VN_PHONE.test(v.replace(/[\s.-]/g, '')), 'Số điện thoại không hợp lệ'),
  email: z.string().trim().refine((v) => !v || z.string().email().safeParse(v).success, 'Email không hợp lệ'),
  company: z.string().trim().max(200),
  interest: z.string(),
  message: z.string().trim().max(3000),
  website: z.string().max(0), // honeypot
});
type Values = z.infer<typeof schema>;

interface Props {
  type: 'contact' | 'quote';
  interestOptions?: string[];
  productRef?: string;
  productName?: string;
  submitLabel?: string;
  successMessage?: string;
  onSuccess?: () => void;
  className?: string;
}

const field = 'w-full rounded-lg border border-border bg-white px-4 py-2.5 text-[14.5px] outline-none transition-colors placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15';

export default function LeadForm({ type, interestOptions = [], productRef, productName, submitLabel, successMessage, onSuccess, className }: Props) {
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      company: '',
      interest: productName ? '' : '',
      message: productName ? `Tôi muốn nhận báo giá sản phẩm: ${productName}` : '',
      website: '',
    },
  });

  const onSubmit = async (v: Values) => {
    setServerError('');
    try {
      const res = await fetch(`${API}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          ...v,
          phone: v.phone.replace(/[\s.-]/g, ''),
          sourceUrl: window.location.href,
          productRef: productRef || undefined,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        if (res.status === 400 && Array.isArray(json?.error?.details)) {
          for (const d of json.error.details as { path: string; message: string }[]) {
            if (d.path in v) setError(d.path as keyof Values, { message: d.message });
          }
          setServerError('Vui lòng kiểm tra lại thông tin đã nhập.');
        } else {
          setServerError(json?.error?.message || 'Gửi không thành công, vui lòng thử lại hoặc gọi hotline.');
        }
        return;
      }
      setDone(true);
      reset();
      onSuccess?.();
    } catch {
      setServerError('Không kết nối được máy chủ, vui lòng thử lại hoặc gọi hotline.');
    }
  };

  if (done) {
    return (
      <div role="status" className={cn('rounded-xl border border-green-200 bg-green-50 p-8 text-center', className)}>
        <CheckCircle2 size={44} className="mx-auto mb-3 text-green-600" />
        <p className="text-lg font-bold text-green-800">Cảm ơn bạn!</p>
        <p className="mt-1 text-green-700">{successMessage || 'Chúng tôi sẽ phản hồi trong vòng 15 phút.'}</p>
        <button type="button" onClick={() => setDone(false)} className="mt-5 text-sm font-semibold text-primary underline">
          Gửi yêu cầu khác
        </button>
      </div>
    );
  }

  const Err = ({ name }: { name: keyof Values }) =>
    errors[name] ? (
      <p role="alert" className="mt-1 text-[12.5px] text-red-600">
        {errors[name]?.message as string}
      </p>
    ) : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className={cn('space-y-4', className)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${type}-name`} className="mb-1 block text-[13.5px] font-semibold">
            Họ và tên <span className="text-red-500">*</span>
          </label>
          <input id={`${type}-name`} autoComplete="name" aria-invalid={!!errors.fullName} className={field} {...register('fullName')} />
          <Err name="fullName" />
        </div>
        <div>
          <label htmlFor={`${type}-phone`} className="mb-1 block text-[13.5px] font-semibold">
            Số điện thoại <span className="text-red-500">*</span>
          </label>
          <input id={`${type}-phone`} type="tel" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} className={field} {...register('phone')} />
          <Err name="phone" />
        </div>
        <div>
          <label htmlFor={`${type}-email`} className="mb-1 block text-[13.5px] font-semibold">Email</label>
          <input id={`${type}-email`} type="email" autoComplete="email" aria-invalid={!!errors.email} className={field} {...register('email')} />
          <Err name="email" />
        </div>
        <div>
          <label htmlFor={`${type}-company`} className="mb-1 block text-[13.5px] font-semibold">Công ty / Nhà máy</label>
          <input id={`${type}-company`} autoComplete="organization" className={field} {...register('company')} />
        </div>
      </div>

      {interestOptions.length > 0 && (
        <div>
          <label htmlFor={`${type}-interest`} className="mb-1 block text-[13.5px] font-semibold">Thiết bị / Giải pháp quan tâm</label>
          <select id={`${type}-interest`} className={field} {...register('interest')}>
            <option value="">-- Chọn --</option>
            {interestOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor={`${type}-message`} className="mb-1 block text-[13.5px] font-semibold">Mô tả vấn đề tĩnh điện / Yêu cầu kỹ thuật</label>
        <textarea id={`${type}-message`} rows={4} className={field} {...register('message')} />
      </div>

      {/* Honeypot: ẩn với người dùng, bot hay điền */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </label>
      </div>

      {serverError && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <button type="submit" disabled={isSubmitting} className={buttonClass('primary', 'lg', 'w-full disabled:opacity-70')}>
        {isSubmitting && <Loader2 size={18} className="animate-spin" />}
        {isSubmitting ? 'Đang gửi...' : submitLabel || (type === 'quote' ? 'Gửi yêu cầu báo giá' : 'Gửi yêu cầu tư vấn')}
      </button>
    </form>
  );
}

'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'name', label: 'Tên A–Z' },
  { value: 'popular', label: 'Xem nhiều' },
];

export default function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();

  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = new URLSearchParams(params.toString());
    next.set('sort', e.target.value);
    next.delete('page');
    router.push(`${path}?${next}`);
  };

  return (
    <label className="flex items-center gap-2 text-[13.5px] text-slate-600">
      <span className="hidden sm:inline">Sắp xếp:</span>
      <select aria-label="Sắp xếp sản phẩm" value={value} onChange={onChange} className="rounded-full border border-border bg-white px-4 py-2 text-[13.5px] font-semibold text-dark outline-none focus:border-primary">
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

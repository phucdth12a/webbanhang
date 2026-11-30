import { cn } from '@/lib/utils';

interface Props {
  kicker?: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  dark?: boolean; // dùng trên nền tối
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

/** Tiêu đề section: kicker in hoa (accent) + tiêu đề + gạch chân primary + mô tả. */
export default function SectionTitle({ kicker, title, subtitle, align = 'center', dark, as: Tag = 'h2', className }: Props) {
  return (
    <div className={cn('mb-10', align === 'center' ? 'mx-auto max-w-3xl text-center' : 'text-left', className)}>
      {kicker && <p className={cn('mb-2 text-[13px] font-bold uppercase tracking-[1.5px]', dark ? 'text-accent-light' : 'text-accent')}>{kicker}</p>}
      <Tag className={cn('text-[clamp(24px,3vw,34px)] font-extrabold leading-tight', dark ? 'text-white' : 'text-[#0e2a47]')}>{title}</Tag>
      <span className={cn('mt-3 block h-[3px] w-14 rounded bg-primary', align === 'center' && 'mx-auto', dark && 'bg-accent-light')} />
      {subtitle && <p className={cn('mt-4 text-[15px] leading-relaxed', dark ? 'text-border' : 'text-slate-600')}>{subtitle}</p>}
    </div>
  );
}

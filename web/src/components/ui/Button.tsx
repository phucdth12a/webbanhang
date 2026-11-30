import Link from 'next/link';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'outline' | 'white' | 'outline-white';

const styles: Record<Variant, string> = {
  primary: 'bg-primary text-white border-primary hover:bg-accent hover:border-accent',
  outline: 'bg-transparent text-primary border-primary hover:bg-primary hover:text-white',
  white: 'bg-white text-primary border-white hover:bg-soft',
  'outline-white': 'bg-transparent text-white border-white/80 hover:bg-white hover:text-primary',
};

interface Props {
  variant?: Variant;
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
}

const sizes = { sm: 'px-4 py-2 text-[12.5px]', md: 'px-6 py-2.5 text-[13.5px]', lg: 'px-8 py-3.5 text-[14.5px]' };

export function buttonClass(variant: Variant = 'primary', size: 'sm' | 'md' | 'lg' = 'md', extra?: string) {
  return cn('inline-flex items-center justify-center gap-2 rounded-full border-2 font-bold uppercase tracking-wide transition-colors', styles[variant], sizes[size], extra);
}

/** Link (href) hoặc nút (không href). Với onClick/type dùng <button className={buttonClass()}> trực tiếp. */
export default function Button({ variant = 'primary', href, size = 'md', className, children }: Props) {
  if (!href) return <span className={buttonClass(variant, size, className)}>{children}</span>;
  const external = /^(https?:|tel:|mailto:)/.test(href);
  return external ? (
    <a href={href} className={buttonClass(variant, size, className)} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  ) : (
    <Link href={href} className={buttonClass(variant, size, className)}>
      {children}
    </Link>
  );
}

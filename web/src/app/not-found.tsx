import Link from 'next/link';
import { buttonClass } from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import SearchBox from '@/components/layout/SearchBox';

export const metadata = { title: 'Không tìm thấy trang - Khử Tĩnh Điện Phú Nguyễn', robots: { index: false } };

export default function NotFound() {
  return (
    <Container className="py-20 text-center md:py-28">
      <p className="text-[84px] font-black leading-none text-primary md:text-[120px]">404</p>
      <h1 className="mt-2 text-[24px] font-extrabold text-[#0e2a47] md:text-[30px]">Không tìm thấy trang bạn yêu cầu</h1>
      <p className="mx-auto mt-3 max-w-lg text-slate-600">Trang có thể đã được di chuyển hoặc không còn tồn tại. Hãy thử tìm sản phẩm bạn cần:</p>
      <SearchBox className="mx-auto mt-6 max-w-md text-left" />
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClass('primary', 'md')}>Về trang chủ</Link>
        <Link href="/cua-hang/" className={buttonClass('outline', 'md')}>Xem cửa hàng</Link>
      </div>
    </Container>
  );
}

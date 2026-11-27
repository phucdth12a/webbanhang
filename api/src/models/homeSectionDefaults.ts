import type { HomeSectionType } from './HomeSection.js';

export interface HomeSectionDefault {
  key: string;
  type: HomeSectionType;
  order: number;
  title?: string;
  subtitle?: string;
  data: Record<string, unknown>;
}

/** Thứ tự & cấu hình mặc định các section trang chủ (khớp site gốc). */
export const HOME_SECTION_DEFAULTS: HomeSectionDefault[] = [
  { key: 'hero', type: 'hero_slider', order: 1, data: { autoplayMs: 5000 } },
  { key: 'intro', type: 'intro', order: 2, data: { html: '' } },
  {
    key: 'categories',
    type: 'category_grid',
    order: 3,
    title: 'DANH MỤC SẢN PHẨM',
    data: { limit: 10 },
  },
  {
    key: 'cta',
    type: 'cta_band',
    order: 4,
    title: 'HỖ TRỢ KHẢO SÁT & ĐO ĐẠC HIỆN TRƯỜNG 24/7',
    subtitle: 'Bạn Cần Tư Vấn Khắc Phục Tĩnh Điện Cho Dây Chuyền?',
    data: {
      buttons: [
        { label: 'Hotline', url: 'tel:', style: 'white' },
        { label: 'Gửi yêu cầu tư vấn', url: '/lien-he/', style: 'outline' },
      ],
    },
  },
  {
    key: 'featured',
    type: 'featured_products',
    order: 5,
    title: 'SẢN PHẨM TIÊU BIỂU',
    data: { limit: 8, buttonLabel: 'Xem tất cả', buttonUrl: '/cua-hang/' },
  },
  {
    key: 'brand',
    type: 'brand_block',
    order: 6,
    title: 'THƯƠNG HIỆU ELTECH ENGINEERS (ẤN ĐỘ)',
    data: { brandSlug: 'eltech-engineers', limit: 5 },
  },
  {
    key: 'applications',
    type: 'applications',
    order: 7,
    title: 'ỨNG DỤNG THỰC TẾ',
    data: { limit: 6 },
  },
  {
    key: 'faq',
    type: 'faq',
    order: 8,
    title: 'Câu hỏi thường gặp về khử tĩnh điện',
    data: { group: 'home', limit: 5 },
  },
];

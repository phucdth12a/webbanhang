export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: PageMeta;
}
export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Seo {
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  canonical?: string;
  noindex?: boolean;
}

export interface Settings {
  siteName?: string;
  companyName?: string;
  logo?: string;
  favicon?: string;
  tagline?: string;
  address?: string;
  hotline?: string;
  zalo?: string;
  emails?: string[];
  website?: string;
  salesContact?: string;
  workingHours?: string;
  mapEmbedUrl?: string;
  topBarText?: string;
  socials?: { facebook?: string; instagram?: string; youtube?: string };
  footer?: { description?: string; commitments?: string[]; copyright?: string };
  floatingButtons?: { zalo?: boolean; phone?: boolean; messenger?: boolean };
  texts?: {
    productCtaTitle?: string;
    productCtaDescription?: string;
    productCtaBullets?: string[];
    contactFormTitle?: string;
    contactFormIntro?: string;
    quoteFormTitle?: string;
    quoteFormIntro?: string;
    leadSuccessMessage?: string;
  };
  interestOptions?: string[];
  defaultSeo?: Seo;
  scripts?: { head?: string; body?: string };
}

export interface MenuItem {
  label: string;
  url?: string;
  type?: 'link' | 'category' | 'page';
  isButton?: boolean;
  order?: number;
  children?: MenuItem[];
}

export interface SettingsPayload {
  settings: Settings;
  menus: { header: MenuItem[]; footer: MenuItem[] };
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  homeSummary?: string;
  image?: string;
  parent?: string | null;
  productCount?: number;
  showOnHome?: boolean;
  children?: Category[];
  seo?: Seo;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  country?: string;
  description?: string;
}

export interface ProductImage {
  url: string;
  alt?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  sku?: string;
  images: ProductImage[];
  price: number | null;
  priceText: string;
  isFeatured?: boolean;
  shortDescription?: string;
  description?: string;
  specs?: { label: string; value: string }[];
  applications?: string[];
  primaryCategory?: Pick<Category, '_id' | 'name' | 'slug'> | null;
  categories?: Pick<Category, '_id' | 'name' | 'slug'>[];
  brand?: Brand | null;
  related?: Product[];
  updatedAt?: string;
  seo?: Seo;
}

export interface Banner {
  _id: string;
  title: string;
  badge?: string;
  description?: string;
  image?: string;
  imageMobile?: string;
  buttons: { label: string; url: string; style: 'primary' | 'outline' }[];
}

export interface Application {
  _id: string;
  title: string;
  slug: string;
  badge?: string;
  image?: string;
  summary?: string;
  content?: string;
  relatedProducts?: Product[];
}

export interface Faq {
  _id: string;
  question: string;
  answer: string;
}

export interface HomeSection {
  key: string;
  type: string;
  order: number;
  title?: string;
  subtitle?: string;
  data: Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
}

export interface Page {
  _id: string;
  title: string;
  slug: string;
  subtitle?: string;
  content?: string;
  sections?: { key: string; type: string; title?: string; subtitle?: string; data: Record<string, any> }[]; // eslint-disable-line @typescript-eslint/no-explicit-any
  seo?: Seo;
}

export interface Review {
  _id: string;
  rating: number;
  content: string;
  name: string;
  createdAt: string;
}

import { z } from 'zod';

export const oid = z.string().regex(/^[a-f0-9]{24}$/i, 'ID không hợp lệ');
const text = z.string();
const html = z.string();

export const seo = z
  .object({
    metaTitle: text.optional(),
    metaDescription: text.optional(),
    ogImage: text.optional(),
    canonical: text.optional(),
    noindex: z.boolean().optional(),
  })
  .optional();

const slug = z.string().optional();
const order = z.number().optional();

export const productCreate = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên sản phẩm'),
  slug,
  sku: text.optional(),
  categories: z.array(oid).optional(),
  primaryCategory: oid.nullable().optional(),
  brand: oid.nullable().optional(),
  shortDescription: html.optional(),
  description: html.optional(),
  specs: z.array(z.object({ label: text, value: text })).optional(),
  applications: z.array(text).optional(),
  images: z.array(z.object({ url: z.string().min(1), alt: text.optional() })).optional(),
  price: z.number().min(0).nullable().optional(),
  priceText: text.optional(),
  isFeatured: z.boolean().optional(),
  related: z.array(oid).optional(),
  tags: z.array(text).optional(),
  status: z.enum(['draft', 'published']).optional(),
  order,
  seo,
});
export const productUpdate = productCreate.partial();

export const categoryCreate = z.object({
  name: z.string().trim().min(1),
  slug,
  description: html.optional(),
  homeSummary: text.optional(),
  image: text.optional(),
  parent: oid.nullable().optional(),
  order,
  isActive: z.boolean().optional(),
  showOnHome: z.boolean().optional(),
  seo,
});
export const categoryUpdate = categoryCreate.partial();

export const brandCreate = z.object({
  name: z.string().trim().min(1),
  slug,
  logo: text.optional(),
  country: text.optional(),
  description: html.optional(),
  showOnHome: z.boolean().optional(),
});
export const brandUpdate = brandCreate.partial();

export const bannerCreate = z.object({
  title: z.string().trim().min(1),
  badge: text.optional(),
  description: text.optional(),
  image: text.optional(),
  imageMobile: text.optional(),
  buttons: z
    .array(z.object({ label: z.string().min(1), url: z.string().min(1), style: z.enum(['primary', 'outline']).optional() }))
    .optional(),
  order,
  isActive: z.boolean().optional(),
});
export const bannerUpdate = bannerCreate.partial();

const section = z.object({
  key: z.string(),
  type: z.string(),
  isActive: z.boolean().optional(),
  order,
  title: text.optional(),
  subtitle: text.optional(),
  data: z.record(z.string(), z.unknown()).optional(),
});
export const pageCreate = z.object({
  title: z.string().trim().min(1),
  slug,
  subtitle: text.optional(),
  content: html.optional(),
  sections: z.array(section).optional(),
  status: z.enum(['draft', 'published']).optional(),
  seo,
});
export const pageUpdate = pageCreate.partial();

export const homeSectionUpdate = z.object({
  isActive: z.boolean().optional(),
  order,
  title: text.optional(),
  subtitle: text.optional(),
  data: z.record(z.string(), z.unknown()).optional(),
});

export const applicationCreate = z.object({
  title: z.string().trim().min(1),
  slug,
  icon: text.optional(),
  badge: text.optional(),
  image: text.optional(),
  summary: text.optional(),
  content: html.optional(),
  relatedProducts: z.array(oid).optional(),
  order,
  isActive: z.boolean().optional(),
});
export const applicationUpdate = applicationCreate.partial();

export const faqCreate = z.object({
  question: z.string().trim().min(1),
  answer: z.string().min(1),
  group: text.optional(),
  order,
  isActive: z.boolean().optional(),
});
export const faqUpdate = faqCreate.partial();

export const redirectCreate = z.object({
  from: z.string().startsWith('/', 'Đường dẫn cũ phải bắt đầu bằng /'),
  to: z.string().min(1),
  code: z.union([z.literal(301), z.literal(302)]).optional(),
});
export const redirectUpdate = redirectCreate.partial();

export const leadUpdate = z.object({
  status: z.enum(['new', 'contacted', 'quoted', 'closed', 'spam']).optional(),
  note: text.optional(),
  assignedTo: oid.nullable().optional(),
});

export const reviewStatus = z.object({ status: z.enum(['pending', 'approved', 'rejected']) });

const menuItem: z.ZodType = z.lazy(() =>
  z.object({
    label: z.string().min(1),
    url: text.optional(),
    type: z.enum(['link', 'category', 'page']).optional(),
    refId: oid.optional(),
    isButton: z.boolean().optional(),
    order,
    children: z.array(menuItem).optional(),
  }),
);
export const menuUpdate = z.object({ items: z.array(menuItem) });

export const settingUpdate = z
  .object({
    siteName: text, companyName: text, logo: text, favicon: text, tagline: text, address: text,
    hotline: text, zalo: text, emails: z.array(text), website: text, salesContact: text,
    workingHours: text, mapEmbedUrl: text, topBarText: text,
    socials: z.object({ facebook: text.optional(), instagram: text.optional(), youtube: text.optional() }),
    footer: z.object({ description: text.optional(), commitments: z.array(text).optional(), copyright: text.optional() }),
    floatingButtons: z.object({ zalo: z.boolean().optional(), phone: z.boolean().optional(), messenger: z.boolean().optional() }),
    texts: z.object({
      productCtaTitle: text.optional(), productCtaDescription: text.optional(), productCtaBullets: z.array(text).optional(),
      contactFormTitle: text.optional(), contactFormIntro: text.optional(), quoteFormTitle: text.optional(), quoteFormIntro: text.optional(), leadSuccessMessage: text.optional(),
    }),
    interestOptions: z.array(text),
    defaultSeo: seo,
    scripts: z.object({ head: text.optional(), body: text.optional() }),
  })
  .partial();

export const idsBody = z.object({ ids: z.array(oid).min(1) });
export const bulkFeatured = z.object({ ids: z.array(oid).min(1), value: z.boolean() });

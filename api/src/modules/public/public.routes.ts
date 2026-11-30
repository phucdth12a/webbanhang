import { Router } from 'express';
import { Application } from '../../models/Application.js';
import { Banner } from '../../models/Banner.js';
import { Brand } from '../../models/Brand.js';
import { Category } from '../../models/Category.js';
import { Faq } from '../../models/Faq.js';
import { HomeSection } from '../../models/HomeSection.js';
import { Menu } from '../../models/Menu.js';
import { Page } from '../../models/Page.js';
import { Product } from '../../models/Product.js';
import { Redirect } from '../../models/Redirect.js';
import { Review } from '../../models/Review.js';
import { Setting } from '../../models/Setting.js';
import { validate } from '../../middlewares/validate.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { paginate } from '../../utils/pagination.js';
import { created, ok } from '../../utils/response.js';
import {
  LIST_POPULATE,
  LIST_SELECT,
  categoriesWithCount,
  categoryTree,
  searchRegex,
  subtreeIds,
} from './catalog.service.js';
import { productsQuerySchema, reviewSchema } from './public.schema.js';

export const publicRouter = Router();

/** Nếu admin cấu hình sẵn danh sách slug → giữ đúng thứ tự đó; không thì lọc theo điều kiện. */
async function pickProducts(slugs: unknown, fallback: Record<string, unknown>, limit: number) {
  const find = (filter: Record<string, unknown>) =>
    Product.find({ status: 'published', ...filter }).select(LIST_SELECT).populate(LIST_POPULATE);
  if (Array.isArray(slugs) && slugs.length) {
    const list = await find({ slug: { $in: slugs } }).lean();
    const order = new Map(slugs.map((s, i) => [String(s), i]));
    return list.sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0)).slice(0, limit);
  }
  return find(fallback).sort({ order: 1, createdAt: -1 }).limit(limit).lean();
}

// ---------- Settings (+ menus) ----------
publicRouter.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const [settings, menus] = await Promise.all([Setting.findOne({ key: 'main' }).lean(), Menu.find().lean()]);
    ok(res, {
      settings: settings ?? {},
      menus: {
        header: menus.find((m) => m.location === 'header')?.items ?? [],
        footer: menus.find((m) => m.location === 'footer')?.items ?? [],
      },
    });
  }),
);

// ---------- Home ----------
publicRouter.get(
  '/home',
  asyncHandler(async (_req, res) => {
    const sections = await HomeSection.find({ isActive: true }).sort({ order: 1 }).lean();
    const [categories, totalProducts] = await Promise.all([categoriesWithCount(), Product.countDocuments({ status: 'published' })]);

    const out = [];
    for (const s of sections) {
      const data = (s.data ?? {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
      const limit = Number(data.limit) || undefined;
      let extra: Record<string, unknown> = {};
      switch (s.type) {
        case 'hero_slider':
          extra = { banners: await Banner.find({ isActive: true }).sort({ order: 1 }).lean() };
          break;
        case 'category_grid':
          extra = { categories: categories.filter((c) => c.showOnHome).slice(0, limit ?? 10) };
          break;
        case 'featured_products':
          extra = {
            products: await pickProducts(data.featuredSlugs, { isFeatured: true }, limit ?? 8),
            totalProducts,
          };
          break;
        case 'brand_block': {
          const brand = await Brand.findOne(data.brandSlug ? { slug: data.brandSlug } : { showOnHome: true }).lean();
          extra = {
            brand,
            products: brand ? await pickProducts(data.productSlugs, { brand: brand._id }, limit ?? 5) : [],
          };
          break;
        }
        case 'applications':
          extra = { applications: await Application.find({ isActive: true }).sort({ order: 1 }).limit(limit ?? 6).lean() };
          break;
        case 'faq':
          extra = { faqs: await Faq.find({ isActive: true, group: data.group ?? 'home' }).sort({ order: 1 }).limit(limit ?? 20).lean() };
          break;
      }
      out.push({ key: s.key, type: s.type, order: s.order, title: s.title, subtitle: s.subtitle, data: { ...data, ...extra } });
    }
    ok(res, { sections: out, totalProducts });
  }),
);

// ---------- Categories ----------
publicRouter.get(
  '/categories',
  asyncHandler(async (req, res) => {
    ok(res, req.query.flat === 'true' ? await categoriesWithCount() : await categoryTree());
  }),
);

publicRouter.get(
  '/categories/:slug',
  asyncHandler(async (req, res) => {
    const all = await categoriesWithCount();
    const cat = all.find((c) => c.slug === req.params.slug);
    if (!cat) throw ApiError.notFound('Không tìm thấy danh mục');
    ok(res, { ...cat, children: all.filter((c) => c.parent && String(c.parent) === String(cat._id)) });
  }),
);

// ---------- Products ----------
publicRouter.get(
  '/products',
  validate(productsQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const q = req.query as unknown as ReturnType<typeof productsQuerySchema.parse>;
    const filter: Record<string, unknown> = { status: 'published' };

    if (q.category) {
      const cat = await Category.findOne({ slug: q.category, isActive: true }).select('_id').lean();
      if (!cat) return ok(res, [], { page: q.page, limit: q.limit, total: 0, totalPages: 1 });
      filter.categories = { $in: await subtreeIds(cat._id) };
    }
    if (q.brand) {
      const brand = await Brand.findOne({ slug: q.brand }).select('_id').lean();
      if (!brand) return ok(res, [], { page: q.page, limit: q.limit, total: 0, totalPages: 1 });
      filter.brand = brand._id;
    }
    if (q.featured === 'true') filter.isFeatured = true;
    if (q.q?.trim()) filter.searchText = searchRegex(q.q);

    const sort = { newest: { createdAt: -1 }, name: { name: 1 }, popular: { viewCount: -1, createdAt: -1 } }[q.sort] as Record<string, 1 | -1>;
    const { items, meta } = await paginate(Product, filter, { ...q, sort, select: LIST_SELECT, populate: LIST_POPULATE });
    ok(res, items, meta);
  }),
);

publicRouter.get(
  '/products/:slug',
  asyncHandler(async (req, res) => {
    const product = await Product.findOneAndUpdate(
      { slug: req.params.slug, status: 'published' },
      { $inc: { viewCount: 1 } },
      { new: true },
    )
      .populate('categories', 'name slug')
      .populate('primaryCategory', 'name slug')
      .populate('brand', 'name slug logo country')
      .populate({ path: 'related', match: { status: 'published' }, select: LIST_SELECT, populate: LIST_POPULATE })
      .lean();
    if (!product) throw ApiError.notFound('Không tìm thấy sản phẩm');

    let related = product.related as unknown[];
    if (!related?.length) {
      const catId = (product.primaryCategory as { _id?: unknown } | null)?._id ?? product.categories?.[0];
      related = catId
        ? await Product.find({ status: 'published', _id: { $ne: product._id }, categories: catId })
            .sort({ order: 1, createdAt: -1 })
            .limit(8)
            .select(LIST_SELECT)
            .populate(LIST_POPULATE)
            .lean()
        : [];
    }
    ok(res, { ...product, related });
  }),
);

// ---------- Search (autocomplete) ----------
publicRouter.get(
  '/search',
  asyncHandler(async (req, res) => {
    const q = String(req.query.q ?? '').trim();
    if (!q) return ok(res, []);
    const items = await Product.find({ status: 'published', searchText: searchRegex(q) })
      .sort({ viewCount: -1 })
      .limit(8)
      .select('name slug images')
      .lean();
    ok(res, items.map((p) => ({ name: p.name, slug: p.slug, image: p.images?.[0]?.url ?? null })));
  }),
);

// ---------- Pages / Applications / FAQ ----------
publicRouter.get(
  '/pages/:slug',
  asyncHandler(async (req, res) => {
    const page = await Page.findOne({ slug: req.params.slug, status: 'published' }).lean();
    if (!page) throw ApiError.notFound('Không tìm thấy trang');
    ok(res, page);
  }),
);

publicRouter.get(
  '/applications',
  asyncHandler(async (_req, res) => {
    ok(
      res,
      await Application.find({ isActive: true })
        .sort({ order: 1 })
        .populate({ path: 'relatedProducts', match: { status: 'published' }, select: LIST_SELECT, populate: LIST_POPULATE })
        .lean(),
    );
  }),
);

publicRouter.get(
  '/faqs',
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = { isActive: true };
    if (req.query.group) filter.group = String(req.query.group);
    ok(res, await Faq.find(filter).sort({ order: 1 }).lean());
  }),
);

// ---------- Reviews ----------
publicRouter.get(
  '/products/:slug/reviews',
  asyncHandler(async (req, res) => {
    const product = await Product.findOne({ slug: req.params.slug, status: 'published' }).select('_id').lean();
    if (!product) throw ApiError.notFound('Không tìm thấy sản phẩm');
    const reviews = await Review.find({ product: product._id, status: 'approved' })
      .sort({ createdAt: -1 })
      .select('rating content name createdAt')
      .lean();
    const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
    ok(res, { reviews, count: reviews.length, average: Math.round(average * 10) / 10 });
  }),
);

publicRouter.post(
  '/products/:slug/reviews',
  validate(reviewSchema),
  asyncHandler(async (req, res) => {
    const product = await Product.findOne({ slug: req.params.slug, status: 'published' }).select('_id').lean();
    if (!product) throw ApiError.notFound('Không tìm thấy sản phẩm');
    await Review.create({ ...req.body, product: product._id, status: 'pending' });
    created(res, { received: true, message: 'Cảm ơn bạn! Đánh giá sẽ hiển thị sau khi được duyệt.' });
  }),
);

// ---------- Sitemap / Redirects ----------
publicRouter.get(
  '/sitemap-data',
  asyncHandler(async (_req, res) => {
    const [products, categories, pages] = await Promise.all([
      Product.find({ status: 'published' }).select('slug updatedAt').lean(),
      Category.find({ isActive: true }).select('slug updatedAt').lean(),
      Page.find({ status: 'published' }).select('slug updatedAt').lean(),
    ]);
    const m = (xs: { slug: string; updatedAt?: Date }[]) => xs.map((x) => ({ slug: x.slug, updatedAt: x.updatedAt }));
    ok(res, { products: m(products), categories: m(categories), pages: m(pages) });
  }),
);

publicRouter.get(
  '/redirects',
  asyncHandler(async (_req, res) => {
    ok(res, await Redirect.find().select('from to code -_id').lean());
  }),
);

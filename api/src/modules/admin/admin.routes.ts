/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { Application } from '../../models/Application.js';
import { Banner } from '../../models/Banner.js';
import { Brand } from '../../models/Brand.js';
import { Category } from '../../models/Category.js';
import { Faq } from '../../models/Faq.js';
import { HomeSection } from '../../models/HomeSection.js';
import { Lead } from '../../models/Lead.js';
import { Menu } from '../../models/Menu.js';
import { Page } from '../../models/Page.js';
import { Product } from '../../models/Product.js';
import { Redirect } from '../../models/Redirect.js';
import { Review } from '../../models/Review.js';
import { Setting } from '../../models/Setting.js';
import { requireAuth } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { escapeRegex } from '../../utils/regex.js';
import { revalidateWeb } from '../../utils/revalidate.js';
import { created, ok } from '../../utils/response.js';
import { uniqueSlug } from '../../utils/slug.js';
import { subtreeIds } from '../public/catalog.service.js';
import * as s from './admin.schema.js';
import { crudRouter } from './crud.js';
import { dashboardRouter } from './dashboard.js';
import { leadsAdminRouter } from './leads.admin.js';

export const adminRouter = Router();

// ---------- Products ----------
const products = Router();
products.post(
  '/bulk-delete',
  requireAuth,
  validate(s.idsBody),
  asyncHandler(async (req, res) => {
    const r = await Product.deleteMany({ _id: { $in: req.body.ids } });
    revalidateWeb(['products']);
    ok(res, { deleted: r.deletedCount });
  }),
);
products.post(
  '/bulk-featured',
  requireAuth,
  validate(s.bulkFeatured),
  asyncHandler(async (req, res) => {
    const r = await Product.updateMany({ _id: { $in: req.body.ids } }, { $set: { isFeatured: req.body.value } });
    revalidateWeb(['products', 'home']);
    ok(res, { modified: r.modifiedCount });
  }),
);
products.post(
  '/:id/duplicate',
  requireAuth,
  asyncHandler(async (req, res) => {
    const src = await Product.findById(req.params.id).lean();
    if (!src) throw ApiError.notFound('Không tìm thấy sản phẩm');
    const { _id, createdAt, updatedAt, slug, viewCount, searchText, __v, ...rest } = src as any;
    void [_id, createdAt, updatedAt, slug, viewCount, searchText, __v];
    const name = `${src.name} (bản sao)`;
    const copy = await Product.create({ ...rest, name, slug: await uniqueSlug(Product, name), status: 'draft', viewCount: 0 });
    revalidateWeb(['products']);
    created(res, copy);
  }),
);
products.use(
  crudRouter({
    model: Product,
    tags: ['products', 'home'],
    create: s.productCreate,
    update: s.productUpdate,
    searchFields: ['name', 'sku'],
    filterFields: ['status', 'brand', 'isFeatured'],
    select: '-description -searchText',
    populate: [
      { path: 'primaryCategory', select: 'name slug' },
      { path: 'brand', select: 'name slug' },
    ],
    slugFrom: 'name',
    statusField: 'status',
    beforeSave: (doc, body) => {
      // primaryCategory mặc định = category đầu tiên
      const cats: string[] = body.categories ?? doc.categories?.map(String) ?? [];
      if (body.primaryCategory === undefined && !doc.primaryCategory && cats.length) body.primaryCategory = cats[0];
    },
  }),
);
// lọc theo category (kèm danh mục con) – bọc ngoài list mặc định
adminRouter.get(
  '/products',
  requireAuth,
  asyncHandler(async (req, res, next) => {
    const slug = String(req.query.category ?? '');
    if (!slug) return next();
    const cat = await Category.findOne({ $or: [{ slug }, ...(/^[a-f0-9]{24}$/i.test(slug) ? [{ _id: slug }] : [])] }).select('_id');
    const filter: any = { categories: { $in: cat ? await subtreeIds(cat._id) : [] } };
    const q = String(req.query.q ?? '').trim();
    if (q) filter.name = new RegExp(escapeRegex(q), 'i');
    for (const f of ['status', 'brand'] as const) if (req.query[f]) filter[f] = req.query[f];
    if (req.query.isFeatured) filter.isFeatured = req.query.isFeatured === 'true';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const [items, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).select('-description -searchText')
        .populate('primaryCategory', 'name slug').populate('brand', 'name slug').lean(),
      Product.countDocuments(filter),
    ]);
    ok(res, items, { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
  }),
);
adminRouter.use('/products', products);

// ---------- Categories ----------
adminRouter.use(
  '/categories',
  crudRouter({
    model: Category,
    tags: ['categories', 'products', 'home'],
    create: s.categoryCreate,
    update: s.categoryUpdate,
    searchFields: ['name'],
    filterFields: ['parent', 'isActive', 'showOnHome'],
    sort: { order: 1, name: 1 },
    slugFrom: 'name',
    statusField: 'isActive',
    afterList: async (items) => {
      const counts = await Product.aggregate([{ $unwind: '$categories' }, { $group: { _id: '$categories', n: { $sum: 1 } } }]);
      const map = new Map(counts.map((c) => [String(c._id), c.n]));
      return items.map((c) => ({ ...c, productCount: map.get(String(c._id)) ?? 0 }));
    },
    beforeSave: async (doc, body, isNew) => {
      if (!body.parent) return;
      if (!isNew && String(body.parent) === String(doc._id)) throw ApiError.badRequest('Danh mục không thể là cha của chính nó');
      if (!isNew && (await subtreeIds(doc._id)).some((id) => String(id) === String(body.parent))) {
        throw ApiError.badRequest('Không thể chuyển danh mục vào chính danh mục con của nó');
      }
    },
    beforeDelete: async (doc) => {
      const [products, children] = await Promise.all([
        Product.countDocuments({ categories: doc._id }),
        Category.countDocuments({ parent: doc._id }),
      ]);
      if (products) throw ApiError.conflict(`Danh mục đang có ${products} sản phẩm, không thể xoá`);
      if (children) throw ApiError.conflict(`Danh mục đang có ${children} danh mục con, không thể xoá`);
    },
  }),
);

// ---------- Brands ----------
adminRouter.use(
  '/brands',
  crudRouter({
    model: Brand,
    tags: ['brands', 'products', 'home'],
    create: s.brandCreate,
    update: s.brandUpdate,
    searchFields: ['name'],
    sort: { name: 1 },
    slugFrom: 'name',
    beforeDelete: async (doc) => {
      const n = await Product.countDocuments({ brand: doc._id });
      if (n) throw ApiError.conflict(`Thương hiệu đang có ${n} sản phẩm, không thể xoá`);
    },
  }),
);

// ---------- Banners / Applications / FAQ / Redirects ----------
adminRouter.use('/banners', crudRouter({ model: Banner, tags: ['home'], create: s.bannerCreate, update: s.bannerUpdate, sort: { order: 1 }, statusField: 'isActive' }));
adminRouter.use(
  '/applications',
  crudRouter({
    model: Application, tags: ['applications', 'home'], create: s.applicationCreate, update: s.applicationUpdate,
    searchFields: ['title'], sort: { order: 1 }, slugFrom: 'title', statusField: 'isActive',
  }),
);
adminRouter.use(
  '/faqs',
  crudRouter({
    model: Faq, tags: ['faqs', 'home'], create: s.faqCreate, update: s.faqUpdate,
    searchFields: ['question'], filterFields: ['group', 'isActive'], sort: { group: 1, order: 1 }, statusField: 'isActive',
  }),
);
adminRouter.use(
  '/redirects',
  crudRouter({ model: Redirect, tags: ['redirects'], create: s.redirectCreate, update: s.redirectUpdate, searchFields: ['from', 'to'] }),
);

// ---------- Pages (khoá slug + không xoá trang hệ thống) ----------
adminRouter.use(
  '/pages',
  crudRouter({
    model: Page, tags: ['pages'], create: s.pageCreate, update: s.pageUpdate,
    searchFields: ['title', 'slug'], filterFields: ['status'], sort: { title: 1 }, slugFrom: 'title', statusField: 'status',
    beforeSave: (doc, body, isNew) => {
      if (!isNew && doc.isSystem) delete body.slug;
    },
    beforeDelete: (doc) => {
      if (doc.isSystem) throw ApiError.forbidden('Không thể xoá trang hệ thống');
    },
  }),
);

// ---------- Home sections (chỉ sửa, không thêm/xoá) ----------
adminRouter.use(
  '/home-sections',
  crudRouter({
    model: HomeSection, tags: ['home'], update: s.homeSectionUpdate, sort: { order: 1 },
    statusField: 'isActive', disable: ['create', 'delete'],
  }),
);

// ---------- Reviews ----------
const reviews = Router();
reviews.use(requireAuth);
reviews.patch(
  '/:id/status',
  validate(s.reviewStatus),
  asyncHandler(async (req, res) => {
    const r = await Review.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!r) throw ApiError.notFound('Không tìm thấy đánh giá');
    revalidateWeb(['products']);
    ok(res, r);
  }),
);
reviews.use(
  crudRouter({
    model: Review, tags: ['products'], searchFields: ['name', 'content'], filterFields: ['status', 'product'],
    populate: { path: 'product', select: 'name slug' }, disable: ['create'],
  }),
);
adminRouter.use('/reviews', reviews);

// ---------- Menus ----------
adminRouter.get(
  '/menus/:location',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!['header', 'footer'].includes(String(req.params.location))) throw ApiError.notFound();
    ok(res, (await Menu.findOne({ location: String(req.params.location) as 'header' | 'footer' }).lean()) ?? { location: String(req.params.location), items: [] });
  }),
);
adminRouter.put(
  '/menus/:location',
  requireAuth,
  validate(s.menuUpdate),
  asyncHandler(async (req, res) => {
    if (!['header', 'footer'].includes(String(req.params.location))) throw ApiError.notFound();
    const menu = await Menu.findOneAndUpdate(
      { location: String(req.params.location) as 'header' | 'footer' },
      { $set: { items: req.body.items } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    revalidateWeb(['settings']);
    ok(res, menu);
  }),
);

// ---------- Settings (singleton) ----------
adminRouter.get(
  '/settings',
  requireAuth,
  asyncHandler(async (_req, res) => ok(res, (await Setting.findOne({ key: 'main' }).lean()) ?? {})),
);
adminRouter.put(
  '/settings',
  requireAuth,
  validate(s.settingUpdate),
  asyncHandler(async (req, res) => {
    const doc = await Setting.findOneAndUpdate({ key: 'main' }, { $set: req.body }, { new: true, upsert: true, setDefaultsOnInsert: true });
    revalidateWeb(['settings', 'home', 'products', 'categories', 'pages'], ['/']);
    ok(res, doc);
  }),
);

// ---------- Leads (+ export) & Dashboard ----------
adminRouter.use('/leads', leadsAdminRouter);
adminRouter.use('/dashboard', dashboardRouter);

void Lead;

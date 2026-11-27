import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import type { Types } from 'mongoose';
import { app } from '../../app.js';
import { clearDb, startTestDb, stopTestDb } from '../../test/db.js';
import { Brand, Category, Faq, HomeSection, HOME_SECTION_DEFAULTS, Banner, Product, Review, Setting, Menu, Page, Redirect, Lead } from '../../models/index.js';

beforeAll(async () => {
  await startTestDb();
  await clearDb();
  const root = await Category.create({ name: 'Thanh khử tĩnh điện', slug: 'thanh-khu-tinh-dien', showOnHome: true });
  const child = await Category.create({ name: 'Thanh tầm xa', slug: 'thanh-tam-xa', parent: root._id });
  const other = await Category.create({ name: 'Quạt ion', slug: 'quat-ion' });
  const brand = await Brand.create({ name: 'Eltech Engineers', slug: 'eltech-engineers', showOnHome: true });
  const mk = (name: string, slug: string, cats: Types.ObjectId[], extra = {}) =>
    Product.create({ name, slug, categories: cats, primaryCategory: cats[0], images: [{ url: `/uploads/${slug}.jpg` }], ...extra });
  await mk('Thanh Tầm Xa A1', 'thanh-tam-xa-a1', [child._id], { isFeatured: true, brand: brand._id, viewCount: 5 });
  await mk('Thanh Tầm Xa A2', 'thanh-tam-xa-a2', [child._id], { brand: brand._id });
  await mk('Quạt Ion Đẹp', 'quat-ion-dep', [other._id], { viewCount: 10 });
  await mk('Hàng Nháp', 'hang-nhap', [other._id], { status: 'draft' });
  await Setting.create({ siteName: 'Phú Nguyễn', hotline: '0902 602 202' });
  await Menu.create({ location: 'header', items: [{ label: 'Trang chủ', url: '/' }] });
  await Page.create({ title: 'Giới thiệu', slug: 'gioi-thieu', content: '<p>x</p>' });
  await Page.create({ title: 'Nháp', slug: 'nhap', status: 'draft' });
  await Faq.create({ question: 'Q?', answer: 'A', group: 'home' });
  await Banner.create({ title: 'Slide 1' });
  await Redirect.create({ from: '/old', to: '/new' });
  await HomeSection.insertMany(HOME_SECTION_DEFAULTS.map((s) => ({ ...s, isActive: true })));
}, 120_000);
afterAll(stopTestDb);

describe('public API', () => {
  it('settings gộp menu', async () => {
    const r = await request(app).get('/api/settings');
    expect(r.body.data.settings.siteName).toBe('Phú Nguyễn');
    expect(r.body.data.menus.header).toHaveLength(1);
    expect(r.body.data.menus.footer).toEqual([]);
  });

  it('home trả đủ 8 section đã populate', async () => {
    const r = await request(app).get('/api/home');
    expect(r.status).toBe(200);
    const s = r.body.data.sections;
    expect(s.map((x: { type: string }) => x.type)).toEqual(HOME_SECTION_DEFAULTS.map((x) => x.type));
    const by = (t: string) => s.find((x: { type: string }) => x.type === t).data;
    expect(by('hero_slider').banners).toHaveLength(1);
    expect(by('category_grid').categories[0].productCount).toBe(2); // gồm sản phẩm của danh mục con
    expect(by('featured_products').products).toHaveLength(1);
    expect(by('brand_block').products).toHaveLength(2);
    expect(by('faq').faqs).toHaveLength(1);
  });

  it('categories tree + count; slug', async () => {
    const t = await request(app).get('/api/categories');
    const root = t.body.data.find((c: { slug: string }) => c.slug === 'thanh-khu-tinh-dien');
    expect(root.productCount).toBe(2);
    expect(root.children).toHaveLength(1);
    expect((await request(app).get('/api/categories/quat-ion')).body.data.productCount).toBe(1); // không đếm nháp
    expect((await request(app).get('/api/categories/khong-co')).status).toBe(404);
  });

  it('products: lọc, sắp xếp, phân trang, chỉ published', async () => {
    const all = await request(app).get('/api/products');
    expect(all.body.meta.total).toBe(3);
    const cat = await request(app).get('/api/products?category=thanh-khu-tinh-dien');
    expect(cat.body.meta.total).toBe(2);
    expect((await request(app).get('/api/products?brand=eltech-engineers')).body.meta.total).toBe(2);
    expect((await request(app).get('/api/products?featured=true')).body.data).toHaveLength(1);
    const pop = await request(app).get('/api/products?sort=popular');
    expect(pop.body.data[0].slug).toBe('quat-ion-dep');
    const p = await request(app).get('/api/products?limit=2&page=2');
    expect(p.body.meta).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
    expect(p.body.data).toHaveLength(1);
    expect((await request(app).get('/api/products?sort=bad')).status).toBe(400);
  });

  it('tìm không dấu', async () => {
    const r = await request(app).get('/api/products?q=quat ion');
    expect(r.body.data.map((p: { slug: string }) => p.slug)).toEqual(['quat-ion-dep']);
    const s = await request(app).get('/api/search?q=tam xa');
    expect(s.body.data).toHaveLength(2);
    expect(s.body.data[0]).toHaveProperty('image');
    expect((await request(app).get('/api/search?q=')).body.data).toEqual([]);
    expect((await request(app).get('/api/search?q=(.*')).status).toBe(200); // regex được escape
  });

  it('product detail: tăng viewCount, related tự động, 404 cho draft', async () => {
    const r = await request(app).get('/api/products/thanh-tam-xa-a1');
    expect(r.status).toBe(200);
    expect(r.body.data.viewCount).toBe(6);
    expect(r.body.data.related.map((p: { slug: string }) => p.slug)).toEqual(['thanh-tam-xa-a2']);
    expect(r.body.data.brand.slug).toBe('eltech-engineers');
    expect((await request(app).get('/api/products/hang-nhap')).status).toBe(404);
  });

  it('reviews: gửi -> pending, chỉ hiện sau khi duyệt', async () => {
    const bad = await request(app).post('/api/products/quat-ion-dep/reviews').send({ rating: 9, content: 'x', name: 'a', email: 'bad' });
    expect(bad.status).toBe(400);
    const ok = await request(app).post('/api/products/quat-ion-dep/reviews').send({ rating: 5, content: 'Tốt', name: 'An', email: 'an@x.vn' });
    expect(ok.status).toBe(201);
    expect((await request(app).get('/api/products/quat-ion-dep/reviews')).body.data.count).toBe(0);
    await Review.updateMany({}, { status: 'approved' });
    const list = await request(app).get('/api/products/quat-ion-dep/reviews');
    expect(list.body.data.count).toBe(1);
    expect(list.body.data.average).toBe(5);
    expect(list.body.data.reviews[0]).not.toHaveProperty('email');
  });

  it('pages, faqs, applications, sitemap-data, redirects', async () => {
    expect((await request(app).get('/api/pages/gioi-thieu')).body.data.title).toBe('Giới thiệu');
    expect((await request(app).get('/api/pages/nhap')).status).toBe(404);
    expect((await request(app).get('/api/faqs?group=home')).body.data).toHaveLength(1);
    expect((await request(app).get('/api/faqs?group=zzz')).body.data).toHaveLength(0);
    expect((await request(app).get('/api/applications')).body.data).toEqual([]);
    const sm = (await request(app).get('/api/sitemap-data')).body.data;
    expect(sm.products).toHaveLength(3);
    expect(sm.pages).toHaveLength(1);
    expect((await request(app).get('/api/redirects')).body.data).toEqual([{ from: '/old', to: '/new', code: 301 }]);
  });

  it('leads: validate, honeypot, productSlug -> productRef', async () => {
    const base = { type: 'quote', fullName: 'Nguyễn Văn A', phone: '0902602202' };
    expect((await request(app).post('/api/leads').send({ ...base, phone: '123' })).status).toBe(400);
    expect((await request(app).post('/api/leads').send({ ...base, fullName: '' })).status).toBe(400);
    expect((await request(app).post('/api/leads').send({ ...base, email: 'sai' })).status).toBe(400);

    const bot = await request(app).post('/api/leads').send({ ...base, website: 'http://spam' });
    expect(bot.status).toBe(201);
    expect(await Lead.countDocuments()).toBe(0);

    const r = await request(app).post('/api/leads').send({ ...base, phone: '+84902602202', email: '', productSlug: 'quat-ion-dep' });
    expect(r.status).toBe(201);
    const lead = await Lead.findOne().populate('productRef');
    expect(lead?.phone).toBe('0902602202');
    expect((lead?.productRef as unknown as { slug: string }).slug).toBe('quat-ion-dep');
    expect(lead?.status).toBe('new');
  });
});

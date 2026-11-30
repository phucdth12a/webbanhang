import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../../app.js';
import { clearDb, startTestDb, stopTestDb } from '../../test/db.js';
import { ensureAdmin } from '../../seed/admin.js';
import { Redirect, Category, Page, Lead, Review, Product, HomeSection } from '../../models/index.js';

let auth: Record<string, string>;
const api = (m: 'get' | 'post' | 'put' | 'patch' | 'delete', url: string) => request(app)[m](`/api/admin${url}`).set(auth);

beforeAll(async () => {
  await startTestDb();
  await clearDb();
  await Promise.all([Redirect.init(), Category.init(), Product.init()]);
  await ensureAdmin('admin@test.vn', 'password123');
  const r = await request(app).post('/api/auth/login').send({ email: 'admin@test.vn', password: 'password123' });
  auth = { Authorization: `Bearer ${r.body.data.token}` };
}, 120_000);
afterAll(stopTestDb);

describe('admin auth', () => {
  it('không token -> 401 trên mọi resource', async () => {
    for (const p of ['products', 'categories', 'brands', 'leads', 'dashboard', 'settings']) {
      expect((await request(app).get(`/api/admin/${p}`)).status).toBe(401);
    }
  });
});

describe('categories + products CRUD', () => {
  let catId: string;
  let prodId: string;

  it('tạo category: slug tự sinh, trùng thì -2', async () => {
    const a = await api('post', '/categories').send({ name: 'Thanh khử tĩnh điện' });
    expect(a.status).toBe(201);
    expect(a.body.data.slug).toBe('thanh-khu-tinh-dien');
    catId = a.body.data._id;
    const b = await api('post', '/categories').send({ name: 'Thanh khử tĩnh điện' });
    expect(b.body.data.slug).toBe('thanh-khu-tinh-dien-2');
    await api('delete', `/categories/${b.body.data._id}`);
  });

  it('validate: thiếu tên -> 400; slug tay trùng -> 409', async () => {
    expect((await api('post', '/categories').send({})).status).toBe(400);
    expect((await api('post', '/categories').send({ name: 'X', slug: 'thanh-khu-tinh-dien' })).status).toBe(409);
  });

  it('tạo product, searchText cập nhật khi sửa tên', async () => {
    const r = await api('post', '/products').send({
      name: 'Quạt Ion Đẹp', categories: [catId], images: [{ url: '/uploads/a.jpg' }], specs: [{ label: 'V', value: '24' }],
    });
    expect(r.status).toBe(201);
    prodId = r.body.data._id;
    expect(r.body.data.slug).toBe('quat-ion-dep');
    expect(r.body.data.primaryCategory).toBe(catId);

    const u = await api('put', `/products/${prodId}`).send({ name: 'Thanh Tầm Xa' });
    expect(u.status).toBe(200);
    expect(u.body.data.slug).toBe('quat-ion-dep'); // slug giữ nguyên
    const doc = await Product.findById(prodId).select('+searchText');
    expect(doc?.searchText).toBe('thanh tam xa');
    // public search thấy tên mới
    expect((await request(app).get('/api/search?q=tam xa')).body.data).toHaveLength(1);
  });

  it('list có lọc/tìm/phân trang + lọc theo category', async () => {
    const l = await api('get', '/products?q=tầm&status=published');
    expect(l.body.meta.total).toBe(1);
    expect(l.body.data[0]).not.toHaveProperty('description');
    expect((await api('get', '/products?category=thanh-khu-tinh-dien')).body.meta.total).toBe(1);
    expect((await api('get', '/products?category=khong-co')).body.meta.total).toBe(0);
  });

  it('duplicate / status / bulk', async () => {
    const d = await api('post', `/products/${prodId}/duplicate`);
    expect(d.status).toBe(201);
    expect(d.body.data.status).toBe('draft');
    expect(d.body.data.slug).toBe('thanh-tam-xa-ban-sao');
    const st = await api('patch', `/products/${d.body.data._id}/status`).send({ status: 'published' });
    expect(st.body.data.status).toBe('published');
    const bf = await api('post', '/products/bulk-featured').send({ ids: [prodId, d.body.data._id], value: true });
    expect(bf.body.data.modified).toBe(2);
    const bd = await api('post', '/products/bulk-delete').send({ ids: [d.body.data._id] });
    expect(bd.body.data.deleted).toBe(1);
  });

  it('xoá category đang có sản phẩm -> 409; cây: không tự làm cha', async () => {
    const del = await api('delete', `/categories/${catId}`);
    expect(del.status).toBe(409);
    expect((await api('put', `/categories/${catId}`).send({ parent: catId })).status).toBe(400);
    const list = await api('get', '/categories');
    expect(list.body.data[0].productCount).toBe(1);
  });

  it('xoá product rồi xoá được category; id lạ -> 404', async () => {
    expect((await api('delete', `/products/${prodId}`)).status).toBe(200);
    expect((await api('get', `/products/${prodId}`)).status).toBe(404);
    expect((await api('get', '/products/not-an-id')).status).toBe(404);
    expect((await api('delete', `/categories/${catId}`)).status).toBe(200);
  });
});

describe('reorder / brands / pages / home-sections', () => {
  it('reorder banners', async () => {
    const a = (await api('post', '/banners').send({ title: 'A', order: 1 })).body.data._id;
    const b = (await api('post', '/banners').send({ title: 'B', order: 2 })).body.data._id;
    await api('patch', '/banners/reorder').send({ items: [{ id: a, order: 2 }, { id: b, order: 1 }] }).expect(200);
    const l = await api('get', '/banners');
    expect(l.body.data.map((x: { title: string }) => x.title)).toEqual(['B', 'A']);
  });

  it('trang hệ thống: không đổi slug, không xoá', async () => {
    const p = await Page.create({ title: 'Giới thiệu', slug: 'gioi-thieu', isSystem: true });
    const u = await api('put', `/pages/${p._id}`).send({ title: 'Về chúng tôi', slug: 'khac' });
    expect(u.body.data.slug).toBe('gioi-thieu');
    expect(u.body.data.title).toBe('Về chúng tôi');
    expect((await api('delete', `/pages/${p._id}`)).status).toBe(403);
  });

  it('home-sections: bật/tắt, sửa; không tạo/xoá', async () => {
    const s = await HomeSection.create({ key: 'faq', type: 'faq', order: 1 });
    const r = await api('patch', `/home-sections/${s._id}/status`).send({ isActive: false });
    expect(r.body.data.isActive).toBe(false);
    expect((await api('put', `/home-sections/${s._id}`).send({ title: 'Mới' })).body.data.title).toBe('Mới');
    expect((await api('post', '/home-sections').send({})).status).toBe(404);
    expect((await api('delete', `/home-sections/${s._id}`)).status).toBe(404);
  });

  it('brand xoá khi có sản phẩm -> 409', async () => {
    const b = (await api('post', '/brands').send({ name: 'Fraser' })).body.data;
    await Product.create({ name: 'P', slug: 'p', brand: b._id });
    expect((await api('delete', `/brands/${b._id}`)).status).toBe(409);
  });
});

describe('settings / menus / leads / reviews / dashboard', () => {
  it('settings upsert + public thấy', async () => {
    expect((await api('put', '/settings').send({ siteName: 'Phú Nguyễn', hotline: '0902602202', emails: ['a@b.vn'] })).status).toBe(200);
    expect((await api('get', '/settings')).body.data.hotline).toBe('0902602202');
    expect((await request(app).get('/api/settings')).body.data.settings.siteName).toBe('Phú Nguyễn');
  });

  it('menu lồng cấp', async () => {
    const items = [{ label: 'Sản phẩm', url: '/cua-hang/', children: [{ label: 'Quạt', url: '/q/' }] }, { label: 'BÁO GIÁ NGAY', url: '/bao-gia/', isButton: true }];
    expect((await api('put', '/menus/header').send({ items })).status).toBe(200);
    const m = await request(app).get('/api/settings');
    expect(m.body.data.menus.header[0].children[0].label).toBe('Quạt');
    expect(m.body.data.menus.header[1].isButton).toBe(true);
    expect((await api('get', '/menus/xxx')).status).toBe(404);
  });

  it('leads: lọc, cập nhật trạng thái/ghi chú, export CSV', async () => {
    await Lead.create([
      { type: 'quote', fullName: 'Nguyễn A', phone: '0902602202', message: '=cmd|calc' },
      { type: 'contact', fullName: 'Trần B', phone: '0912345678' },
    ]);
    expect((await api('get', '/leads?type=quote')).body.meta.total).toBe(1);
    expect((await api('get', '/leads?q=0912')).body.meta.total).toBe(1);
    const id = (await api('get', '/leads?type=quote')).body.data[0]._id;
    const u = await api('put', `/leads/${id}`).send({ status: 'contacted', note: 'Đã gọi' });
    expect(u.body.data.status).toBe('contacted');
    expect((await api('put', `/leads/${id}`).send({ status: 'bad' })).status).toBe(400);
    const csv = await api('get', '/leads/export?type=quote');
    expect(csv.headers['content-type']).toMatch(/text\/csv/);
    expect(csv.text).toContain('Nguyễn A');
    expect(csv.text).toContain(`"'=cmd|calc"`);
    expect(csv.text).not.toContain('Trần B');
    const today = new Date().toISOString().slice(0, 10);
    expect((await api('get', `/leads?from=${today}&to=${today}`)).body.meta.total).toBe(2);
  });

  it('reviews: duyệt / từ chối', async () => {
    const p = await Product.create({ name: 'RP', slug: 'rp' });
    const rv = await Review.create({ product: p._id, rating: 4, content: 'ok', name: 'n', email: 'e@x.vn' });
    expect((await api('get', '/reviews?status=pending')).body.meta.total).toBe(1);
    expect((await api('patch', `/reviews/${rv._id}/status`).send({ status: 'approved' })).body.data.status).toBe('approved');
    expect((await api('patch', `/reviews/${rv._id}/status`).send({ status: 'zzz' })).status).toBe(400);
  });

  it('dashboard', async () => {
    const d = (await api('get', '/dashboard')).body.data;
    expect(d.leadsToday).toBe(2);
    expect(d.leads30d).toBe(2);
    expect(d.newLeads).toBe(1);
    expect(d.leadsByDay).toHaveLength(30);
    expect(d.leadsByDay.reduce((s: number, x: { count: number }) => s + x.count, 0)).toBe(2);
    expect(d.latestLeads).toHaveLength(2);
    expect(d.topProducts.length).toBeGreaterThan(0);
  });

  it('redirects CRUD + validate', async () => {
    expect((await api('post', '/redirects').send({ from: 'old', to: '/new' })).status).toBe(400);
    expect((await api('post', '/redirects').send({ from: '/old', to: '/new' })).body.data.code).toBe(301);
    expect((await api('post', '/redirects').send({ from: '/old', to: '/x' })).status).toBe(409);
  });
});

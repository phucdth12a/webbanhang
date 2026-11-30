import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import { app } from '../../app.js';
import { env } from '../../config/env.js';
import { clearDb, startTestDb, stopTestDb } from '../../test/db.js';
import { ensureAdmin } from '../../seed/admin.js';
import { Media } from '../../models/Media.js';

let auth: Record<string, string>;
const png = (w: number, h: number) =>
  sharp({ create: { width: w, height: h, channels: 3, background: '#155BB8' } }).png().toBuffer();
const disk = (url: string) => path.join(path.resolve(env.UPLOAD_DIR), url.split('/uploads/')[1]);

beforeAll(async () => {
  await startTestDb();
  await clearDb();
  await ensureAdmin('admin@test.vn', 'password123');
  const r = await request(app).post('/api/auth/login').send({ email: 'admin@test.vn', password: 'password123' });
  auth = { Authorization: `Bearer ${r.body.data.token}` };
}, 120_000);
afterAll(async () => {
  await stopTestDb();
  fs.rmSync(path.resolve(env.UPLOAD_DIR), { recursive: true, force: true });
});

describe('media upload', () => {
  it('không token -> 401', async () => {
    expect((await request(app).post('/api/admin/media')).status).toBe(401);
  });

  it('upload ảnh lớn: resize 1920, tạo webp, trả URL tuyệt đối mở được', async () => {
    const r = await request(app)
      .post('/api/admin/media')
      .set(auth)
      .field('folder', 'San Pham')
      .attach('files', await png(2400, 1200), { filename: 'Ảnh Quạt Ion.png', contentType: 'image/png' });
    expect(r.status).toBe(201);
    const m = r.body.data[0];
    expect(m.width).toBe(1920);
    expect(m.height).toBe(960);
    expect(m.folder).toBe('san-pham');
    expect(m.url).toMatch(/^http:\/\/localhost:4000\/uploads\/san-pham\/\d{4}\/\d{2}\/[a-f0-9]{8}-anh-quat-ion\.png$/);
    expect(m.webpUrl).toMatch(/\.webp$/);
    expect(fs.existsSync(disk(m.url))).toBe(true);
    expect(fs.existsSync(disk(m.webpUrl))).toBe(true);

    // file được serve qua /uploads với cache dài
    const file = await request(app).get(new URL(m.url).pathname);
    expect(file.status).toBe(200);
    expect(file.headers['cache-control']).toMatch(/max-age=2592000/);
  });

  it('upload nhiều file; ảnh nhỏ không bị phóng to', async () => {
    const r = await request(app)
      .post('/api/admin/media')
      .set(auth)
      .attach('files', await png(100, 50), 'a.png')
      .attach('files', await sharp({ create: { width: 64, height: 64, channels: 3, background: '#fff' } }).jpeg().toBuffer(), 'b.jpg');
    expect(r.status).toBe(201);
    expect(r.body.data).toHaveLength(2);
    expect(r.body.data[0].width).toBe(100);
    expect(r.body.data[1].url).toMatch(/\.jpg$/);
  });

  it('từ chối: sai định dạng, file giả mạo, quá 5MB, SVG độc, không có file', async () => {
    const txt = await request(app).post('/api/admin/media').set(auth).attach('files', Buffer.from('hello'), { filename: 'a.txt', contentType: 'text/plain' });
    expect(txt.status).toBe(400);
    const fake = await request(app).post('/api/admin/media').set(auth).attach('files', Buffer.from('not an image'), { filename: 'a.png', contentType: 'image/png' });
    expect(fake.status).toBe(400);
    const big = await request(app).post('/api/admin/media').set(auth).attach('files', Buffer.alloc(5 * 1024 * 1024 + 10), { filename: 'big.png', contentType: 'image/png' });
    expect(big.status).toBe(413);
    const evil = await request(app).post('/api/admin/media').set(auth).attach('files', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), { filename: 'x.svg', contentType: 'image/svg+xml' });
    expect(evil.status).toBe(400);
    expect((await request(app).post('/api/admin/media').set(auth)).status).toBe(400);
  });

  it('svg sạch được chấp nhận', async () => {
    const r = await request(app).post('/api/admin/media').set(auth).attach('files', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>'), { filename: 'logo.svg', contentType: 'image/svg+xml' });
    expect(r.status).toBe(201);
    expect(r.body.data[0].mimeType).toBe('image/svg+xml');
  });

  it('list lọc folder + phân trang, sửa alt, xoá (file + record)', async () => {
    const all = await request(app).get('/api/admin/media').set(auth);
    expect(all.body.meta.total).toBe(4);
    const f = await request(app).get('/api/admin/media?folder=san-pham').set(auth);
    expect(f.body.meta.total).toBe(1);
    expect((await request(app).get('/api/admin/media/folders').set(auth)).body.data).toEqual(['san-pham']);

    const m = f.body.data[0];
    const u = await request(app).put(`/api/admin/media/${m._id}`).set(auth).send({ alt: 'Quạt ion' });
    expect(u.body.data.alt).toBe('Quạt ion');

    const del = await request(app).delete(`/api/admin/media/${m._id}`).set(auth);
    expect(del.status).toBe(200);
    expect(fs.existsSync(disk(m.url))).toBe(false);
    expect(fs.existsSync(disk(m.webpUrl))).toBe(false);
    expect(await Media.findById(m._id)).toBeNull();
    expect((await request(app).delete(`/api/admin/media/${m._id}`).set(auth)).status).toBe(404);
  });
});

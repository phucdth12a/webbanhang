import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../app.js';
import { clearDb, startTestDb, stopTestDb } from '../../test/db.js';
import { ensureAdmin } from '../../seed/admin.js';

beforeAll(startTestDb, 120_000);
afterAll(stopTestDb);
beforeEach(async () => {
  await clearDb();
  await ensureAdmin('admin@test.vn', 'password123');
});

const login = (email = 'admin@test.vn', password = 'password123') =>
  request(app).post('/api/auth/login').send({ email, password });

describe('auth', () => {
  it('login đúng trả token + cookie, không lộ passwordHash', async () => {
    const res = await login();
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
    expect(res.headers['set-cookie']?.[0]).toMatch(/HttpOnly/);
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash/);
  });

  it('login sai -> 401', async () => {
    expect((await login('admin@test.vn', 'wrong')).status).toBe(401);
    expect((await login('nobody@test.vn', 'password123')).status).toBe(401);
  });

  it('route admin không token -> 401', async () => {
    expect((await request(app).get('/api/admin/users')).status).toBe(401);
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
  });

  it('me + admin users với token', async () => {
    const { token } = (await login()).body.data;
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.body.data.email).toBe('admin@test.vn');
    const list = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.meta.total).toBe(1);
    expect(JSON.stringify(list.body)).not.toMatch(/passwordHash/);
  });

  it('editor không vào được /admin/users (403)', async () => {
    const { token } = (await login()).body.data;
    const auth = { Authorization: `Bearer ${token}` };
    const c = await request(app)
      .post('/api/admin/users')
      .set(auth)
      .send({ name: 'Ed', email: 'ed@test.vn', password: 'password123', role: 'editor' });
    expect(c.status).toBe(201);
    const edToken = (await login('ed@test.vn')).body.data.token;
    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${edToken}`);
    expect(res.status).toBe(403);
  });

  it('đổi mật khẩu', async () => {
    const { token } = (await login()).body.data;
    const auth = { Authorization: `Bearer ${token}` };
    const bad = await request(app).put('/api/auth/change-password').set(auth).send({ currentPassword: 'x', newPassword: 'newpassword1' });
    expect(bad.status).toBe(400);
    const good = await request(app).put('/api/auth/change-password').set(auth).send({ currentPassword: 'password123', newPassword: 'newpassword1' });
    expect(good.status).toBe(200);
    expect((await login('admin@test.vn', 'newpassword1')).status).toBe(200);
  });

  it('rate limit login: lần thứ 11 -> 429', async () => {
    let last = 0;
    for (let i = 0; i < 11; i++) last = (await login('admin@test.vn', 'wrong')).status;
    expect(last).toBe(429);
  });
});

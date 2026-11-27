import { describe, it, expect } from 'vitest';
import request from 'supertest';
import express from 'express';
import { z } from 'zod';
import { app } from './app.js';
import { validate } from './middlewares/validate.js';
import { errorHandler } from './middlewares/error.js';
import { toSlug } from './utils/slug.js';
import { parsePaging } from './utils/pagination.js';

describe('app', () => {
  it('health ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('unknown route -> 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
  });

  it('validation error -> 400 standard format', async () => {
    const a = express();
    a.use(express.json());
    a.post('/x', validate(z.object({ name: z.string().min(1) })), (_req, res) => res.json({}));
    a.use(errorHandler);
    const res = await request(a).post('/x').send({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details[0].path).toBe('name');
  });

  it('invalid JSON -> 400', async () => {
    const res = await request(app).post('/api/x').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('utils', () => {
  it('toSlug removes diacritics', () => {
    expect(toSlug('Thanh Khử Tĩnh Điện Đẹp')).toBe('thanh-khu-tinh-dien-dep');
  });
  it('parsePaging clamps', () => {
    expect(parsePaging('0', '999')).toEqual({ page: 1, limit: 100 });
    expect(parsePaging(undefined, undefined)).toEqual({ page: 1, limit: 12 });
  });
});

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../../app.js';
import { startTestDb, stopTestDb } from '../../test/db.js';

beforeAll(startTestDb, 120_000);
afterAll(stopTestDb);

describe('POST /api/leads rate limit', () => {
  it('lần thứ 6 trong 1 phút -> 429', async () => {
    const body = { type: 'contact', fullName: 'A', phone: '0902602202' };
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await request(app).post('/api/leads').send(body)).status);
    expect(statuses).toEqual([201, 201, 201, 201, 201, 429]);
  });
});

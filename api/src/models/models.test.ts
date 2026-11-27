import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Product, Lead, Category, removeDiacritics, HOME_SECTION_DEFAULTS, HOME_SECTION_TYPES } from './index.js';

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe('models', () => {
  it('removeDiacritics', () => {
    expect(removeDiacritics('Thanh Khử Tĩnh Điện Đẹp')).toBe('thanh khu tinh dien dep');
  });

  it('creates and reads a Product with searchText and defaults', async () => {
    const cat = await Category.create({ name: 'Quạt ion', slug: 'quat-ion' });
    const p = await Product.create({
      name: 'Quạt Khử Tĩnh Điện',
      slug: 'quat-khu-tinh-dien',
      categories: [cat._id],
      primaryCategory: cat._id,
      specs: [{ label: 'Điện áp', value: '24V' }],
      images: [{ url: '/uploads/a.jpg' }],
    });
    const found = await Product.findOne({ slug: 'quat-khu-tinh-dien' }).select('+searchText');
    expect(found?.price).toBeNull();
    expect(found?.priceText).toBe('Liên hệ');
    expect(found?.status).toBe('published');
    expect(found?.searchText).toBe('quat khu tinh dien');
    expect(String(found?._id)).toBe(String(p._id));

    const withCount = await Category.findById(cat._id).populate('productCount');
    expect((withCount?.toJSON() as { productCount?: number }).productCount).toBe(1);
  });

  it('creates and reads a Lead', async () => {
    const l = await Lead.create({ type: 'quote', fullName: 'Nguyễn Văn A', phone: '0902602202' });
    const found = await Lead.findById(l._id);
    expect(found?.status).toBe('new');
    expect(found?.type).toBe('quote');
    await expect(Lead.create({ type: 'quote', fullName: 'x' })).rejects.toThrow();
  });

  it('home section defaults cover all types in order', () => {
    expect(HOME_SECTION_DEFAULTS.map((s) => s.type)).toEqual([...HOME_SECTION_TYPES]);
  });
});

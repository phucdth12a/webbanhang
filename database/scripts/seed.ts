/**
 * Seed MongoDB từ seed-data/*.json.
 *   npm run seed          upsert theo slug
 *   npm run seed:fresh    xoá toàn bộ dữ liệu rồi seed lại (cả leads, users!)
 * Dùng chung model với api/ (import tương đối) nên không lặp schema.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = path.resolve(ROOT, '../api');
const SEED = path.join(ROOT, 'seed-data');
const FRESH = process.argv.includes('--fresh');

// Nạp env: ưu tiên biến đã có, rồi database/.env, rồi api/.env (trước khi import module của api)
for (const file of [path.join(ROOT, '.env'), path.join(API, '.env')]) {
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const { connectDb } = await import('../../api/src/config/db.js');
const { env } = await import('../../api/src/config/env.js');
const M = await import('../../api/src/models/index.js');
const { ensureAdmin } = await import('../../api/src/seed/admin.js');
const { storage } = await import('../../api/src/storage/index.js');
const { CloudinaryStorage } = await import('../../api/src/storage/CloudinaryStorage.js');
const requireApi = createRequire(path.join(API, 'package.json'));
const sharp = requireApi('sharp') as any;

const read = <T = any>(name: string): T => JSON.parse(fs.readFileSync(path.join(SEED, `${name}.json`), 'utf8'));
const log = (...a: unknown[]) => console.log(...a);

// ------------------------------------------------------------------ ảnh
const IMG_SRC = path.join(SEED, 'images');
const UPLOAD_ROOT = path.resolve(API, env.UPLOAD_DIR);
const IMG_DEST = path.join(UPLOAD_ROOT, 'seed');
const MIME: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' };
const remoteUrls = new Map<string, string>(); // tên file -> URL Cloudinary (khi đã cấu hình)
const useCloud = storage instanceof CloudinaryStorage;
const urlFor = (name: string) => remoteUrls.get(name) ?? `${env.PUBLIC_URL.replace(/\/$/, '')}/uploads/seed/${name}`;

async function seedImages() {
  if (!fs.existsSync(IMG_SRC)) {
    console.warn('! Chưa có seed-data/images – chạy `npm run crawl` trước. Bỏ qua ảnh.');
    return 0;
  }
  fs.mkdirSync(IMG_DEST, { recursive: true });
  let n = 0;
  for (const name of fs.readdirSync(IMG_SRC)) {
    const ext = path.extname(name).toLowerCase();
    if (!MIME[ext]) continue;
    const src = path.join(IMG_SRC, name);
    fs.copyFileSync(src, path.join(IMG_DEST, name));
    if (useCloud) remoteUrls.set(name, (await storage.save(`seed/${name}`, fs.readFileSync(src))).url);
    let width: number | undefined;
    let height: number | undefined;
    if (ext !== '.svg') {
      try {
        const meta = await sharp(src).metadata();
        width = meta.width;
        height = meta.height;
      } catch { /* bỏ qua ảnh hỏng */ }
    }
    await M.Media.updateOne(
      { key: `seed/${name}` },
      { $set: { filename: name, url: urlFor(name), key: `seed/${name}`, mimeType: MIME[ext], size: fs.statSync(src).size, width, height, folder: 'seed' } },
      { upsert: true },
    );
    n++;
  }
  return n;
}

/** Thay mọi "images/<file>" trong dữ liệu (kể cả trong HTML) bằng URL ảnh đã copy. */
function rewriteImages<T>(data: T): T {
  const json = JSON.stringify(data).replace(
    /(?<![\w/.-])images\/([\w.\-%]+\.(?:jpe?g|png|webp|gif|svg))/gi,
    (_m, file) => urlFor(file),
  );
  return JSON.parse(json);
}

// ------------------------------------------------------------------ helpers
const strip = (obj: Record<string, any>, ...keys: string[]) => {
  const o = { ...obj };
  for (const k of keys) delete o[k];
  return o;
};

async function upsertBySlug(Model: any, doc: Record<string, any>) {
  const existing = await Model.findOne({ slug: doc.slug });
  if (existing) {
    existing.set(doc);
    return existing.save(); // save() để chạy hook (searchText)
  }
  return Model.create(doc);
}

async function main() {
  await connectDb();
  const db = M.User.db;

  if (FRESH) {
    log('⚠ --fresh: xoá toàn bộ dữ liệu');
    for (const m of Object.values(db.models) as any[]) await m.deleteMany({});
  }
  for (const m of Object.values(db.models) as any[]) await m.init(); // tạo index tuần tự

  const mediaCount = await seedImages();
  log(`✔ ảnh: ${mediaCount} file -> ${path.relative(process.cwd(), IMG_DEST)}`);

  // settings
  const settings = rewriteImages(read('settings'));
  await M.Setting.updateOne({ key: 'main' }, { $set: settings }, { upsert: true });
  log('✔ settings');

  // brands
  const brandId = new Map<string, any>();
  for (const b of read<any[]>('brands')) brandId.set(b.slug, (await upsertBySlug(M.Brand, rewriteImages(b)))._id);
  log(`✔ brands: ${brandId.size}`);

  // categories
  const catId = new Map<string, any>();
  for (const c of rewriteImages(read<any[]>('categories'))) catId.set(c.slug, (await upsertBySlug(M.Category, strip(c, 'parent')))._id);
  log(`✔ categories: ${catId.size}`);

  // products (2 lượt: tạo trước, gán related sau)
  const products = rewriteImages(read<any[]>('products'));
  const prodId = new Map<string, any>();
  for (const p of products) {
    const doc = {
      ...strip(p, 'related', 'brand', 'categories', 'primaryCategory'),
      categories: p.categories.map((s: string) => catId.get(s)).filter(Boolean),
      primaryCategory: catId.get(p.primaryCategory),
      brand: p.brand ? brandId.get(p.brand) : undefined,
    };
    prodId.set(p.slug, (await upsertBySlug(M.Product, doc))._id);
  }
  for (const p of products) {
    await M.Product.updateOne({ slug: p.slug }, { $set: { related: p.related.map((s: string) => prodId.get(s)).filter(Boolean) } });
  }
  log(`✔ products: ${prodId.size}`);

  // applications
  let apps = 0;
  for (const a of rewriteImages(read<any[]>('applications'))) {
    await upsertBySlug(M.Application, {
      ...strip(a, 'detailProductSlug', 'categorySlug'),
      relatedProducts: a.relatedProducts.map((s: string) => prodId.get(s)).filter(Boolean),
    });
    apps++;
  }
  log(`✔ applications: ${apps}`);

  // pages
  for (const p of rewriteImages(read<any[]>('pages'))) {
    await upsertBySlug(M.Page, { ...strip(p, 'lead'), subtitle: p.lead });
  }
  log('✔ pages');

  // faqs
  for (const f of read<any[]>('faqs')) await M.Faq.updateOne({ question: f.question }, { $set: f }, { upsert: true });
  log('✔ faqs');

  // banners
  for (const b of rewriteImages(read<any[]>('banners'))) await M.Banner.updateOne({ title: b.title }, { $set: b }, { upsert: true });
  log('✔ banners');

  // home sections
  for (const s of rewriteImages(read<any[]>('home-sections'))) await M.HomeSection.updateOne({ key: s.key }, { $set: s }, { upsert: true });
  log('✔ home-sections');

  // menus: gán type/refId theo URL
  const pageSlugs = new Set((await M.Page.find().select('slug').lean()).map((p: any) => p.slug));
  const pageIds = new Map((await M.Page.find().select('slug').lean()).map((p: any) => [p.slug, p._id]));
  const mapItem = (it: any): any => {
    const cat = it.url?.match(/^\/danh-muc-san-pham\/([^/]+)\/?$/);
    const pg = it.url?.match(/^\/([^/]+)\/?$/);
    const out = { ...it, children: (it.children ?? []).map(mapItem) };
    if (cat && catId.has(cat[1])) return { ...out, type: 'category', refId: catId.get(cat[1]) };
    if (pg && pageSlugs.has(pg[1])) return { ...out, type: 'page', refId: pageIds.get(pg[1]) };
    return out;
  };
  for (const m of read<any[]>('menus')) {
    await M.Menu.updateOne({ location: m.location }, { $set: { items: m.items.map(mapItem) } }, { upsert: true });
  }
  log('✔ menus');

  // admin
  const email = env.ADMIN_EMAIL || 'admin@example.com';
  const password = env.ADMIN_PASSWORD || 'change-me-123';
  if (!env.ADMIN_EMAIL) console.warn('! ADMIN_EMAIL/ADMIN_PASSWORD chưa đặt, dùng mặc định admin@example.com / change-me-123');
  await ensureAdmin(email, password);
  log(`✔ admin: ${email}`);

  log('\nXong. Thử: GET http://localhost:4000/api/home');
  await db.close();
}

main().catch(async (e) => {
  console.error(e);
  process.exit(1);
});

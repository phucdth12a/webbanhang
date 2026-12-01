/**
 * Crawl shanabelts.com -> database/seed-data/*.json (+ images/).
 * Chạy: npm run crawl            (dùng cache HTML trong .cache-shana/ nếu có)
 *       npm run crawl -- --fresh (tải lại tất cả)
 * Chỉ dùng cho demo cá nhân. Delay 500ms giữa các request, retry 3 lần.
 *
 * Nguồn gồm: 35 "sản phẩm" (phân trang /products/1..3), cây danh mục trong menu, slider trang chủ.
 * Logo/favicon không crawl mà lấy từ seed-data/assets/ (được commit).
 */
import axios from 'axios';
import * as cheerio from 'cheerio';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = 'https://shanabelts.com';
const UA = 'Mozilla/5.0 (compatible; DemoCrawler/1.0)';
const DELAY = 500;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'seed-data');
const IMG_DIR = path.join(OUT, 'images');
const ASSETS = path.join(OUT, 'assets');
const CACHE = path.join(ROOT, '.cache-shana');
const FRESH = process.argv.includes('--fresh');

fs.mkdirSync(IMG_DIR, { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clean = (s?: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();
const write = (name: string, data: unknown) => fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(data, null, 2) + '\n');

// ---------------------------------------------------------------- http
let lastReq = 0;
async function withRetry<T>(fn: () => Promise<T>, label: string): Promise<T> {
  let err: unknown;
  for (let i = 1; i <= 3; i++) {
    try {
      const wait = lastReq + DELAY - Date.now();
      if (wait > 0) await sleep(wait);
      lastReq = Date.now();
      return await fn();
    } catch (e) {
      err = e;
      console.warn(`  retry ${i}/3 ${label}: ${(e as Error).message}`);
      await sleep(1000 * i);
    }
  }
  throw err;
}

async function getHtml(url: string): Promise<string> {
  const file = path.join(CACHE, Buffer.from(url).toString('base64url').slice(0, 120) + '.html');
  if (!FRESH && fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const res = await withRetry(() => axios.get<string>(url, { headers: { 'User-Agent': UA }, timeout: 30000, responseType: 'text' }), url);
  fs.writeFileSync(file, res.data);
  return res.data;
}
const load = async (url: string) => cheerio.load(await getHtml(url));
const abs = (u: string) => new URL(u.replace(/^\/\/shanabelts\.com\/+/, '/'), ORIGIN + '/').toString();
const lastSeg = (url: string) => new URL(abs(url)).pathname.split('/').filter(Boolean).pop() ?? '';

// ---------------------------------------------------------------- images
const imageMap = new Map<string, string>();

/** '/458x452-upload-123.png' -> '/upload-123.png' (bản gốc). */
const originalImageUrl = (u: string) => abs(u).replace(/\/(?:\d+x\d+-)(upload|files)-/, '/$1-');

async function downloadImage(rawUrl?: string | null, prefix = ''): Promise<string | undefined> {
  if (!rawUrl || rawUrl.startsWith('data:')) return undefined;
  const full = abs(rawUrl.trim());
  if (imageMap.has(full)) return imageMap.get(full);
  if (new URL(full).host !== new URL(ORIGIN).host) return undefined; // ảnh hotlink Facebook CDN đã hết hạn
  const candidates = [...new Set([originalImageUrl(full), full])];
  for (const url of candidates) {
    const name = prefix + path.basename(new URL(url).pathname);
    const dest = path.join(IMG_DIR, name);
    try {
      if (!fs.existsSync(dest)) {
        const res = await withRetry(() => axios.get<ArrayBuffer>(url, { headers: { 'User-Agent': UA }, responseType: 'arraybuffer', timeout: 60000 }), url);
        if (!String(res.headers['content-type'] ?? '').startsWith('image/')) throw new Error('không phải ảnh');
        fs.writeFileSync(dest, Buffer.from(res.data));
      }
      imageMap.set(full, name);
      return name;
    } catch {
      /* thử candidate tiếp theo */
    }
  }
  console.warn(`  ! không tải được ảnh: ${full}`);
  return undefined;
}
const ref = (name?: string) => (name ? `images/${name}` : undefined);

// ---------------------------------------------------------------- text helpers
const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const titleCase = (s: string) =>
  s.toLowerCase().replace(/(^|[\s/(-])(\p{L})/gu, (_m, a, b) => a + b.toUpperCase()).replace(/\b(Pu|Pvc|Mxl|Xl|Gt|Cfw|Poly)\b/g, (m) => m.toUpperCase());

/** Làm sạch HTML mô tả: bỏ style rác (mso-*), h1 -> h2, tải ảnh nội bộ về local. */
async function cleanHtml(html: string): Promise<string> {
  const $ = cheerio.load(`<div id="r">${html}</div>`, null, false);
  const root = $('#r');
  root.find('script,style,iframe').remove();
  for (const el of root.find('img').toArray()) {
    const local = await downloadImage($(el).attr('src'));
    if (!local) {
      $(el).remove();
      continue;
    }
    $(el).attr({ src: ref(local)!, loading: 'lazy' });
    $(el).removeAttr('style').removeAttr('class').removeAttr('width').removeAttr('height');
  }
  root.find('*').each((_, el) => {
    const st = $(el).attr('style');
    if (st) {
      const align = st.match(/text-align:\s*(left|center|right|justify)/i)?.[1];
      if (align) $(el).attr('style', `text-align:${align}`);
      else $(el).removeAttr('style');
    }
    $(el).removeAttr('class');
  });
  root.find('h1').each((_, el) => {
    el.tagName = 'h2';
  });
  root.find('span').each((_, el) => {
    $(el).replaceWith($(el).contents());
  });
  root.find('p').each((_, el) => {
    if (!clean($(el).text()) && !$(el).find('img').length) $(el).remove();
  });
  return root.html()!.replace(/ /g, ' ').trim();
}

// ---------------------------------------------------------------- crawl
interface Cat {
  name: string;
  slug: string;
  parent: string | null;
  order: number;
}

async function crawlCategories(): Promise<Cat[]> {
  const $ = await load(ORIGIN + '/');
  const cats: Cat[] = [];
  const menu = $('li.has-dropdown > ul.dropdown-menu').first();
  menu.children('li').each((i, li) => {
    const a = $(li).children('a').first();
    const slug = lastSeg(a.attr('href')!);
    cats.push({ name: titleCase(clean(a.text())), slug, parent: null, order: i });
    $(li)
      .find('> ul.dropdown-menu > li > a')
      .each((j, c) => {
        cats.push({ name: titleCase(clean($(c).text())), slug: lastSeg($(c).attr('href')!), parent: slug, order: j });
      });
  });
  return cats;
}

interface RawProduct {
  url: string;
  thumb: string;
}

async function crawlProductList(): Promise<RawProduct[]> {
  const out: RawProduct[] = [];
  for (let page = 1; page < 20; page++) {
    const $ = await load(`${ORIGIN}/products/${page}`);
    const items = $('.product-img > a')
      .toArray()
      .map((a) => ({ url: $(a).attr('href')!, thumb: $(a).find('img').attr('src')! }))
      .filter((x) => x.url?.startsWith('/product/'));
    const fresh = items.filter((x) => !out.some((o) => o.url === x.url));
    if (!fresh.length) break;
    out.push(...fresh);
    console.log(`  /products/${page}: ${fresh.length} sản phẩm`);
  }
  return out;
}

async function main() {
  console.log('> danh mục');
  const cats = await crawlCategories();
  const catSlugs = new Set(cats.map((c) => c.slug));
  console.log(`  ${cats.length} danh mục`);

  console.log('> danh sách sản phẩm');
  const list = await crawlProductList();

  console.log('> chi tiết sản phẩm');
  const products: any[] = [];
  const usedSlugs = new Set<string>();
  for (const [idx, item] of list.entries()) {
    const $ = await load(abs(item.url));
    const name = titleCase(clean($('.product-title h3').first().text())).replace(/Bién/g, 'Biến'); // sửa lỗi gõ ở site gốc
    const segs = new URL(abs(item.url)).pathname.split('/').filter(Boolean).slice(1, -1); // bỏ "product" & slug cuối
    const catSlugsOfProduct = segs.filter((s) => catSlugs.has(s));
    let primary = catSlugsOfProduct[catSlugsOfProduct.length - 1];
    primary ||= cats.find((c) => slugify(c.name) === slugify(name))?.slug;
    const cat = cats.find((c) => c.slug === primary);
    const catList = [...new Set([...(cat?.parent ? [cat.parent] : []), ...(primary ? [primary] : [])])];

    let slug = slugify(lastSeg(item.url).replace(/-[A-Za-z0-9]{8}$/, '')) || slugify(name);
    if (usedSlugs.has(slug)) slug += '-' + lastSeg(item.url).slice(-4).toLowerCase();
    usedSlugs.add(slug);

    // ảnh
    const imgUrls = $('.product-img-slider img')
      .toArray()
      .map((i) => $(i).attr('src')!)
      .filter(Boolean);
    const images: { url: string; alt: string }[] = [];
    for (const u of imgUrls.length ? imgUrls : [item.thumb]) {
      const local = await downloadImage(u);
      if (local) images.push({ url: ref(local)!, alt: name });
    }

    // mô tả: tab "Giới thiệu" + (nếu còn ảnh tải được) tab "Thông số kỹ thuật"
    const short = await cleanHtml($('.product-desc p.mb-0').first().html() ?? '');
    let description = await cleanHtml($('#description').html() ?? '');
    const detailsHtml = await cleanHtml($('#details').clone().children('h5').remove().end().html() ?? '');
    if (cheerio.load(detailsHtml)('img').length) description += `\n<h2>Thông số kỹ thuật</h2>\n${detailsHtml}`;

    const text = `${name} ${clean(cheerio.load(description).text())}`.toUpperCase();
    const brand = text.includes('DATCHI') ? 'datchi' : text.includes('BERVINA') ? 'bervina' : undefined;
    const plain = clean(cheerio.load(short || description).text());
    const metaDesc = plain.length > 160 ? plain.slice(0, 157).replace(/\s+\S*$/, '') + '…' : plain;

    products.push({
      name,
      slug,
      categories: catList,
      primaryCategory: primary ?? catList[0],
      brand,
      shortDescription: short ? `<p>${cheerio.load(short).text().trim()}</p>` : '',
      description,
      specs: [],
      applications: [],
      images,
      price: null,
      priceText: 'Liên hệ',
      isFeatured: idx < 8,
      related: [],
      tags: [],
      status: 'published',
      order: idx,
      seo: { metaTitle: `${name} - Shana Belting`, metaDescription: metaDesc, ogImage: images[0]?.url },
    });
    console.log(`  [${idx + 1}/${list.length}] ${name} (${primary}) ảnh:${images.length}`);
  }

  // related: các sản phẩm cùng danh mục chính (hoặc cùng cha), tối đa 4
  for (const p of products) {
    const cat = cats.find((c) => c.slug === p.primaryCategory);
    const group = (q: any) => q.slug !== p.slug && (q.primaryCategory === p.primaryCategory || (cat?.parent && q.categories.includes(cat.parent)));
    p.related = products.filter(group).slice(0, 4).map((q) => q.slug);
    if (p.related.length < 4) {
      const more = products.filter((q) => q.slug !== p.slug && !p.related.includes(q.slug)).slice(0, 4 - p.related.length);
      p.related.push(...more.map((q) => q.slug));
    }
  }

  // danh mục: ảnh & mô tả lấy từ sản phẩm cùng slug/chính nó
  const catDoc = cats.map((c) => {
    const own = products.find((p) => p.primaryCategory === c.slug) ?? products.find((p) => p.categories.includes(c.slug));
    const description = clean(cheerio.load(own?.shortDescription ?? '').text());
    const image = own?.images[0]?.url;
    return {
      name: c.name,
      slug: c.slug,
      description,
      image,
      parent: c.parent,
      order: c.order,
      isActive: true,
      showOnHome: !c.parent,
      homeSummary: c.parent ? '' : cats.filter((x) => x.parent === c.slug).slice(0, 3).map((x) => x.name).join(' · '),
      seo: { metaTitle: `${c.name} - Shana Belting`, metaDescription: description.slice(0, 160), ogImage: image },
    };
  });

  // slider trang chủ
  console.log('> banner');
  const $home = await load(ORIGIN + '/');
  const banners: any[] = [];
  const slideTitles = [
    ['SHANA BELTING', 'Chuyên cung cấp dây curoa & dây đai công nghiệp', 'Timing belts · V belts · Băng tải · Pulleys – hàng chính hãng, giá cạnh tranh.'],
    ['DÂY ĐAI RĂNG – TIMING BELTS', 'Đa dạng chủng loại, đạt tiêu chuẩn EU', 'Dây đai răng 1 mặt, 2 mặt, PU/Rubber, Poly Flex, GT Polychain…'],
    ['V BELTS – DÂY ĐAI V', 'Truyền động bền bỉ, vận hành êm', 'V belt cổ điển, hẹp, lục giác, tốc độ biến đổi và đai V nhiều dãi.'],
    ['BĂNG TẢI & PULLEYS', 'Giải pháp băng tải theo yêu cầu', 'Băng tải chịu nhiệt, chịu lạnh, chịu dầu, hóa chất cùng bộ pulley nhôm/thép.'],
  ];
  const slides = $home('#hero-slider .slide .bg-section img').toArray();
  for (const [i, el] of slides.entries()) {
    const local = await downloadImage($home(el).attr('src'));
    if (!local) continue;
    const [title, badge, description] = slideTitles[i] ?? slideTitles[0];
    banners.push({
      title,
      badge,
      description,
      image: ref(local),
      buttons: [
        { label: 'Nhận Báo Giá Ngay', url: '/bao-gia/', style: 'primary' },
        { label: 'Xem Sản Phẩm', url: '/cua-hang/', style: 'outline' },
      ],
      order: i,
      isActive: true,
    });
  }

  // brand (sidebar "Thương hiệu")
  const brandNames = $home('.widget-brands label').toArray().map((l) => clean($home(l).text()));
  const brands = [...new Set(brandNames)].map((n) => {
    const slug = slugify(n.split('-')[0]);
    return {
      name: titleCase(n.split(' - ')[0]),
      slug,
      country: /hungary/i.test(n) ? 'Hungary' : /datchi/i.test(n) ? 'Ấn Độ' : undefined,
      description: /datchi/i.test(n)
        ? 'DATCHI – dây đai răng đạt tiêu chuẩn EU, có mặt trên thị trường thế giới hơn 35 năm.'
        : `${n} – thương hiệu dây đai công nghiệp do Shana Belting phân phối.`,
      showOnHome: true,
    };
  });
  for (const p of products) if (p.brand && !brands.some((b) => b.slug === p.brand)) p.brand = undefined;

  // ---------------------------------------------------------------- site-level data
  const HOTLINE = clean($home('.top-contact li').first().text().replace(/^Phone\s*:/i, '')) || '0938 761 112';
  const EMAIL = clean($home('.top-contact li').eq(1).text().replace(/^Email\s*:/i, '')) || 'shanabelts@gmail.com';
  const zalo = HOTLINE.replace(/\s/g, '');
  const COMPANY = 'CÔNG TY TNHH DÂY ĐAI SHANA';
  const aboutText = clean($home('.footer-widget-about p').first().text());
  const commitments = $home('.footer-info .info-content')
    .toArray()
    .map((el) => `✓ ${clean($home(el).find('h4').text())}: ${clean($home(el).find('p').text())}`);
  const topCats = cats.filter((c) => !c.parent);

  const settings = {
    siteName: 'Shana Belting',
    companyName: COMPANY,
    logo: 'images/logo.shana.jpg',
    favicon: 'images/favicon-shana.png',
    tagline: 'Chuyên cung cấp dây curoa & dây đai công nghiệp',
    address: '',
    hotline: HOTLINE,
    zalo,
    emails: [EMAIL],
    website: 'shanabelts.com',
    salesContact: 'Ms Ni Na',
    workingHours: 'Thứ 2 - Thứ 7: 8h00 - 17h30',
    topBarText: `Hotline/Zalo: ${HOTLINE} · ${EMAIL} · Chuyên cung cấp dây curoa chính hãng`,
    socials: {},
    footer: {
      description: aboutText || 'Công Ty TNHH Dây Đai SHANA chuyên cung cấp dây đai với nhiều chủng loại. Chúng tôi cam kết những sản phẩm chính hãng.',
      commitments,
      copyright: `Copyright ${new Date().getFullYear()} © ${COMPANY} · Hotline: ${HOTLINE}`,
    },
    floatingButtons: { zalo: true, phone: true, messenger: false },
    interestOptions: [...topCats.map((c) => c.name), 'Khác'],
    texts: {
      productCtaTitle: 'Liên hệ để nhận báo giá',
      productCtaDescription: `${COMPANY} cung cấp dây đai chính hãng, tư vấn chọn đúng quy cách và giao hàng toàn quốc.`,
      productCtaBullets: ['Hàng chính hãng, nguồn gốc rõ ràng', 'Ship toàn quốc, miễn phí ship tại TP.HCM', 'Hỗ trợ khách hàng 24/7'],
      contactFormTitle: 'Gửi yêu cầu tư vấn',
      contactFormIntro: 'Quý khách vui lòng để lại thông tin và quy cách dây đai cần mua, chúng tôi sẽ phản hồi trong thời gian sớm nhất.',
      quoteFormTitle: 'Yêu cầu báo giá',
      quoteFormIntro: 'Cho chúng tôi biết loại dây đai, quy cách (bước răng, chiều rộng, chiều dài) và số lượng để nhận báo giá chi tiết.',
      leadSuccessMessage: 'Cảm ơn quý khách! Shana Belting sẽ liên hệ lại trong thời gian sớm nhất.',
    },
    defaultSeo: {
      metaTitle: 'Shana Belting | Chuyên Cung Cấp Dây Curoa, Dây Đai Công Nghiệp',
      metaDescription: `${COMPANY} chuyên cung cấp dây curoa, dây đai răng, V belt, băng tải và pulleys chính hãng. Hotline: ${HOTLINE}.`,
    },
    scripts: { head: '', body: '' },
    mapEmbedUrl: '',
  };

  const homeSections = [
    { key: 'hero', type: 'hero_slider', order: 1, isActive: true, data: { autoplayMs: 6000 } },
    {
      key: 'intro',
      type: 'intro',
      order: 2,
      isActive: true,
      data: {
        html: `<p style="text-align:center"><strong>${COMPANY}</strong> chuyên cung cấp dây curoa, dây đai răng, V belt, băng tải và pulleys với nhiều chủng loại. Chúng tôi cam kết sản phẩm chính hãng, giá cả cạnh tranh, giao hàng toàn quốc và hỗ trợ khách hàng 24/7.</p>`,
      },
    },
    {
      key: 'categories',
      type: 'category_grid',
      order: 3,
      isActive: true,
      title: 'Danh mục sản phẩm',
      subtitle: 'Dây đai răng, V belt, băng tải, pulleys và các loại dây đai đặc biệt.',
      data: { kicker: 'SẢN PHẨM', limit: 6 },
    },
    {
      key: 'cta',
      type: 'cta_band',
      order: 4,
      isActive: true,
      title: 'BẠN CẦN TƯ VẤN CHỌN DÂY ĐAI?',
      subtitle: 'Hỗ trợ khách hàng 24/7',
      data: {
        title: 'BẠN CẦN TƯ VẤN CHỌN DÂY ĐAI?',
        subtitle: 'Hỗ trợ khách hàng 24/7',
        description: 'Gửi quy cách hoặc mẫu dây đai đang dùng, chúng tôi sẽ tư vấn loại phù hợp và báo giá nhanh.',
        image: banners[0]?.image,
        buttons: [
          { label: `HOTLINE / ZALO: ${HOTLINE}`, url: `tel:${zalo}`, style: 'white' },
          { label: 'GỬI YÊU CẦU TƯ VẤN', url: '/lien-he/', style: 'outline' },
        ],
      },
    },
    {
      key: 'featured',
      type: 'featured_products',
      order: 5,
      isActive: true,
      title: 'Sản phẩm tiêu biểu',
      subtitle: 'Các dòng dây đai được khách hàng quan tâm nhiều nhất.',
      data: { kicker: 'SẢN PHẨM TIÊU BIỂU', limit: 8, buttonLabel: 'Xem tất cả', buttonUrl: '/cua-hang/', featuredSlugs: products.filter((p) => p.isFeatured).map((p) => p.slug) },
    },
    ...(brands.some((b) => b.slug === 'datchi')
      ? [
          {
            key: 'brand',
            type: 'brand_block',
            order: 6,
            isActive: true,
            title: 'Dây đai răng DATCHI',
            subtitle: 'Đạt tiêu chuẩn EU, có mặt trên thị trường thế giới hơn 35 năm.',
            data: { kicker: 'THƯƠNG HIỆU DATCHI', brandSlug: 'datchi', limit: 5, productSlugs: products.filter((p) => p.brand === 'datchi').slice(0, 5).map((p) => p.slug) },
          },
        ]
      : []),
  ];

  const mkItem = (label: string, url: string, order: number, children: any[] = []) => ({ label, url, type: 'link', isButton: false, order, children });
  const menus = [
    {
      location: 'header',
      items: [
        mkItem('Trang chủ', '/', 0),
        mkItem('Giới thiệu', '/gioi-thieu/', 1),
        mkItem(
          'Sản Phẩm',
          '/cua-hang/',
          2,
          topCats.map((t, i) =>
            mkItem(t.name, `/danh-muc-san-pham/${t.slug}/`, i, cats.filter((c) => c.parent === t.slug).map((c, j) => mkItem(c.name, `/danh-muc-san-pham/${c.slug}/`, j))),
          ),
        ),
        mkItem('Liên Hệ', '/lien-he/', 3),
        { ...mkItem('BÁO GIÁ NGAY', '/bao-gia/', 4), isButton: true },
      ],
    },
    { location: 'footer', items: topCats.map((t, i) => mkItem(t.name, `/danh-muc-san-pham/${t.slug}/`, i)) },
  ];

  const pageSeo = (t: string, d: string) => ({ metaTitle: `${t} - Shana Belting`, metaDescription: d });
  const pages = [
    {
      title: 'VỀ SHANA BELTING',
      slug: 'gioi-thieu',
      isSystem: true,
      status: 'published',
      lead: 'Chuyên cung cấp dây curoa & dây đai công nghiệp chính hãng.',
      seo: pageSeo('Giới thiệu', 'Giới thiệu Công Ty TNHH Dây Đai SHANA – chuyên cung cấp dây đai công nghiệp.'),
      sections: [],
      content: `<h2>${COMPANY}</h2>
<p>${aboutText || 'Công Ty TNHH Dây Đai SHANA chuyên cung cấp dây đai với nhiều chủng loại. Chúng tôi cam kết những sản phẩm chính hãng.'}</p>
<p>Danh mục sản phẩm gồm: ${topCats.map((c) => `<strong>${c.name}</strong>`).join(', ')}.</p>
<ul>${$home('.footer-info .info-content').toArray().map((el) => `<li><strong>${clean($home(el).find('h4').text())}:</strong> ${clean($home(el).find('p').text())}</li>`).join('')}</ul>`,
    },
    {
      title: 'ỨNG DỤNG & GIẢI PHÁP',
      slug: 'ung-dung-giai-phap',
      isSystem: true,
      status: 'published',
      lead: 'Tư vấn chọn dây đai phù hợp theo ứng dụng.',
      seo: pageSeo('Ứng dụng & giải pháp', 'Giải pháp dây đai công nghiệp theo ứng dụng.'),
      sections: [],
    },
    {
      title: 'LIÊN HỆ & TƯ VẤN',
      slug: 'lien-he',
      isSystem: true,
      status: 'published',
      lead: 'Kết nối trực tiếp với Shana Belting để được tư vấn và báo giá.',
      seo: pageSeo('Liên hệ', 'Thông tin liên hệ Shana Belting.'),
      sections: [],
      content: `<h2>${COMPANY}</h2>
<ul>
<li><strong>Phụ trách tư vấn:</strong> Ms Ni Na</li>
<li><strong>Hotline / Zalo:</strong> <a href="tel:${zalo}"><strong>${HOTLINE}</strong></a></li>
<li><strong>Email:</strong> <a href="mailto:${EMAIL}">${EMAIL}</a></li>
<li><strong>Website:</strong> <a href="/">shanabelts.com</a></li>
</ul>`,
    },
    {
      title: 'YÊU CẦU BÁO GIÁ',
      slug: 'bao-gia',
      isSystem: true,
      status: 'published',
      lead: 'Gửi quy cách dây đai để nhận báo giá chi tiết.',
      seo: pageSeo('Yêu cầu báo giá', 'Gửi yêu cầu báo giá dây đai, băng tải, pulleys.'),
      sections: [],
      content: `<h2>Tư vấn &amp; báo giá nhanh chóng</h2>
<ul>${commitments.map((c) => `<li>${c}</li>`).join('')}</ul>
<p><strong>Hotline báo giá (Ms Ni Na):</strong> <a href="tel:${zalo}"><strong>${HOTLINE}</strong></a><br>Email: <a href="mailto:${EMAIL}">${EMAIL}</a></p>`,
    },
  ];

  // logo + favicon từ assets (được commit) -> images/
  for (const f of fs.existsSync(ASSETS) ? fs.readdirSync(ASSETS) : []) fs.copyFileSync(path.join(ASSETS, f), path.join(IMG_DIR, f));

  write('categories', catDoc);
  write('products', products);
  write('brands', brands);
  write('banners', banners);
  write('settings', settings);
  write('home-sections', homeSections);
  write('menus', menus);
  write('pages', pages);
  write('faqs', []);
  write('applications', []);
  console.log(`\nXong: ${catDoc.length} danh mục, ${products.length} sản phẩm, ${brands.length} thương hiệu, ${banners.length} banner, ${fs.readdirSync(IMG_DIR).length} ảnh.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

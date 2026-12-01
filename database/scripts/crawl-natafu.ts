/**
 * Crawl nội dung khutinhdien.natafu.vn -> database/seed-data/*.json (+ images/).
 * Chạy: npm run crawl            (dùng cache HTML trong .cache/ nếu có)
 *       npm run crawl -- --fresh (tải lại tất cả)
 * Chỉ dùng cho demo cá nhân. Tôn trọng robots.txt: delay 500ms, retry 3 lần.
 */
import axios from 'axios';
import * as cheerio from 'cheerio';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = 'https://khutinhdien.natafu.vn';
const UA = 'Mozilla/5.0 (compatible; DemoCrawler/1.0)';
const DELAY = 500;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'seed-data');
const IMG_DIR = path.join(OUT, 'images');
const CACHE = path.join(ROOT, '.cache');
const FRESH = process.argv.includes('--fresh');

fs.mkdirSync(IMG_DIR, { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clean = (s?: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- http
let lastReq = 0;
async function throttled<T>(fn: () => Promise<T>): Promise<T> {
  const wait = lastReq + DELAY - Date.now();
  if (wait > 0) await sleep(wait);
  lastReq = Date.now();
  return fn();
}

async function withRetry<T>(fn: () => Promise<T>, label: string): Promise<T> {
  let err: unknown;
  for (let i = 1; i <= 3; i++) {
    try {
      return await throttled(fn);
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
  const res = await withRetry(
    () => axios.get<string>(url, { headers: { 'User-Agent': UA }, timeout: 30000, responseType: 'text' }),
    url,
  );
  fs.writeFileSync(file, res.data);
  return res.data;
}

const load = async (url: string) => cheerio.load(await getHtml(url));
const abs = (u: string) => new URL(u, ORIGIN + '/').toString();
const slugOf = (url: string) => new URL(abs(url)).pathname.split('/').filter(Boolean).pop() ?? '';

// ---------------------------------------------------------------- images
const imageMap = new Map<string, string>(); // url gốc -> tên file local
const usedNames = new Map<string, string>(); // tên file -> url gốc

function originalImageUrl(url: string): string {
  return abs(url).replace(/-\d+x\d+(\.\w+)$/, '$1');
}

async function downloadImage(rawUrl: string | undefined | null): Promise<string | undefined> {
  if (!rawUrl || rawUrl.startsWith('data:')) return undefined;
  const full = abs(rawUrl.trim());
  if (!new URL(full).pathname.includes('/wp-content/uploads/')) return undefined;
  if (imageMap.has(full)) return imageMap.get(full);

  const candidates = [...new Set([originalImageUrl(full), full])];
  for (const url of candidates) {
    if (imageMap.has(url)) {
      imageMap.set(full, imageMap.get(url)!);
      return imageMap.get(url);
    }
    let name = path.basename(new URL(url).pathname);
    if (usedNames.has(name) && usedNames.get(name) !== url) {
      name = new URL(url).pathname.split('/').slice(-3).join('-'); // đổi tên khi trùng
    }
    const dest = path.join(IMG_DIR, name);
    try {
      if (!fs.existsSync(dest)) {
        const res = await withRetry(
          () => axios.get<ArrayBuffer>(url, { headers: { 'User-Agent': UA }, responseType: 'arraybuffer', timeout: 60000 }),
          url,
        );
        fs.writeFileSync(dest, Buffer.from(res.data));
      }
      usedNames.set(name, url);
      imageMap.set(full, name);
      imageMap.set(url, name);
      return name;
    } catch {
      /* thử candidate tiếp theo */
    }
  }
  console.warn(`  ! không tải được ảnh: ${full}`);
  return undefined;
}

/** Tên file local -> đường dẫn tương đối dùng trong JSON (seed sẽ thay bằng URL thật). */
const IMG_PREFIX = 'images/';
const ref = (name?: string) => (name ? IMG_PREFIX + name : undefined);

async function img(url?: string | null) {
  return ref(await downloadImage(url));
}

// ---------------------------------------------------------------- cloudflare email
function decodeCfEmail(hex: string): string {
  const key = parseInt(hex.slice(0, 2), 16);
  let out = '';
  for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return out;
}

function fixEmails($: cheerio.CheerioAPI, scope?: cheerio.Cheerio<any>) {
  const root = scope ?? $.root();
  root.find('.__cf_email__').each((_, el) => {
    const enc = $(el).attr('data-cfemail');
    if (enc) $(el).replaceWith(decodeCfEmail(enc));
  });
  root.find('a[href^="/cdn-cgi/l/email-protection"]').each((_, el) => {
    const hash = ($(el).attr('href') ?? '').split('#')[1];
    if (hash) $(el).attr('href', 'mailto:' + decodeCfEmail(hash));
  });
}

// ---------------------------------------------------------------- html cleaning

/** Flatsome đặt style theo id trong <style> (vd "#section_123 { background-color: #0e2a47 }").
 *  Chuyển các rule gốc (ngoài @media) thành inline style để nội dung không phụ thuộc CSS của site gốc. */
function inlineIdStyles($: cheerio.CheerioAPI, el: cheerio.Cheerio<any>) {
  el.find('style').each((_, st) => {
    const css = $(st).text().replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, ''); // bỏ khối @media
    for (const m of css.matchAll(/#([\w-]+)\s*\{([^{}]*)\}/g)) {
      const target = el.find(`#${m[1]}`).first().length ? el.find(`#${m[1]}`).first() : el.is(`#${m[1]}`) ? el : null;
      if (!target) continue;
      const decl = m[2].trim().replace(/\s+/g, ' ');
      const prev = (target.attr('style') ?? '').replace(/;?\s*$/, '');
      target.attr('style', (prev ? prev + '; ' : '') + decl);
    }
  });
}

/** Làm sạch HTML nội dung: bỏ script/style/form, đổi URL nội bộ về đường dẫn tương đối, tải ảnh. */
async function cleanHtml($: cheerio.CheerioAPI, el: cheerio.Cheerio<any>): Promise<string> {
  inlineIdStyles($, el);
  el.find('script, style, noscript, form, iframe, .tgcd-single-cta, .product-support-box').remove();
  fixEmails($, el);
  for (const node of el.find('img').toArray()) {
    const $i = $(node);
    const src = $i.attr('data-src') || $i.attr('src');
    const local = await img(src);
    if (local) $i.attr('src', local);
    ['srcset', 'sizes', 'data-src', 'loading', 'decoding', 'fetchpriority', 'width', 'height'].forEach((a) => $i.removeAttr(a));
  }
  el.find('a[href]').each((_, a) => {
    const href = $(a).attr('href')!;
    if (href.startsWith(ORIGIN)) $(a).attr('href', new URL(href).pathname + new URL(href).hash);
  });
  el.find('.rn-card, [data-animate]').removeAttr('data-animate');
  return (el.html() ?? '').replace(/<!--[\s\S]*?-->/g, '').replace(/\n\s*\n+/g, '\n').trim();
}

const internal = (href?: string) => {
  if (!href) return href;
  return href.startsWith(ORIGIN) ? new URL(href).pathname + new URL(href).hash : href;
};

// ---------------------------------------------------------------- parsers
interface SeoMeta { metaTitle?: string; metaDescription?: string; ogImage?: string }

async function seoOf($: cheerio.CheerioAPI): Promise<SeoMeta> {
  return {
    metaTitle: clean($('title').text()) || undefined,
    metaDescription: clean($('meta[name=description]').attr('content')) || undefined,
    ogImage: await img($('meta[property="og:image"]').attr('content')),
  };
}

function detectBrand(text: string): string | undefined {
  const t = text.toLowerCase();
  if (t.includes('eltech')) return 'eltech-engineers';
  if (t.includes('fraser')) return 'fraser';
  return undefined;
}

async function crawlProduct(url: string, featured: Set<string>) {
  const $ = await load(url);
  const main = $('.product-main').first().length ? $('.product-main').first() : $('#main');
  const slug = slugOf(url);
  const name = clean($('h1.product_title').first().text());

  const classes = ($('div[id^="product-"]').first().attr('class') ?? '').split(/\s+/);
  const catSlugs = classes.filter((c) => c.startsWith('product_cat-')).map((c) => c.replace('product_cat-', ''));
  const crumbCat = $('.woocommerce-breadcrumb a').last().attr('href');
  const primaryCategory = crumbCat ? slugOf(crumbCat) : catSlugs[0];
  if (primaryCategory && !catSlugs.includes(primaryCategory)) catSlugs.unshift(primaryCategory);

  // gallery: ưu tiên data-large_image
  const images: { url: string; alt?: string }[] = [];
  for (const el of main.find('.woocommerce-product-gallery__image img').toArray()) {
    const src = $(el).attr('data-large_image') || $(el).attr('data-src') || $(el).attr('src');
    const local = await img(src);
    if (local && !images.some((i) => i.url === local)) images.push({ url: local, alt: clean($(el).attr('alt')) || name });
  }

  const shortEl = $('.product-short-description').first();
  const shortDescription = shortEl.length ? await cleanHtml($, shortEl) : '';

  const descEl = $('#tab-description .khutinhdien-product-content, #tab-description').first();
  const specs: { label: string; value: string }[] = [];
  descEl.find('table tr').each((_, tr) => {
    const cells = $(tr).children('th, td').toArray().map((c) => clean($(c).text()));
    if (cells.length >= 2 && $(tr).find('td').length) specs.push({ label: cells[0], value: cells.slice(1).join(' ') });
  });
  const description = descEl.length ? await cleanHtml($, descEl.clone()) : '';

  const related = [...new Set(
    $('.related .product-small a[href*="/san-pham/"], .related-products-wrapper a[href*="/san-pham/"]')
      .map((_, a) => slugOf($(a).attr('href')!))
      .get()
      .filter((s) => s && s !== slug),
  )];

  const seo = await seoOf($);
  const brand = detectBrand(`${name} ${catSlugs.join(' ')} ${descEl.text().slice(0, 600)}`);

  return {
    name,
    slug,
    categories: catSlugs,
    primaryCategory,
    brand,
    shortDescription,
    description,
    specs,
    applications: [] as string[],
    images,
    price: null,
    priceText: 'Liên hệ',
    isFeatured: featured.has(slug),
    related,
    tags: [] as string[],
    status: 'published',
    order: 0,
    seo,
  };
}

// ---------------------------------------------------------------- main
async function sitemapUrls(name: string): Promise<string[]> {
  const xml = await getHtml(`${ORIGIN}/${name}`);
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

function write(name: string, data: unknown) {
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(data, null, 2) + '\n');
  console.log(`✔ ${name}.json` + (Array.isArray(data) ? ` (${data.length})` : ''));
}

async function main() {
  console.log('== Trang chủ');
  const $h = await load(ORIGIN + '/');
  fixEmails($h);

  // ---- settings
  const topText = clean($h('#top-bar').text());
  const footerText = clean($h('#footer').text());
  const mailTo = $h('#footer a[href^="mailto:"]').map((_, a) => $h(a).attr('href')!.replace('mailto:', '')).get();
  const pick = (re: RegExp, text = footerText) => clean(text.match(re)?.[1]);
  const footerRoot = $h('#footer').first();
  const commitments = footerRoot
    .find('li, p, div')
    .map((_, e) => clean($h(e).children().length ? '' : $h(e).text()))
    .get()
    .filter((t) => /^✓/.test(t) && !t.includes('·'));
  const logoUrl = $h('#logo img, .header-logo img').first().attr('src');
  const settings = {
    siteName: 'Thiết Bị Khử Tĩnh Điện Phú Nguyễn',
    companyName: 'CÔNG TY TNHH THƯƠNG MẠI CÔNG NGHIỆP PHÚ NGUYỄN',
    logo: await img(logoUrl),
    favicon: await img($h('link[rel=icon]').first().attr('href')),
    tagline: pick(/TP\. HCM Hotline\/Zalo: [\d ]+ \S+ (.+)$/, topText) || 'Phân phối thiết bị khử tĩnh điện chính hãng',
    address: pick(/Địa chỉ: (.+?) Phụ trách/),
    hotline: pick(/Hotline \/ Zalo: ([\d ]+?) Email/),
    zalo: '0902602202',
    emails: [...new Set(mailTo)],
    website: pick(/Website: (\S+)/),
    salesContact: pick(/Phụ trách kinh doanh: (.+?) Hotline/),
    workingHours: pick(/Giờ làm việc: (.+?) Danh mục/),
    topBarText: topText,
    socials: {}, // site gốc để "#"
    footer: {
      description: pick(/PHÚ NGUYỄN (Đơn vị .+?) ✓/),
      commitments,
      copyright: pick(/(Copyright .+)$/),
    },
    floatingButtons: { zalo: true, phone: true, messenger: false },
    interestOptions: [] as string[],
    defaultSeo: {
      metaTitle: clean($h('title').text()),
      metaDescription: clean($h('meta[name=description]').attr('content')),
    },
    scripts: { head: '', body: '' },
    mapEmbedUrl: '',
  };

  // ---- menus
  const toItem = ($el: cheerio.Cheerio<any>): any => ({
    label: clean($el.children('a').first().text()),
    url: internal($el.children('a').first().attr('href')),
    type: 'link',
    isButton: false,
    order: 0,
    children: $el.find('> ul > li, > .nav-dropdown > li').map((_, c) => toItem($h(c))).get().map((x: any, i: number) => ({ ...x, order: i })),
  });
  const headerItems = $h('#masthead .header-nav-main > li').map((_, li) => toItem($h(li))).get()
    .filter((i: any) => i.label && i.url && i.url !== '#')
    .map((i: any, idx: number) => ({ ...i, order: idx }));
  const ctaBtn = $h('#masthead a.button').filter((_, a) => /BÁO GIÁ/i.test($h(a).text())).first();
  if (ctaBtn.length) {
    headerItems.push({ label: clean(ctaBtn.text()), url: internal(ctaBtn.attr('href')), type: 'link', isButton: true, order: headerItems.length, children: [] });
  }

  // ---- hero banners
  const banners: any[] = [];
  const heroBanners = $h('.rn-hero .banner').toArray();
  for (let i = 0; i < heroBanners.length; i++) {
    const b = $h(heroBanners[i]);
    banners.push({
      title: clean(b.find('h1, h2, .rn-hero-title').first().text()),
      badge: clean(b.find('.rn-kicker').first().text()),
      description: clean(b.find('p.lead').first().text()),
      image: await img(b.find('.banner-bg img').first().attr('src')),
      imageMobile: undefined,
      buttons: b.find('a.button').map((_, a) => ({
        label: clean($h(a).text()),
        url: internal($h(a).attr('href')),
        style: $h(a).hasClass('is-outline') ? 'outline' : 'primary',
      })).get(),
      order: i,
      isActive: true,
    });
  }

  // ---- intro / cta / featured / brand / faq (theo id section của trang chủ)
  const sections = $h('#content section.section').toArray().map((e) => $h(e));
  const byHeading = (re: RegExp) => sections.find((s) => re.test(clean(s.text()).slice(0, 120)));

  const introSec = sections[0];
  const intro = introSec ? await cleanHtml($h, introSec.find('.section-content').clone()) : '';

  const ctaSec = byHeading(/HỖ TRỢ KHẢO SÁT/)!;
  const ctaKicker = clean(ctaSec.find('p, span').first().text());
  const cta = {
    title: ctaKicker,
    subtitle: clean(ctaSec.find('h2, h3').first().text()),
    description: clean(ctaSec.find('p').filter((_, p) => clean($h(p).text()).length > 60).first().text()),
    image: await img(ctaSec.find('img').first().attr('src')),
    buttons: ctaSec.find('a.button').map((_, a) => ({
      label: clean($h(a).text()),
      url: internal($h(a).attr('href')),
      style: /tel:/.test($h(a).attr('href') ?? '') ? 'white' : 'outline',
    })).get(),
  };

  // categories grid trên trang chủ (id: ảnh + mô tả ngắn)
  const catGridSec = byHeading(/DANH MỤC SẢN PHẨM/)!;
  const homeCats: Record<string, { image?: string; summary: string; order: number }> = {};
  const gridCards = catGridSec.find('.banner, .col-inner').filter((_, e) => $h(e).find('a[href*="/danh-muc-san-pham/"]').length > 0).toArray();
  let gi = 0;
  for (const card of gridCards) {
    const c = $h(card);
    const link = c.find('a[href*="/danh-muc-san-pham/"]').first().attr('href');
    if (!link) continue;
    const slug = slugOf(link);
    if (homeCats[slug]) continue;
    homeCats[slug] = {
      image: await img(c.find('img').first().attr('src')),
      summary: clean(c.find('p, .rn-card-desc').not(':has(a)').first().text()),
      order: gi++,
    };
  }

  const featuredSec = byHeading(/SẢN PHẨM TIÊU BIỂU/)!;
  const featuredSlugs = [...new Set(featuredSec.find('a[href*="/san-pham/"]').map((_, a) => slugOf($h(a).attr('href')!)).get())];
  const brandSec = byHeading(/THƯƠNG HIỆU ELTECH/)!;
  const brandSlugs = [...new Set(brandSec.find('a[href*="/san-pham/"]').map((_, a) => slugOf($h(a).attr('href')!)).get())];

  const appSec = byHeading(/ỨNG DỤNG THỰC TẾ/)!;
  const homeApps = appSec.find('h4').map((_, h) => ({
    title: clean($h(h).text()),
    summary: clean($h(h).next('p').text()),
  })).get();

  const faqSec = byHeading(/Câu hỏi thường gặp/)!;
  const faqs = faqSec.find('.accordion-item').map((_, it) => ({
    question: clean($h(it).find('.accordion-title span').first().text()),
    answer: ($h(it).find('.accordion-inner').html() ?? '').trim(),
    group: 'home',
    order: 0,
    isActive: true,
  })).get().map((f, i) => ({ ...f, order: i }));

  const title = (s: cheerio.Cheerio<any>) => ({
    kicker: clean(s.find('.rn-kicker').first().text()),
    title: clean(s.find('h2').first().text()),
    subtitle: clean(s.find('.rn-intro, h2 + p').first().text()),
  });
  // trong home-sections: kicker nằm trong data
  const hs = (s: cheerio.Cheerio<any>, data: Record<string, unknown>) => {
    const t = title(s);
    return { title: t.title, subtitle: t.subtitle, data: { kicker: t.kicker, ...data } };
  };

  // ---- categories
  console.log('== Danh mục');
  const $shop = await load(ORIGIN + '/cua-hang/');
  const catLinks = $shop('.product-categories li.cat-item > a, .widget_product_categories li.cat-item > a')
    .map((_, a) => ({ name: clean($shop(a).text()), url: abs($shop(a).attr('href')!) })).get();
  const categories: any[] = [];
  for (const [i, c] of catLinks.entries()) {
    const $c = await load(c.url);
    const slug = slugOf(c.url);
    const home = homeCats[slug];
    const ogImage = await img($c('meta[property="og:image"]').attr('content'));
    const firstProductImg = await img($c('.product-small img').first().attr('src'));
    categories.push({
      name: c.name,
      slug,
      description: clean($c('.term-description').text()),
      image: home?.image ?? firstProductImg ?? ogImage,
      parent: null,
      order: home?.order ?? 100 + i,
      isActive: true,
      showOnHome: !!home,
      homeSummary: home?.summary,
      seo: await seoOf($c),
    });
  }
  categories.sort((a, b) => a.order - b.order);

  // ---- products
  console.log('== Sản phẩm');
  const productUrls = (await sitemapUrls('product-sitemap.xml')).filter((u) => u.includes('/san-pham/'));
  const featured = new Set(featuredSlugs);
  const products: any[] = [];
  for (const [i, url] of productUrls.entries()) {
    process.stdout.write(`  [${i + 1}/${productUrls.length}] ${slugOf(url)}\n`);
    try {
      products.push({ ...(await crawlProduct(url, featured)), order: i });
    } catch (e) {
      console.warn(`  ! lỗi ${url}: ${(e as Error).message}`);
    }
  }

  // ---- pages
  console.log('== Trang tĩnh');
  const pages: any[] = [];
  const applications: any[] = [];
  const pageDefs = [
    { path: '/gioi-thieu/', slug: 'gioi-thieu' },
    { path: '/ung-dung-giai-phap/', slug: 'ung-dung-giai-phap' },
    { path: '/lien-he/', slug: 'lien-he' },
    { path: '/bao-gia/', slug: 'bao-gia' },
  ];
  for (const def of pageDefs) {
    const $p = await load(ORIGIN + def.path);
    fixEmails($p);
    const h1 = clean($p('h1').first().text());
    const lead = clean($p('.rn-ph-desc').first().text());
    const content = $p('#content').first();
    content.find('.rn-page-header, .banner.rn-page-header').remove();
    const secs = content.find('section.section').toArray().map((e) => $p(e));
    const page: any = {
      title: h1,
      slug: def.slug,
      isSystem: true,
      status: 'published',
      lead,
      seo: await seoOf($p),
      sections: [],
    };

    if (def.slug === 'ung-dung-giai-phap') {
      // khối giải pháp -> Application
      const listSec = secs.find((s) => s.find('h3').length >= 6 && /DANH MỤC GIẢI PHÁP/.test(s.text()))!;
      const heads = listSec.find('h3').toArray();
      for (const [i, h] of heads.entries()) {
        const h3 = $p(h);
        const box = h3.parent();
        const row = h3.closest('.row.row-large');
        const scope = row.length ? row : box;
        const badge = clean(h3.prevAll('span').first().text());
        const anchor = h3.parents('div[id]').toArray().map((e) => $p(e).attr('id')!).find((id) => !/^(content|main|wrapper|section_|col-|row-|text-|banner-|gap-|image_)/.test(id));
        const links = box.find('a.button');
        const detailLink = links.filter((_, a) => ($p(a).attr('href') ?? '').includes('/san-pham/')).first().attr('href');
        const catLink = links.filter((_, a) => ($p(a).attr('href') ?? '').includes('/danh-muc-san-pham/')).first().attr('href');
        const configBox = box.find('[style*="border-left"]').first();
        applications.push({
          title: clean(h3.text()),
          slug: anchor || (detailLink ? slugOf(detailLink) : `giai-phap-${i + 1}`),
          badge,
          image: await img(scope.find('img').first().attr('src')) ?? null,
          summary: clean(h3.nextAll('p').first().text()),
          content: configBox.length ? await cleanHtml($p, configBox.clone()) : '',
          detailProductSlug: detailLink ? slugOf(detailLink) : undefined,
          categorySlug: catLink ? slugOf(catLink) : undefined,
          relatedProducts: [] as string[],
          order: i,
          isActive: true,
        });
      }
      page.sections = [];
      for (const [i, s] of secs.entries()) {
        if (s === listSec) {
          page.sections.push({ key: 'applications', type: 'applications', isActive: true, order: i, ...title(s), data: {} });
        } else {
          const kind = /VẤN ĐỀ TĨNH ĐIỆN/.test(s.text()) ? 'problem' : /QUY TRÌNH/.test(s.text()) ? 'process' : 'cta';
          page.sections.push({ key: kind, type: 'html', isActive: true, order: i, ...title(s), data: { html: await cleanHtml($p, s.find('.section-content').clone()) } });
        }
      }
    } else if (def.slug === 'lien-he' || def.slug === 'bao-gia') {
      // bỏ form (web tự dựng LeadForm); giữ khối thông tin bên trái
      const col = content.find('.row .col').first().find('.col-inner').first();
      page.content = await cleanHtml($p, col.clone());
      const sel = $p('select option').map((_, o) => clean($p(o).text())).get().filter((t) => t && !/^-+|chọn/i.test(t));
      settings.interestOptions = settings.interestOptions.length ? settings.interestOptions : sel;
    } else {
      page.content = await cleanHtml($p, content.clone());
    }
    pages.push(page);
  }

  // liên kết Application -> sản phẩm liên quan (sản phẩm "ứng dụng" + sản phẩm cùng danh mục)
  const prodBySlug = new Map(products.map((p) => [p.slug, p]));
  for (const a of applications) {
    const rel: string[] = [];
    if (a.detailProductSlug && prodBySlug.has(a.detailProductSlug)) rel.push(a.detailProductSlug);
    if (a.categorySlug) rel.push(...products.filter((p) => p.categories.includes(a.categorySlug)).slice(0, 4).map((p) => p.slug));
    a.relatedProducts = [...new Set(rel)];
  }

  // ---- home sections
  const homeSections = [
    { key: 'hero', type: 'hero_slider', order: 1, isActive: true, data: { autoplayMs: 6000 } },
    { key: 'intro', type: 'intro', order: 2, isActive: true, data: { html: intro } },
    { key: 'categories', type: 'category_grid', order: 3, isActive: true, ...hs(catGridSec, { limit: 10 }) },
    { key: 'cta', type: 'cta_band', order: 4, isActive: true, data: cta, title: cta.title, subtitle: cta.subtitle },
    { key: 'featured', type: 'featured_products', order: 5, isActive: true, ...hs(featuredSec, { limit: 8, buttonLabel: 'Xem tất cả', buttonUrl: '/cua-hang/', featuredSlugs }) },
    { key: 'brand', type: 'brand_block', order: 6, isActive: true, ...hs(brandSec, { brandSlug: 'eltech-engineers', limit: 5, productSlugs: brandSlugs }) },
    { key: 'applications', type: 'applications', order: 7, isActive: true, ...hs(appSec, { limit: 6, items: homeApps }) },
    { key: 'faq', type: 'faq', order: 8, isActive: true, ...hs(faqSec, { group: 'home', limit: 5 }) },
  ];

  const brands = [
    { name: 'Fraser Anti-Static', slug: 'fraser', country: 'Anh (UK)', description: 'Fraser Anti-Static Techniques – thiết bị khử tĩnh điện công nghiệp.', showOnHome: false },
    { name: 'Eltech Engineers', slug: 'eltech-engineers', country: 'Ấn Độ', description: 'Eltech Engineers Pvt. Ltd. – thiết bị xử lý Corona, Plasma và khử tĩnh điện chống giật.', showOnHome: true },
  ];

  write('settings', settings);
  write('menus', [
    { location: 'header', items: headerItems },
    {
      location: 'footer',
      items: $h('#footer a[href*="/cua-hang/"]').map((_, a) => ({
        label: clean($h(a).text()), url: '/cua-hang/', type: 'link', isButton: false, order: 0, children: [],
      })).get().map((x, i) => ({ ...x, order: i })),
    },
  ]);
  write('banners', banners);
  write('categories', categories);
  write('brands', brands);
  write('products', products);
  write('pages', pages);
  write('applications', applications);
  write('faqs', faqs);
  write('home-sections', homeSections);

  console.log(`\nẢnh đã tải: ${new Set(imageMap.values()).size} file -> ${IMG_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

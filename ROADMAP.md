# ROADMAP – Clone website khutinhdien.natafu.vn

> Tài liệu này dành cho AI agent (Sonnet) thực thi từng task theo thứ tự.
> Mỗi task có: **Mục tiêu – Việc cần làm – Tiêu chí hoàn thành (DoD)**.
> Làm xong task nào thì đánh dấu `[x]` vào checklist ở cuối file và commit riêng cho task đó.

---

## 0. Tổng quan

### 0.1 Website gốc (đã phân tích)

- **Doanh nghiệp:** Công Ty TNHH Thương Mại Công Nghiệp Phú Nguyễn (TP.HCM) – phân phối thiết bị khử tĩnh điện công nghiệp (Fraser – UK, Eltech Engineers – Ấn Độ).
- **Nền tảng gốc:** WordPress + WooCommerce + theme **Flatsome**, plugin nút liên hệ `button-contact-vr`.
- **Mô hình:** Catalog sản phẩm **không có giỏ hàng/thanh toán**, tất cả giá = **"Liên hệ"**. Chuyển đổi chính = **form Báo giá / Liên hệ** + Hotline/Zalo.
- **Ngôn ngữ:** Tiếng Việt.

### 0.2 Nhận diện giao diện (lấy từ HTML gốc)

| Token | Giá trị | Dùng cho |
|---|---|---|
| `primary` | `#155BB8` | Màu thương hiệu, nút, link, tiêu đề section |
| `primary-dark` | `#133960` / `#1e4d7e` / `#2b4a9c` | Hover, top bar, nền banner |
| `accent` | `#0284c7` | Nút CTA phụ, icon, badge |
| `accent-light` | `#38bdf8` | Highlight, gradient |
| `dark` | `#0a1c33` | Footer, chữ tiêu đề đậm |
| `border` | `#d0d9e5` | Viền card, input |
| `bg-soft` | `#eef1f7` | Nền section xen kẽ |
| `white` | `#ffffff` | |

- **Font:** `Be Vietnam Pro` (300–900) – Google Fonts. Font phụ: `Roboto`.
- **Layout:** container ~1200px, responsive, homepage dạng landing nhiều section dài; site nhiều trang.
- **Lưu ý:** Trước khi code UI, Sonnet nên mở trực tiếp https://khutinhdien.natafu.vn bằng trình duyệt/DevTools (hoặc `curl`) để đối chiếu khoảng cách, bo góc, shadow, hiệu ứng hover cho sát bản gốc.

### 0.3 Sơ đồ trang & URL (giữ nguyên slug như site gốc để tốt cho SEO)

| URL | Trang |
|---|---|
| `/` | Trang chủ |
| `/gioi-thieu/` | Giới thiệu |
| `/cua-hang/` | Tất cả sản phẩm (có phân trang, lọc theo danh mục, sắp xếp) |
| `/danh-muc-san-pham/[slug]/` | Danh sách sản phẩm theo danh mục |
| `/san-pham/[slug]/` | Chi tiết sản phẩm |
| `/ung-dung-giai-phap/` | Ứng dụng & Giải pháp (có anchor `#ep-nhua`, `#det-may`, …) |
| `/lien-he/` | Liên hệ + form tư vấn |
| `/bao-gia/` | Yêu cầu báo giá + form |
| `/tim-kiem?s=...` (hoặc `/?s=`) | Kết quả tìm kiếm sản phẩm |
| `404` | Trang không tìm thấy |

### 0.4 Kiến trúc & công nghệ

```
webbanhang/
├── ROADMAP.md
├── README.md
├── docker-compose.yml        # Mongo local (tuỳ chọn, có thể dùng Mongo cài sẵn)
├── database/                 # Script seed, crawl, backup, index
├── api/                      # Node.js + Express + TypeScript + Mongoose
├── web/                      # Next.js 14 (App Router) + TypeScript + Tailwind CSS  (SSR/SSG cho SEO)
└── admin/                    # React + Vite + TypeScript + Ant Design
```

| Phần | Công nghệ | Port dev |
|---|---|---|
| `database` | MongoDB 7 – `mongodb://localhost:27017/khutinhdien` | 27017 |
| `api` | Node 20, Express, TypeScript, Mongoose, Zod (validate), JWT, Multer + Sharp (upload ảnh), Nodemailer | 4000 |
| `web` | Next.js 14 App Router, Tailwind, Swiper (slider), ISR (`revalidate`) | 3000 |
| `admin` | Vite + React 18, Ant Design 5, React Router, TanStack Query, Axios, TinyMCE hoặc Tiptap (editor HTML) | 5173 |

**Quy ước chung**
- Mỗi thư mục là 1 project độc lập, có `package.json`, `.env.example`, `README.md` riêng.
- Dùng **npm**. Node >= 20.
- TypeScript strict. ESLint + Prettier cấu hình giống nhau ở cả 3 project.
- Không commit `.env`, `node_modules`, `uploads/`.
- Mọi cấu hình kết nối (Mongo URI, API URL, JWT secret, SMTP) đọc từ `.env` → sau này đổi Mongo chỉ cần sửa `MONGO_URI`.

---

## PHASE 1 – Khởi tạo dự án

### Task 1.1 – Khung repo
- Tạo các thư mục `database/`, `api/`, `web/`, `admin/`.
- Tạo `.gitignore` gốc (node_modules, .env, dist, .next, uploads, .DS_Store).
- Tạo `README.md` gốc: mô tả kiến trúc, cách chạy từng phần, thứ tự khởi động (Mongo → API → Web/Admin).
- Tạo `.editorconfig`, `.prettierrc` gốc.
- **DoD:** cây thư mục đúng như 0.4, `git status` sạch sau commit.

### Task 1.2 – Database local
- `docker-compose.yml` ở gốc: service `mongo` (image `mongo:7`, port 27017, volume `mongo_data`) + `mongo-express` (port 8081, tuỳ chọn).
- `database/README.md`: hướng dẫn 2 cách — Docker hoặc Mongo cài sẵn trên máy (brew).
- **DoD:** `docker compose up -d` chạy được, kết nối `mongosh mongodb://localhost:27017` OK.

### Task 1.3 – Khởi tạo API
- `api/`: `npm init`, cài `express cors helmet morgan compression cookie-parser dotenv mongoose zod jsonwebtoken bcryptjs multer sharp slugify nodemailer express-rate-limit`, dev: `typescript tsx @types/* eslint prettier vitest supertest`.
- Cấu trúc:
  ```
  api/src/
  ├── index.ts            # bootstrap server
  ├── app.ts              # express app (export để test)
  ├── config/env.ts       # đọc & validate env bằng zod
  ├── config/db.ts        # kết nối mongoose
  ├── models/             # schema Mongoose
  ├── modules/<name>/     # <name>.routes.ts, <name>.controller.ts, <name>.service.ts, <name>.schema.ts (zod)
  ├── middlewares/        # auth, error handler, validate, upload
  ├── utils/              # slug, pagination, response helper, logger
  └── seed/               # (gọi script từ database/)
  ```
- Scripts: `dev` (tsx watch), `build`, `start`, `lint`, `test`.
- `.env.example`: `PORT=4000`, `MONGO_URI=mongodb://localhost:27017/khutinhdien`, `JWT_SECRET=`, `JWT_EXPIRES=7d`, `CORS_ORIGINS=http://localhost:3000,http://localhost:5173`, `UPLOAD_DIR=uploads`, `PUBLIC_URL=http://localhost:4000`, `SMTP_HOST=`, `SMTP_PORT=`, `SMTP_USER=`, `SMTP_PASS=`, `LEAD_NOTIFY_EMAIL=`, `WEB_REVALIDATE_URL=http://localhost:3000/api/revalidate`, `WEB_REVALIDATE_SECRET=`.
- Endpoint `GET /api/health` → `{ status: "ok", db: "connected" }`.
- **DoD:** `npm run dev` chạy, `/api/health` trả về ok khi Mongo bật.

### Task 1.4 – Khởi tạo Web
- `npx create-next-app@14 web --ts --tailwind --app --eslint --src-dir`.
- Cấu hình Tailwind theme theo bảng màu 0.2, font `Be Vietnam Pro` qua `next/font/google` (subset `vietnamese`).
- `next.config.js`: `trailingSlash: true` (giữ URL có `/` cuối như site gốc), `images.remotePatterns` cho domain API.
- `.env.example`: `NEXT_PUBLIC_API_URL=http://localhost:4000/api`, `API_URL_INTERNAL=http://localhost:4000/api`, `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, `REVALIDATE_SECRET=`.
- **DoD:** `npm run dev` ở port 3000 hiện trang trắng có font đúng.

### Task 1.5 – Khởi tạo Admin
- `npm create vite@latest admin -- --template react-ts`, cài `antd @ant-design/icons react-router-dom @tanstack/react-query axios dayjs` + editor (`@tinymce/tinymce-react` hoặc `@tiptap/react`).
- Cấu trúc: `src/api/` (axios instance + hàm gọi), `src/pages/`, `src/components/`, `src/layouts/AdminLayout.tsx`, `src/hooks/`, `src/routes.tsx`.
- `.env.example`: `VITE_API_URL=http://localhost:4000/api`.
- Ant Design theme `colorPrimary: #155BB8`, locale `vi_VN`.
- **DoD:** `npm run dev` chạy port 5173, hiện layout trống.

---

## PHASE 2 – Thiết kế dữ liệu (Mongoose models)

> Tất cả model có `timestamps: true`. Field `slug` unique + index. Field `status: 'draft' | 'published'` nếu là nội dung public.
> Kiểu `SEO` dùng chung: `{ metaTitle, metaDescription, ogImage, canonical, noindex: boolean }`.

### Task 2.1 – Các model

| Model | Field chính |
|---|---|
| **User** | `name, email (unique), passwordHash, role: 'admin'\|'editor', isActive, lastLoginAt` |
| **Setting** (singleton) | `siteName, companyName, logo, favicon, tagline, address, hotline, zalo, emails[], website, salesContact (vd "Ms Ni Na"), workingHours, socials {facebook, instagram, youtube}, footer { description, commitments[] ("Cam kết vàng"), copyright }, topBarText, floatingButtons { zalo: bool, phone: bool, messenger: bool }, defaultSeo: SEO, scripts { head, body } (GA, pixel)` |
| **Menu** | `location: 'header'\|'footer'`, `items: [{ label, url, type: 'link'\|'category'\|'page', refId?, isButton (vd "BÁO GIÁ NGAY"), children[] , order }]` |
| **Banner** (slide hero) | `title, badge, description, image, imageMobile, buttons: [{label, url, style: 'primary'\|'outline'}], order, isActive` |
| **Category** | `name, slug, description, image, parent (ref Category, null = gốc), order, isActive, showOnHome, seo` — có virtual `productCount` |
| **Brand** | `name, slug, logo, country, description, showOnHome` (Fraser, Eltech Engineers) |
| **Product** | `name, slug, sku?, categories[] (ref), primaryCategory (ref, dùng cho breadcrumb), brand (ref), shortDescription (HTML), description (HTML), specs: [{label, value}], applications: [string], images: [{url, alt}], price: number\|null (null = "Liên hệ"), priceText default "Liên hệ", isFeatured, related[] (ref Product), tags[], status, order, viewCount, seo` + text index trên `name, shortDescription, tags` |
| **Page** | `title, slug ('gioi-thieu', 'ung-dung-giai-phap', 'lien-he', 'bao-gia'), content (HTML), sections: [{ key, type, data }] (xem 2.2), status, seo` |
| **HomeSection** (hoặc lưu trong Page slug `home`) | cấu hình thứ tự & nội dung các section trang chủ (xem 2.2) |
| **Faq** | `question, answer (HTML), group ('home'…), order, isActive` |
| **Application** (thẻ "Ứng dụng thực tế") | `title, slug/anchor, icon/image, summary, content (HTML), relatedProducts[], order` |
| **Lead** (form liên hệ/báo giá) | `type: 'contact'\|'quote'`, `fullName*, phone*, email, company, interest, message, sourceUrl, productRef?, ip, userAgent, status: 'new'\|'contacted'\|'quoted'\|'closed'\|'spam', note (nội bộ), assignedTo` |
| **Review** | `product (ref), rating 1–5, content, name, email, status: 'pending'\|'approved'\|'rejected'` |
| **Media** | `filename, url, mimeType, size, width, height, alt, folder` |
| **Redirect** (tuỳ chọn) | `from, to, code 301/302` – để giữ link cũ |

### Task 2.2 – Cấu trúc section trang chủ (giống site gốc, thứ tự từ trên xuống)

1. `hero_slider` – lấy từ Banner (4 slide).
2. `intro` – đoạn giới thiệu công ty (HTML).
3. `category_grid` – tiêu đề "DANH MỤC SẢN PHẨM", danh sách category `showOnHome` (10 thẻ: ảnh + tên + "Xem N sản phẩm").
4. `cta_band` – "HỖ TRỢ KHẢO SÁT & ĐO ĐẠC HIỆN TRƯỜNG 24/7" / "Bạn Cần Tư Vấn Khắc Phục Tĩnh Điện Cho Dây Chuyền?" + 2 nút (Hotline tel:, Gửi yêu cầu tư vấn → /lien-he/).
5. `featured_products` – "SẢN PHẨM TIÊU BIỂU", 8 sản phẩm `isFeatured`, nút "Xem tất cả 62+ sản phẩm".
6. `brand_block` – "THƯƠNG HIỆU ELTECH ENGINEERS (ẤN ĐỘ)" + 5 sản phẩm của brand.
7. `applications` – "ỨNG DỤNG THỰC TẾ", 6 thẻ (In & Bao Bì; Ép Nhựa & Khuôn Mẫu; Phòng Sạch & Điện Tử; Thu Cuộn – Xả Cuộn – Chia Cuộn; Đóng Gói – Dán Nhãn – IML; Dệt May & Sợi Tổng Hợp).
8. `faq` – "Câu hỏi thường gặp về khử tĩnh điện", accordion 5 câu.

Mỗi section: `{ key, type, isActive, order, title, subtitle, data }` — admin có thể bật/tắt, đổi thứ tự, sửa tiêu đề.

- **DoD Phase 2:** toàn bộ model có file trong `api/src/models/`, export type TS, có index; viết test đơn giản tạo/đọc 1 document cho Product & Lead.

---

## PHASE 3 – API

> Prefix `/api`. Response chuẩn: `{ success: true, data, meta? }` / `{ success: false, error: { code, message, details? } }`.
> Phân trang: `?page=1&limit=12` → `meta: { page, limit, total, totalPages }`.
> Public route: chỉ trả `status = published`. Admin route: `/api/admin/*`, yêu cầu JWT.

### Task 3.1 – Nền tảng
- Middleware: `helmet`, `cors` (whitelist từ env), `compression`, `morgan`, JSON limit 2mb, error handler tập trung, 404 handler, `validate(zodSchema)`.
- Helper `paginate(model, filter, opts)`, `asyncHandler`, `ApiError`.
- Serve static `/uploads` (cache 30 ngày).
- **DoD:** lỗi validate trả 400 đúng format; route không tồn tại trả 404 JSON.

### Task 3.2 – Auth & User
- `POST /api/auth/login` (email, password) → JWT (trả trong body + httpOnly cookie).
- `GET /api/auth/me`, `POST /api/auth/logout`, `PUT /api/auth/change-password`.
- Middleware `requireAuth`, `requireRole('admin')`.
- Rate limit login: 10 lần/15 phút/IP.
- CRUD `/api/admin/users` (chỉ admin).
- Script tạo admin mặc định từ env `ADMIN_EMAIL`, `ADMIN_PASSWORD` khi seed.
- **DoD:** test supertest: login đúng/sai, gọi route admin không token → 401.

### Task 3.3 – Public API (cho Web)
| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/api/settings` | Thông tin site + menu header/footer (gộp 1 call cho layout) |
| GET | `/api/home` | Toàn bộ dữ liệu trang chủ đã populate (banners, categories+count, featured, brand block, applications, faqs) |
| GET | `/api/categories` | Cây danh mục + productCount |
| GET | `/api/categories/:slug` | 1 danh mục |
| GET | `/api/products` | `?category=slug&brand=slug&featured=true&q=...&sort=newest\|name\|popular&page&limit` |
| GET | `/api/products/:slug` | Chi tiết + populate category, brand, related (nếu `related` rỗng → tự lấy 8 sp cùng primaryCategory) ; tăng `viewCount` |
| GET | `/api/search?q=` | Tìm nhanh (autocomplete, trả 8 kết quả: name, slug, image) – hỗ trợ tìm không dấu |
| GET | `/api/pages/:slug` | Trang tĩnh |
| GET | `/api/applications` | Danh sách ứng dụng |
| GET | `/api/faqs?group=home` | FAQ |
| GET | `/api/products/:slug/reviews` | Review đã duyệt |
| POST | `/api/leads` | Gửi form liên hệ/báo giá (zod: fullName, phone bắt buộc, phone đúng định dạng VN) — rate limit 5/phút/IP, honeypot field `website` phải rỗng; lưu DB + gửi email thông báo `LEAD_NOTIFY_EMAIL` (lỗi email không làm fail request) |
| POST | `/api/products/:slug/reviews` | Gửi đánh giá (status pending) |
| GET | `/api/sitemap-data` | Danh sách slug + updatedAt của product/category/page cho sitemap |
| GET | `/api/redirects` | Danh sách redirect cho Next middleware |

- **Tìm không dấu:** lưu thêm field `searchText` (bỏ dấu, lowercase) ở Product khi save (pre-save hook) và query regex trên field đó.
- **DoD:** gọi thử bằng file `api/requests.http` (REST Client) có sẵn ví dụ cho mọi endpoint.

### Task 3.4 – Admin API (CRUD)
Cho mỗi resource: `GET list (search, filter, paginate)`, `GET :id`, `POST`, `PUT :id`, `DELETE :id`, thêm `PATCH :id/status` và `PATCH /reorder` (nhận mảng `{id, order}`) khi cần.
- `/api/admin/products` (+ `POST /:id/duplicate`, bulk delete, bulk set featured)
- `/api/admin/categories`
- `/api/admin/brands`
- `/api/admin/banners`
- `/api/admin/pages`
- `/api/admin/home-sections`
- `/api/admin/applications`
- `/api/admin/faqs`
- `/api/admin/menus/:location`
- `/api/admin/settings` (GET/PUT)
- `/api/admin/leads` (list lọc theo type/status/ngày, cập nhật status/note, `GET /export` xuất CSV)
- `/api/admin/reviews` (duyệt/từ chối)
- `/api/admin/redirects`
- `/api/admin/dashboard` – thống kê: tổng sản phẩm, số lead mới hôm nay/7 ngày/30 ngày, lead theo ngày (30 ngày), top sản phẩm xem nhiều.
- Slug: tự sinh từ `name` bằng `slugify` (locale vi, bỏ dấu), nếu trùng thêm `-2`, `-3`.
- Sau khi tạo/sửa/xoá nội dung public → gọi webhook `WEB_REVALIDATE_URL` (kèm secret) để Next.js làm mới cache. Lỗi webhook chỉ log, không fail.
- **DoD:** test CRUD cho Product và Category; xoá Category đang có sản phẩm → trả 409.

### Task 3.5 – Upload / Media
- `POST /api/admin/media` (multer, nhiều file, chỉ jpg/png/webp/gif/svg, tối đa 5MB/file).
- Sharp: resize nếu rộng > 1920px, tạo thêm bản `webp`, lưu `width/height`.
- Lưu vào `uploads/YYYY/MM/`. Trả về `{ url, ... }` (URL tuyệt đối theo `PUBLIC_URL`).
- `GET /api/admin/media` (paginate, lọc folder), `PUT /:id` (sửa alt), `DELETE /:id` (xoá file + record).
- Thiết kế service upload theo interface `StorageDriver` (local) để sau thay bằng S3/Cloudinary dễ dàng.
- **DoD:** upload ảnh qua Postman/REST Client thành công và mở được URL.

---

## PHASE 4 – Dữ liệu mẫu (crawl & seed)

> ⚠️ Chỉ dùng nội dung/hình ảnh của site gốc nếu bạn là chủ sở hữu hoặc đã được chủ site đồng ý. Nếu không, dùng nội dung giả lập (placeholder) với cùng cấu trúc.

### Task 4.1 – Script crawl (`database/scripts/crawl.ts`)
- Dùng `axios` + `cheerio`. Đầu vào: `https://khutinhdien.natafu.vn`.
- Lấy: danh mục (`/danh-muc-san-pham/*`), tất cả sản phẩm (đi qua `/cua-hang/` có phân trang `page/N/`), với mỗi sản phẩm: tên, slug (từ URL), breadcrumb/category, ảnh gallery, short description, description HTML (tab "Mô tả"), bảng thông số (`<table>` → specs), sản phẩm tương tự.
- Lấy nội dung trang chủ: 4 slide hero, intro, 6 thẻ ứng dụng, 5 FAQ, CTA band, footer (cam kết vàng), thông tin liên hệ.
- Lấy trang `/gioi-thieu/`, `/ung-dung-giai-phap/`, `/lien-he/`, `/bao-gia/`.
- Tải ảnh về `database/seed-data/images/` (giữ tên file), delay 500ms giữa các request, có User-Agent, retry 3 lần.
- Xuất JSON: `database/seed-data/{settings,menus,banners,categories,brands,products,pages,applications,faqs,home-sections}.json`.
- **DoD:** có ~62 sản phẩm, 10 danh mục trong JSON; ảnh tải đủ.

### Task 4.2 – Script seed (`database/scripts/seed.ts`)
- Kết nối bằng `MONGO_URI` (đọc từ `api/.env` hoặc `database/.env`). Tái sử dụng model từ `api/src/models` (import tương đối) để không lặp schema.
- Tuỳ chọn `--fresh` (xoá hết rồi seed lại). Mặc định upsert theo `slug`.
- Copy ảnh từ `seed-data/images` → `api/uploads/seed/`, thay URL ảnh trong dữ liệu thành URL mới, tạo record Media.
- Map `categories`, `related`, `brand` từ slug → ObjectId.
- Tạo user admin mặc định.
- Thêm script `database/scripts/backup.sh` / `restore.sh` dùng `mongodump`/`mongorestore`.
- Script npm trong `database/package.json`: `crawl`, `seed`, `seed:fresh`, `backup`, `restore`.
- **DoD:** chạy `npm run seed:fresh` → mở `GET /api/home` thấy đầy đủ dữ liệu như site gốc.

---

## PHASE 5 – Web (Next.js) – làm giống y site gốc

> Ưu tiên: **giống giao diện gốc**, responsive (mobile ≤ 768px, tablet, desktop), SEO tốt, tốc độ (Lighthouse ≥ 90).
> Server Components fetch API qua `API_URL_INTERNAL` với `next: { revalidate: 300, tags: [...] }`.

### Task 5.1 – Layout chung
- `src/lib/api.ts`: hàm fetch có type cho từng endpoint public.
- `src/types/`: type dùng chung (copy từ api hoặc khai báo lại).
- **Top bar** (nền primary-dark, chữ trắng nhỏ): địa chỉ, Hotline/Zalo, email, tagline, icon mạng xã hội. Ẩn bớt trên mobile.
- **Header** sticky: logo trái; menu giữa (Trang chủ, Giới thiệu, Sản Phẩm ▾ (dropdown danh mục), Ứng Dụng & Giải Pháp ▾, Liên Hệ); nút **BÁO GIÁ NGAY** (nền primary/accent); icon tìm kiếm mở ô search có autocomplete (`/api/search`).
- **Mobile:** nút hamburger → off-canvas menu trượt từ trái, dropdown dạng accordion, ô search trong menu.
- **Footer** (nền dark `#0a1c33`): cột 1 thông tin công ty (tên, mô tả, địa chỉ, phụ trách kinh doanh, hotline, email, website, giờ làm việc); cột 2 danh mục sản phẩm; cột 3 "Cam kết vàng" (6 gạch đầu dòng); dòng copyright.
- **Nút nổi** (fixed góc dưới trái/phải giống plugin gốc): Zalo (`https://zalo.me/<số>`), Gọi điện (`tel:`), có hiệu ứng rung/pulse. Bật/tắt theo Setting.
- Nút "Lên đầu trang".
- Tất cả thông tin liên hệ lấy từ `/api/settings` (không hard-code).
- **DoD:** layout khớp site gốc ở desktop & mobile (so sánh bằng screenshot 2 bên).

### Task 5.2 – Component dùng chung
`Container`, `SectionTitle` (tiêu đề in hoa + gạch chân màu primary), `Button` (primary/outline/white), `Breadcrumb`, `ProductCard` (ảnh, đổi sang ảnh thứ 2 khi hover, tên, "Giá: Liên hệ"), `CategoryCard`, `Pagination`, `Accordion`, `LeadForm`, `RichContent` (render HTML an toàn bằng `sanitize-html`/`isomorphic-dompurify`, style bảng/heading/list bằng `@tailwindcss/typography`), `ImageGallery` (ảnh lớn + thumbnails + zoom/lightbox – dùng `yet-another-react-lightbox`), `Tabs`.

### Task 5.3 – Trang chủ `/`
Render các section theo thứ tự & cờ `isActive` từ `/api/home`:
1. Hero slider (Swiper, autoplay 5s, fade, dots + arrows, ảnh nền full width, badge + H1/H2 + mô tả + 2 nút). Chỉ slide đầu dùng `<h1>`, các slide khác `<h2>`.
2. Intro.
3. Lưới danh mục (desktop 5 cột × 2 hàng, tablet 3, mobile 2).
4. CTA band (nền gradient primary → accent).
5. Sản phẩm tiêu biểu (4 cột desktop, 2 cột mobile) + nút xem tất cả.
6. Khối thương hiệu Eltech.
7. Ứng dụng thực tế (3 cột × 2).
8. FAQ accordion (+ JSON-LD `FAQPage`).
- **DoD:** trang chủ giống site gốc, dữ liệu 100% từ API.

### Task 5.4 – Cửa hàng & Danh mục
- `/cua-hang/` và `/danh-muc-san-pham/[slug]/` dùng chung 1 component `ProductListing`.
- Sidebar trái: danh sách danh mục (kèm số lượng), active theo trang hiện tại. Mobile: sidebar thành nút "Lọc".
- Thanh trên: breadcrumb, tiêu đề, "Hiển thị x–y của N kết quả", sắp xếp (Mới nhất, Tên A–Z, Xem nhiều).
- Lưới 3–4 cột, phân trang (`?page=2`, giữ SEO-friendly; thêm `rel="prev/next"`).
- Mô tả danh mục (nếu có) hiển thị đầu hoặc cuối trang.
- `generateStaticParams` cho mọi danh mục; slug không tồn tại → `notFound()`.
- **DoD:** lọc, sắp xếp, phân trang hoạt động; URL đổi theo query.

### Task 5.5 – Chi tiết sản phẩm `/san-pham/[slug]/`
- Breadcrumb: Trang chủ > Danh mục chính > (tên sản phẩm).
- Cột trái: gallery ảnh (ảnh lớn, thumbnails, zoom/lightbox).
- Cột phải: tên (H1, in hoa), "Giá: Liên hệ", short description, hộp **"Tư Vấn Kỹ Thuật & Báo Giá Chính Hãng"** với nút "💬 Chat Zalo tư vấn" + "📞 Hotline: …" + 3 bullet cam kết, nút "Yêu cầu báo giá sản phẩm này" (mở modal LeadForm điền sẵn tên sản phẩm, `type=quote`, `productRef`).
- Tabs: **Mô tả** (HTML + bảng thông số `specs` + danh sách ứng dụng) | **Đánh giá (n)** (list review đã duyệt + form gửi review: rating, nội dung*, tên*, email*).
- Block liên hệ cuối mô tả.
- **Sản phẩm tương tự** (carousel 4 cột).
- JSON-LD `Product` (không có price → dùng `offers` với `priceSpecification` hoặc bỏ offers) + `BreadcrumbList`.
- `generateStaticParams` cho mọi sản phẩm, ISR.
- **DoD:** giống trang gốc, form báo giá từ trang sản phẩm lưu được lead có `productRef`.

### Task 5.6 – Trang tĩnh
- `/gioi-thieu/`: banner tiêu đề + nội dung HTML từ Page.
- `/ung-dung-giai-phap/`: danh sách Application dạng các khối có `id` = anchor (`#ep-nhua`, `#det-may`, …), mỗi khối có nội dung + sản phẩm liên quan.
- `/lien-he/`: breadcrumb, H1 "LIÊN HỆ & TƯ VẤN KỸ THUẬT", 2 cột: thông tin liên hệ | form "Gửi Yêu Cầu Tư Vấn & Khảo Sát" (`type=contact`); thêm Google Map embed (URL lấy từ Setting, tuỳ chọn).
- `/bao-gia/`: H1 "YÊU CẦU BÁO GIÁ THIẾT BỊ KHỬ TĨNH ĐIỆN", khối "Quyền lợi đối tác" (5 bullet) + form "Gửi Yêu Cầu Báo Giá" (`type=quote`).
- **DoD:** 4 trang hiển thị đúng, nội dung sửa được từ Admin.

### Task 5.7 – LeadForm
- Field: Họ và tên*, Số điện thoại*, Email, Công ty / Nhà máy, Thiết bị / Giải pháp quan tâm (select 11 lựa chọn — danh sách lấy từ Setting để admin sửa được), Mô tả vấn đề tĩnh điện / Yêu cầu kỹ thuật (textarea), honeypot ẩn.
- Validate client bằng `react-hook-form` + `zod` (SĐT VN: `^(0|\+84)(3|5|7|8|9)\d{8}$`).
- Gửi `POST /api/leads` kèm `sourceUrl`. Trạng thái loading, thông báo thành công "Cảm ơn bạn! Chúng tôi sẽ phản hồi trong vòng 15 phút", báo lỗi rõ ràng.
- **DoD:** gửi form → lead xuất hiện trong DB/Admin, email thông báo được gửi (nếu cấu hình SMTP).

### Task 5.8 – Tìm kiếm & 404
- Trang `/tim-kiem/?s=` hiển thị lưới kết quả (hỗ trợ không dấu). Hỗ trợ redirect `/?s=xxx` → `/tim-kiem/?s=xxx`.
- Autocomplete trong header (debounce 300ms).
- Trang 404 tuỳ chỉnh có ô tìm kiếm + link về trang chủ/cửa hàng.

### Task 5.9 – SEO & hiệu năng
- `generateMetadata` mỗi trang: title theo mẫu gốc (`<Tên sản phẩm> - Khử Tĩnh Điện Phú Nguyễn`), description, canonical, OpenGraph (`og:locale=vi_VN`, og:image), Twitter card. Mặc định lấy `Setting.defaultSeo`:
  - Title: `Thiết Bị Khử Tĩnh Điện Phú Nguyễn | Giải Pháp Khử Tĩnh Điện Chính Hãng`
  - Description: `Công Ty TNHH Thương Mại Công Nghiệp Phú Nguyễn chuyên cung cấp thiết bị và giải pháp khử tĩnh điện công nghiệp chính hãng: thanh khử tĩnh điện tầm xa, quạt ion, dao hơi, máy đo tĩnh điện và hệ thống nạp điện. Hotline: 0902 602 202.`
- `app/sitemap.ts` (từ `/api/sitemap-data`), `app/robots.ts`.
- JSON-LD `Organization`/`LocalBusiness` ở layout.
- `middleware.ts`: xử lý Redirect từ DB (cache 5 phút).
- Route `app/api/revalidate/route.ts` nhận webhook từ API (kiểm tra secret) → `revalidateTag`/`revalidatePath`.
- Dùng `next/image` cho mọi ảnh, `priority` cho slide đầu, lazy cho phần còn lại.
- Inject `Setting.scripts.head/body` (Google Analytics…) bằng `next/script`.
- **DoD:** Lighthouse mobile: Performance ≥ 85, SEO ≥ 95, Accessibility ≥ 90.

---

## PHASE 6 – Admin (React + Ant Design)

### Task 6.1 – Nền tảng Admin
- Axios instance: baseURL từ env, gắn `Authorization: Bearer`, interceptor 401 → về trang login.
- Trang **Đăng nhập** (`/login`), lưu token (localStorage) + `AuthContext`, `ProtectedRoute`.
- `AdminLayout`: sidebar (logo, menu), header (tên user, đổi mật khẩu, đăng xuất), breadcrumb, nội dung.
- Menu sidebar:
  - Dashboard
  - Sản phẩm (Danh sách, Thêm mới)
  - Danh mục
  - Thương hiệu
  - Trang chủ (Banner/Slider, Sections)
  - Trang tĩnh
  - Ứng dụng & Giải pháp
  - FAQ
  - Khách hàng liên hệ (Leads) – có badge số lead mới
  - Đánh giá
  - Thư viện ảnh
  - Menu
  - Cài đặt (Thông tin chung, Liên hệ, Footer, Nút nổi, SEO mặc định, Mã nhúng, Danh sách "Thiết bị quan tâm" cho form)
  - Redirect
  - Người dùng (chỉ admin)
- Component dùng chung: `DataTable` (search, filter, phân trang server-side), `ImagePicker` (chọn từ Thư viện ảnh hoặc upload mới, hỗ trợ nhiều ảnh + kéo thả sắp xếp), `RichEditor` (có chèn ảnh từ thư viện, bảng), `SeoFields`, `SlugInput` (tự sinh từ tên, cho sửa), `StatusTag`, `ConfirmDelete`.
- **DoD:** đăng nhập/đăng xuất chạy, chưa login không vào được trang nào.

### Task 6.2 – Dashboard
- Thẻ số liệu: Tổng sản phẩm, Danh mục, Lead mới hôm nay, Lead 30 ngày.
- Biểu đồ lead theo ngày (30 ngày) – `@ant-design/charts` hoặc `recharts`.
- Bảng 10 lead mới nhất, top 5 sản phẩm xem nhiều.

### Task 6.3 – Quản lý sản phẩm
- Danh sách: ảnh thumbnail, tên, danh mục, thương hiệu, nổi bật (switch), trạng thái, ngày cập nhật, thao tác (sửa, nhân bản, xem trên web, xoá). Lọc theo danh mục/brand/trạng thái/nổi bật, tìm theo tên. Chọn nhiều → xoá/đặt nổi bật.
- Form thêm/sửa (tabs): **Thông tin chung** (tên, slug, SKU, danh mục (multi) + danh mục chính, thương hiệu, giá/để trống = Liên hệ, nổi bật, trạng thái, thứ tự) · **Hình ảnh** (gallery kéo thả) · **Mô tả** (short + full, RichEditor) · **Thông số kỹ thuật** (bảng động label/value, thêm/xoá/kéo thả) · **Ứng dụng** (list tag) · **Sản phẩm liên quan** (select search) · **SEO**.
- Cảnh báo khi rời trang chưa lưu.
- **DoD:** tạo sản phẩm mới trong Admin → hiển thị đúng trên Web sau khi revalidate.

### Task 6.4 – Danh mục & Thương hiệu
- Danh mục: dạng bảng cây (parent/child), kéo thả sắp xếp, ảnh, mô tả, `showOnHome`, SEO, hiển thị số sản phẩm.
- Thương hiệu: CRUD đơn giản + `showOnHome`.

### Task 6.5 – Trang chủ
- **Banner/Slider:** list kéo thả thứ tự, bật/tắt, form (ảnh desktop/mobile, badge, tiêu đề, mô tả, danh sách nút {label, url, style}).
- **Sections:** list 8 section kéo thả thứ tự, bật/tắt, sửa tiêu đề/phụ đề và dữ liệu riêng (vd intro HTML, CTA band text + nút, chọn brand cho brand block, số lượng sản phẩm nổi bật).
- Nút "Xem trước trang chủ" mở web ở tab mới.

### Task 6.6 – Trang tĩnh, Ứng dụng, FAQ
- Trang tĩnh: sửa title, slug (khóa slug của trang hệ thống), nội dung HTML, SEO.
- Ứng dụng: CRUD, anchor, ảnh/icon, tóm tắt, nội dung, sản phẩm liên quan, kéo thả thứ tự.
- FAQ: CRUD, nhóm, kéo thả thứ tự.

### Task 6.7 – Leads (khách hàng liên hệ)
- Bảng: thời gian, loại (Liên hệ/Báo giá), họ tên, SĐT (click gọi), email, công ty, thiết bị quan tâm, sản phẩm, trạng thái (tag màu), người phụ trách.
- Lọc theo loại/trạng thái/khoảng ngày, tìm theo tên/SĐT.
- Drawer chi tiết: toàn bộ thông tin + nguồn URL, đổi trạng thái, ghi chú nội bộ.
- Nút **Xuất Excel/CSV**.
- Polling 60s để cập nhật badge lead mới.

### Task 6.8 – Đánh giá, Thư viện ảnh, Menu, Redirect, Users
- Đánh giá: list + duyệt/từ chối/xoá.
- Thư viện ảnh: lưới ảnh, upload kéo thả nhiều file, sửa alt, copy URL, xoá, lọc folder.
- Menu: editor cây cho header/footer (thêm link tự do / chọn danh mục / chọn trang, kéo thả lồng cấp, đánh dấu nút CTA).
- Redirect: CRUD from/to/code.
- Users: CRUD, đặt role, khoá tài khoản, reset mật khẩu.

### Task 6.9 – Cài đặt
- Form chia tab theo nhóm như ở 6.1. Lưu → revalidate toàn site.
- **DoD Phase 6:** mọi nội dung hiển thị trên Web đều sửa được từ Admin, không còn text hard-code trong `web/` (ngoại trừ label UI chung như "Xem chi tiết").

---

## PHASE 7 – Kiểm thử, hoàn thiện, chuẩn bị deploy

### Task 7.1 – Kiểm thử
- API: Vitest + Supertest cho auth, products, categories, leads (validate, rate limit, honeypot). Dùng `mongodb-memory-server` cho test.
- Web: Playwright e2e cơ bản — trang chủ load, vào danh mục, vào sản phẩm, gửi form báo giá thành công.
- Admin: Playwright — đăng nhập, tạo sản phẩm, sửa, xoá.
- **DoD:** `npm test` xanh ở cả 3 project.

### Task 7.2 – So sánh với site gốc
- Chụp screenshot (Playwright) các trang: `/`, `/cua-hang/`, 1 danh mục, 1 sản phẩm, `/lien-he/`, `/bao-gia/` ở 1440px và 390px cho cả site gốc và bản clone → lưu `docs/compare/`, liệt kê khác biệt và sửa.

### Task 7.3 – Bảo mật & chất lượng
- Sanitize HTML khi lưu (API) và khi render (Web).
- Helmet CSP cơ bản cho API; CORS chặt.
- Kiểm tra không lộ `passwordHash` trong response.
- `npm audit` không còn lỗi high/critical.

### Task 7.4 – Chuẩn bị deploy
- `Dockerfile` cho `api`, `web`, `admin` (admin build ra static, serve bằng nginx).
- `docker-compose.prod.yml`: mongo, api, web, admin, nginx reverse proxy (`domain.com` → web, `admin.domain.com` → admin, `domain.com/api` + `/uploads` → api).
- Tài liệu `docs/DEPLOY.md`: đổi `MONGO_URI` sang Mongo Atlas/server riêng, biến môi trường production, backup định kỳ.
- **DoD:** `docker compose -f docker-compose.prod.yml up` chạy được toàn bộ trên máy local.

---

## Thứ tự chạy khi dev

```bash
# 1. Database
docker compose up -d mongo

# 2. API
cd api && cp .env.example .env && npm i && npm run dev     # http://localhost:4000/api/health

# 3. Seed dữ liệu
cd database && npm i && npm run crawl && npm run seed:fresh

# 4. Web
cd web && cp .env.example .env.local && npm i && npm run dev   # http://localhost:3000

# 5. Admin
cd admin && cp .env.example .env && npm i && npm run dev       # http://localhost:5173
```

---

## Checklist tiến độ

**Phase 1 – Khởi tạo**
- [x] 1.1 Khung repo
- [x] 1.2 Database local
- [x] 1.3 Khởi tạo API
- [x] 1.4 Khởi tạo Web
- [x] 1.5 Khởi tạo Admin

**Phase 2 – Models**
- [x] 2.1 Các model
- [x] 2.2 Cấu trúc section trang chủ

**Phase 3 – API**
- [x] 3.1 Nền tảng
- [x] 3.2 Auth & User
- [x] 3.3 Public API
- [x] 3.4 Admin API
- [x] 3.5 Upload / Media

**Phase 4 – Dữ liệu**
- [x] 4.1 Crawl
- [x] 4.2 Seed

**Phase 5 – Web**
- [x] 5.1 Layout chung
- [x] 5.2 Component dùng chung
- [x] 5.3 Trang chủ
- [x] 5.4 Cửa hàng & Danh mục
- [x] 5.5 Chi tiết sản phẩm
- [x] 5.6 Trang tĩnh
- [x] 5.7 LeadForm
- [x] 5.8 Tìm kiếm & 404
- [x] 5.9 SEO & hiệu năng

**Phase 6 – Admin**
- [x] 6.1 Nền tảng Admin
- [x] 6.2 Dashboard
- [x] 6.3 Sản phẩm
- [x] 6.4 Danh mục & Thương hiệu
- [x] 6.5 Trang chủ
- [x] 6.6 Trang tĩnh, Ứng dụng, FAQ
- [x] 6.7 Leads
- [x] 6.8 Đánh giá, Thư viện ảnh, Menu, Redirect, Users
- [x] 6.9 Cài đặt

**Phase 7 – Hoàn thiện**
- [ ] 7.1 Kiểm thử
- [ ] 7.2 So sánh với site gốc
- [ ] 7.3 Bảo mật & chất lượng
- [ ] 7.4 Chuẩn bị deploy

---

## Hướng dẫn cho agent thực thi (Sonnet)

1. Làm **tuần tự theo Phase**, không nhảy cóc (Web/Admin phụ thuộc API, API phụ thuộc Models).
2. Mỗi task: đọc kỹ DoD → code → tự chạy/kiểm tra DoD → đánh dấu `[x]` trong checklist → commit `feat(<phần>): <task id> <mô tả>`.
3. Nếu thông tin trong file này mâu thuẫn với site gốc → **ưu tiên giống site gốc**, ghi chú lại ở cuối file mục "Ghi chú phát sinh".
4. Không hard-code thông tin doanh nghiệp (SĐT, địa chỉ, email) trong code Web — luôn lấy từ API.
5. Khi hết context/bị ngắt: đọc lại checklist để biết task tiếp theo.

## Ghi chú phát sinh

- Nội dung site gốc chưa thống nhất: trang chủ ghi thương hiệu Fraser (UK), nhưng một số trang sản phẩm ghi Eltech Engineers. Seed theo đúng từng trang, admin sẽ chỉnh sau.
- Link mạng xã hội (Facebook/Instagram/YouTube) trên site gốc đang là `#` → để trống trong Setting.
- Crawl thực tế (Phase 4): site gốc hiện có **76 sản phẩm** (không phải 62), **10 danh mục phẳng** (không có cấp cha/con; `thiet-bi-eltech` không hiện ở lưới trang chủ), trang chủ lưới danh mục có 9 thẻ. Home `applications` dùng 6 thẻ riêng (`data.items`) khác 6 khối ở `/ung-dung-giai-phap/` (là collection Application). Hero slide 1 gốc ghi Fraser, khối brand ghi Eltech – giữ nguyên theo trang.
- Model bổ sung khi seed: `Category.homeSummary`, `Application.badge`, `Page.subtitle`. `/api/home` ưu tiên `data.featuredSlugs` / `data.productSlugs` của section (giữ đúng thứ tự gốc), rồi mới tới `isFeatured` / theo brand.
- Phase 5: Lighthouse mobile (chạy local, production build, `sharp` đã cài – thiếu `sharp` thì Performance trang chủ chỉ ~50): Home 88 / Cửa hàng 88 / Sản phẩm 86 / Liên hệ 100 (Performance); SEO 100 mọi trang; Accessibility 95–100. Trang CMS (`gioi-thieu`, `ung-dung-giai-phap`, `lien-he`, `bao-gia`) dùng CSS `.cms` trong globals.css để dựng lại lưới 12 cột Flatsome của HTML gốc.
- Phase 6: Admin dùng antd 6 / React 19 / Tiptap 3 (ngoài ROADMAP: thêm `recharts`, `@dnd-kit`). Dùng chung `CrudPage` + `DataTable` + `SortModal`. Menu header lồng cấp sửa bằng cây kéo thả. Thêm `Setting.texts` (hộp tư vấn sản phẩm, tiêu đề/mô tả form liên hệ & báo giá, lời cảm ơn) và `LOGIN_RATE_LIMIT` (env) cho API. Web thêm route `[slug]` hiển thị trang CMS do admin tạo, và `title.template` lấy từ `Setting.siteName` (không còn hard-code tên công ty ở metadata).

# Web (Next.js 14)

```bash
cp .env.example .env.local
npm i
npm run dev      # http://localhost:3000
npm run build
```

## Cấu trúc

- `src/app/` – route (trang chủ, `cua-hang`, `danh-muc-san-pham/[slug]`, `san-pham/[slug]`, `gioi-thieu`, `ung-dung-giai-phap`, `lien-he`, `bao-gia`, `tim-kiem`, `sitemap.ts`, `robots.ts`, `api/revalidate`).
- `src/lib/api.ts` – hàm fetch có type (ISR `revalidate: 300` + tag để API làm mới cache qua webhook).
- `src/middleware.ts` – redirect `/?s=` → `/tim-kiem/` và redirect lưu trong DB (cache 5 phút).
- Mọi thông tin doanh nghiệp (SĐT, địa chỉ, email, menu...) lấy từ `/api/settings`, không hard-code.

## Biến môi trường

`NEXT_PUBLIC_API_URL`, `API_URL_INTERNAL`, `NEXT_PUBLIC_SITE_URL`, `REVALIDATE_SECRET` (phải trùng `WEB_REVALIDATE_SECRET` của API).
API cần cho phép origin của web trong `CORS_ORIGINS`.

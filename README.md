# Shana Belting (shanabelts.com)

Website catalog dây curoa / dây đai công nghiệp (không giỏ hàng, giá "Liên hệ", chuyển đổi bằng form báo giá/liên hệ).
Chi tiết kế hoạch: xem [ROADMAP.md](ROADMAP.md).

## Kiến trúc

```
webbanhang/
├── docker-compose.yml   # MongoDB local (+ mongo-express)
├── database/            # Script seed, crawl, backup, index
├── api/                 # Node.js + Express + TypeScript + Mongoose   (port 4000)
├── web/                 # Next.js 14 + TypeScript + Tailwind            (port 3000)
└── admin/               # React + Vite + TypeScript + Ant Design        (port 5173)
```

Mỗi thư mục là một project độc lập (có `package.json`, `.env.example`, `README.md` riêng). Yêu cầu Node >= 20, dùng npm.

## Thứ tự khởi động

```bash
# 1. MongoDB
docker compose up -d mongo            # hoặc dùng Mongo cài sẵn, xem database/README.md

# 2. API
cd api && cp .env.example .env && npm i && npm run dev     # http://localhost:4000/api/health

# 3. Seed dữ liệu (sau Phase 4)
cd database && npm i && npm run seed:fresh

# 4. Web
cd web && cp .env.example .env.local && npm i && npm run dev   # http://localhost:3000

# 5. Admin
cd admin && cp .env.example .env && npm i && npm run dev       # http://localhost:5173
```

Cấu hình kết nối (Mongo URI, API URL, JWT secret, SMTP) đều đọc từ `.env`.

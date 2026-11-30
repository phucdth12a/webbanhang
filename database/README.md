# Database

MongoDB 7, database `khutinhdien`, URI mặc định: `mongodb://localhost:27017/khutinhdien`.

## Cách 1 – Docker

```bash
docker compose up -d mongo                    # chỉ Mongo
docker compose --profile tools up -d          # kèm mongo-express (http://localhost:8081)
mongosh mongodb://localhost:27017             # kiểm tra kết nối
docker compose down                           # tắt (giữ dữ liệu); thêm -v để xoá dữ liệu
```

## Cách 2 – Mongo cài sẵn trên máy (macOS / Homebrew)

```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
mongosh mongodb://localhost:27017
```

## Đổi sang Mongo khác (Atlas, server riêng)

Chỉ cần sửa `MONGO_URI` trong `api/.env`.

## Dữ liệu mẫu

```bash
cd database && npm i
npm run crawl          # (tuỳ chọn) crawl lại site gốc -> seed-data/*.json + seed-data/images/ (cache HTML ở .cache/, thêm --fresh để tải lại)
npm run seed           # upsert theo slug (chạy lại nhiều lần an toàn)
npm run seed:fresh     # xoá TOÀN BỘ dữ liệu (cả leads, users) rồi seed lại
npm run backup         # mongodump -> backups/<timestamp>.gz   (cần mongodump)
npm run restore -- backups/xxx.gz
```

- Seed đọc `MONGO_URI`, `UPLOAD_DIR`, `PUBLIC_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` từ `database/.env` hoặc `api/.env`.
- Ảnh được copy sang `api/uploads/seed/` và có bản ghi Media; JSON trỏ ảnh dạng `images/<tên-file>` và được đổi thành URL tuyệt đối khi seed.
- `seed-data/images/` không commit (≈40MB, nội dung của site gốc) – tạo lại bằng `npm run crawl`. Các file JSON thì có commit nên `npm run seed` chạy được ngay nếu đã có thư mục ảnh.
- Nội dung crawl từ khutinhdien.natafu.vn chỉ dùng cho demo cá nhân, không đưa lên production/công khai khi chưa được chủ site đồng ý.

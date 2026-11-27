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

Các script crawl/seed/backup sẽ được thêm ở Phase 4.

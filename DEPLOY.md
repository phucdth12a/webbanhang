# Deploy bản xem thử (miễn phí)

Atlas (DB) + Cloudinary (ảnh) + Render (api) + Vercel (web, admin).

## 1. Cloudinary
Dashboard → copy `Cloud name`, `API Key`, `API Secret`.

## 2. MongoDB Atlas
Cluster M0 → Network Access: cho phép `0.0.0.0/0` (Render free không có IP cố định) → lấy `MONGO_URI`.

## 3. API trên Render
New → Blueprint → chọn repo (đọc `render.yaml`). Điền các biến `sync: false`.
- `PUBLIC_URL` = URL Render của service.
- `CORS_ORIGINS` điền sau khi có URL Vercel (cách nhau bằng dấu phẩy, không có `/` cuối).
- Tạo admin: chạy local `npm run create-admin` trong `api/` với `MONGO_URI` trỏ Atlas, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
- Free plan ngủ sau 15 phút không có request; lần gọi đầu sẽ chậm.

## 4. Web (Next.js) trên Vercel
Root Directory: `web`. Biến môi trường:
- `NEXT_PUBLIC_API_URL` = `https://<api>.onrender.com/api`
- `NEXT_PUBLIC_SITE_URL` = URL của web trên Vercel
- `WEB_REVALIDATE_SECRET` trùng với bên api

## 5. Admin (Vite) trên Vercel
Root Directory: `admin`. Biến môi trường:
- `VITE_API_URL` = `https://<api>.onrender.com/api`
- `VITE_WEB_URL` = URL web

Cuối cùng quay lại Render cập nhật `CORS_ORIGINS`, `WEB_REVALIDATE_URL`.

## Ảnh cũ
Ảnh upload local (`/uploads/...`) không tự chuyển lên Cloudinary; upload lại qua admin.

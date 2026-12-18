# Coti Haha — Học song ngữ Anh · Nhật từ gốc

Ứng dụng web học song ngữ **Tiếng Anh (dựng lại từ gốc)** và **Tiếng Nhật (từ con số 0)** với **Tiếng Việt chuẩn sát ngữ cảnh**, tích hợp dịch bôi đen tức thì, tập viết Kana, luyện 4 kỹ năng, thẻ ôn SM-2 SRS, **Firebase Auth (Google + Email)** và **Cloudflare D1 tự động đồng bộ**.

## Chạy cục bộ
```bash
npm install
npm run dev
```
Mở `http://localhost:5175/` (hoặc `http://localhost:4173/` sau khi chạy `npm run build && npm run preview`).

## Kiến trúc Đăng nhập & Lưu trữ (100% Free, không ngủ đông)
- **Firebase Auth (Spark Plan — Free 50.000 user/tháng):** Đăng nhập Google 1-click & Email/Mật khẩu.
- **Cloudflare D1 (Free 5 GB, 5 triệu lượt đọc/ngày):** Lưu & tự đồng bộ thẻ SRS, chữ Kana và tiến độ qua `GET/PUT /api/sync` trong [worker/index.ts](worker/index.ts) (tự xác minh chữ ký JWT RS256 của Firebase và tự tạo bảng `user_sync_state`).

### Biến môi trường cần đặt trên Cloudflare Workers
- **Build variables (Settings → Build → Variables):**
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_PROJECT_ID`
- **Bindings (Settings → Bindings):**
  - Thêm **D1 database** tên biến `DB` (trỏ vào database `coti-haha-db`).
- **Runtime variable tùy chọn (Settings → Variables and Secrets):**
  - `FIREBASE_PROJECT_ID` = `<projectId của bạn>` để khóa cứng xác thực cho đúng 1 project Firebase.

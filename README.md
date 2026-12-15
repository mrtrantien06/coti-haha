# Coti Haha — Học song ngữ Anh · Nhật từ gốc

Ứng dụng web học song ngữ **Tiếng Anh (dựng lại từ gốc)** và **Tiếng Nhật (từ con số 0)** với **Tiếng Việt chuẩn sát ngữ cảnh**, tích hợp dịch bôi đen tức thì, tập viết Kana, luyện 4 kỹ năng, thẻ ôn SM-2 SRS và đăng nhập Google đồng bộ Google Drive.

## Tính năng chính
- **Dịch sát nghĩa 3 chiều (Anh · Nhật · Việt)** + **Dịch bôi đen tức thì** (chọn ngôn ngữ nguồn/đích linh hoạt, cảnh báo bẫy dịch đen từng chữ, từ điển đa nghĩa theo từ loại, lưu thẳng vào thẻ SRS).
- **Gốc Tiếng Anh**: 44 âm IPA kèm khẩu hình tiếng Việt & luyện 10 cặp âm dễ nhầm, 6 bài khung xương ngữ pháp, phòng khám 20 bẫy đọc hiểu sai nghĩa.
- **Tiếng Nhật từ số 0**: 46 Hiragana, 46 Katakana, biến âm/âm ghép, khung tập viết ô ly *genkō yōshi*, quiz phản xạ Kana, ngữ pháp đảo ngữ SOV & 10 trợ từ, 24 Kanji mở đầu qua âm Hán-Việt.
- **Cầu Song ngữ & Xưởng 4 kỹ năng**: Cầu cú pháp `SVO ↔ SOV` tương tác, luyện Nghe–Nói Shadowing (tốc độ chuẩn & `0.65x`), truyện ngắn đọc hiểu song ngữ, luyện viết ghép câu.
- **Thẻ ôn thông minh SM-2 SRS**: Lật thẻ bằng `Space`, tự chấm `1–4`, xuất/nhập JSON.
- **Đăng nhập tài khoản Google**: Google Identity Services + đồng bộ sao lưu riêng tư lên Google Drive (`appDataFolder`).

## Chạy cục bộ
```bash
npm install
npm run dev
```
Mở `http://127.0.0.1:5173/`.

## Cấu hình Đăng nhập Google (tùy chọn)
Tạo tệp `.env` từ `.env.example` (hoặc dán trực tiếp Client ID trong nút **Đăng nhập Google** trên web):
```env
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```
Nhớ thêm đường dẫn chạy web (ví dụ `http://127.0.0.1:5173`, `http://localhost:5173`, hoặc domain Vercel của bạn) vào mục **Authorized JavaScript origins** trên Google Cloud Console.

## Deploy lên Vercel
Import trực tiếp repository này trên Vercel — cả giao diện Vite và hàm serverless `/api/translate` (`api/translate.ts`) đều tự động hoạt động.

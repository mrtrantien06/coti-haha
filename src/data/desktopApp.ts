export interface DesktopAppRelease {
  appName: string;
  fileName: string;
  version: string;
  releaseDate: string;
  platform: string;
  /** File size display string, e.g. "~250 MB" */
  fileSize: string;
  /**
   * Direct download URL (Cloudflare R2 e.g. https://dl.cotihaha.tech/LingoLens.exe
   * or public GitHub Release URL). Also overridable via VITE_DESKTOP_APP_URL.
   * Leave empty string '' while build is still in progress.
   */
  downloadUrl: string;
  sha256?: string;
  highlights: {
    id: string;
    title: string;
    detail: string;
  }[];
  changelog: string[];
  requirements: string[];
}

const envDownloadUrl =
  (import.meta.env.VITE_DESKTOP_APP_URL as string | undefined)?.trim() || '';

export const DESKTOP_APP_RELEASE: DesktopAppRelease = {
  appName: 'LingoLens Desktop',
  fileName: 'LingoLens.exe',
  version: 'v1.2 (Anh · Nhật · Việt)',
  releaseDate: '16/12/2026',
  platform: 'Windows 10 / 11 (64-bit)',
  fileSize: '~250 MB (đóng gói 1 tệp duy nhất, kèm sẵn model offline)',
  downloadUrl: envDownloadUrl,
  sha256: '',
  highlights: [
    {
      id: 'ocr-screen',
      title: 'Quét dịch màn hình tức thì (OCR Anh · Nhật)',
      detail:
        'Kéo khung chọn bất kỳ vùng chữ nào trên game, PDF, manga, video hay ứng dụng Windows để nhận diện và dịch ngay — tích hợp RapidOCR + ONNX chạy nội bộ.',
    },
    {
      id: 'offline-nmt',
      title: 'Dịch ngoại tuyến không cần mạng (ja ↔ en ↔ vi)',
      detail:
        'Đóng gói sẵn mô hình dịch máy offline ngay trong ứng dụng, phản hồi nhanh, không tốn API key và vẫn dùng bình thường khi mất kết nối Internet.',
    },
    {
      id: 'tts-jp-en',
      title: 'Phát âm chuẩn Tiếng Anh & Tiếng Nhật',
      detail:
        'Nghe đọc trực tiếp câu vừa quét trên màn hình để luyện tai và sửa phát âm song song trong lúc đọc tài liệu hoặc chơi game.',
    },
    {
      id: 'portable-persist',
      title: '1 tệp .exe chạy ngay · Tự nhớ cài đặt',
      detail:
        'Đóng gói gọn 1 tệp LingoLens.exe không hiện cửa sổ CMD đen, tự động lưu lại ngôn ngữ, phím tắt và tùy chọn hiển thị mỗi khi tắt mở lại.',
    },
  ],
  changelog: [
    'Bổ sung nhận diện OCR tiếng Nhật (RapidOCR + ONNX Runtime) hoạt động ngoại tuyến.',
    'Tích hợp mô hình dịch Nhật ↔ Anh offline (ja_en, en_ja) và dịch ảnh tiếng Nhật.',
    'Hỗ trợ phát âm tiếng Nhật và tự động lưu / khôi phục toàn bộ cài đặt khi tắt mở app.',
    'Đóng gói 1 file duy nhất LingoLens.exe không hiện cửa sổ dòng lệnh CMD.',
  ],
  requirements: [
    'Hệ điều hành: Windows 10 hoặc Windows 11 (64-bit).',
    'Dung lượng trống: tối thiểu 500 MB (tệp tải ~250 MB kèm sẵn mô hình OCR & dịch ngoại tuyến).',
    'Không cần cài đặt Python, không cần khóa API.',
  ],
};

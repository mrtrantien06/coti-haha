import { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Cpu,
  Download,
  HardDrive,
  Laptop,
  Languages,
  ScanText,
  ShieldCheck,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { DESKTOP_APP_RELEASE } from '../data/desktopApp';

const HIGHLIGHT_ICONS = {
  'ocr-screen': ScanText,
  'offline-nmt': WifiOff,
  'tts-jp-en': Volume2,
  'portable-persist': Cpu,
} as const;

export function DesktopAppView() {
  const [copiedSha, setCopiedSha] = useState<boolean>(false);
  const release = DESKTOP_APP_RELEASE;
  const isReady = Boolean(release.downloadUrl);

  const handleCopySha = async () => {
    if (!release.sha256) return;
    try {
      await navigator.clipboard.writeText(release.sha256);
      setCopiedSha(true);
      window.setTimeout(() => setCopiedSha(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6 pb-8 kb-enter">
      {/* Hero / Download Header Card */}
      <section className="kb-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] text-xs font-semibold bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border border-[var(--indigo-border)]">
                <Laptop className="w-3.5 h-3.5" strokeWidth={1.9} />
                <span>Ứng dụng Windows đồng hành cùng Coti Haha</span>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] text-xs font-semibold border ${
                  isReady
                    ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                    : 'bg-[var(--vi-soft)] text-[var(--vi-anchor)] border-[var(--vi-border)]'
                }`}
              >
                {isReady ? (
                  <>
                    <Check className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Sẵn sàng tải xuống · {release.version}</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.9} />
                    <span>Đang hoàn thiện đóng gói · {release.version}</span>
                  </>
                )}
              </span>
            </div>

            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink-primary)] leading-tight">
              {release.appName} — Quét dịch màn hình Anh · Nhật · Việt
            </h1>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              Dịch mọi đoạn chữ ngoài trình duyệt (PDF, game, manga, video, phần mềm Windows) chỉ bằng thao tác kéo khung màn hình — chạy hoàn toàn ngoại tuyến, không cần cài thêm thư viện.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
            {isReady ? (
              <a
                href={release.downloadUrl}
                download={release.fileName}
                className="kb-press h-11 px-5 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] hover:bg-[var(--indigo-seal-hover)] text-[var(--paper-surface)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" strokeWidth={2} />
                <span>Tải {release.fileName}</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="h-11 px-5 rounded-[var(--radius-control)] bg-[var(--paper-inset)] border border-[var(--rule-strong)] text-[var(--ink-tertiary)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-not-allowed"
              >
                <Clock className="w-4 h-4" strokeWidth={1.9} />
                <span>Đang chuẩn bị liên kết tải {release.fileName}</span>
              </button>
            )}
            <span className="text-xs text-[var(--ink-tertiary)] tabular-nums">
              {release.platform} · {release.fileSize}
            </span>
          </div>
        </div>

        {/* Metadata strip */}
        <div className="border-t border-[var(--rule-subtle)] pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
            <Languages className="w-4 h-4 text-[var(--jp-jade)] shrink-0" strokeWidth={1.85} />
            <span>
              Hỗ trợ: <strong className="text-[var(--ink-primary)]">Anh · Nhật · Việt</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
            <HardDrive className="w-4 h-4 text-[var(--indigo-seal)] shrink-0" strokeWidth={1.85} />
            <span>
              Định dạng: <strong className="text-[var(--ink-primary)]">1 tệp chạy thẳng (.exe)</strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
            <ShieldCheck className="w-4 h-4 text-[var(--ok-moss)] shrink-0" strokeWidth={1.85} />
            <span>
              Cập nhật: <strong className="tabular-nums text-[var(--ink-primary)]">{release.releaseDate}</strong>
            </span>
          </div>
        </div>
      </section>

      {/* Feature Grid (4 clear capabilities) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {release.highlights.map((item) => {
          const Icon = HIGHLIGHT_ICONS[item.id as keyof typeof HIGHLIGHT_ICONS] ?? ScanText;
          return (
            <article key={item.id} className="kb-card p-5 space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-[9px] bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border border-[var(--indigo-border)] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" strokeWidth={1.85} />
                </span>
                <h2 className="text-[15px] font-semibold text-[var(--ink-primary)] leading-snug">
                  {item.title}
                </h2>
              </div>
              <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                {item.detail}
              </p>
            </article>
          );
        })}
      </section>

      {/* Balanced 2-column section: Changelog + Install/SmartScreen Guide */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <article className="kb-card p-5 space-y-3.5">
          <h2 className="text-base font-bold text-[var(--ink-primary)] pb-2.5 border-b border-[var(--rule-subtle)]">
            Có gì mới trong {release.version}
          </h2>
          <ul className="space-y-2 text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
            {release.changelog.map((line, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check
                  className="w-4 h-4 text-[var(--ok-moss)] shrink-0 mt-0.5"
                  strokeWidth={2}
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          {release.sha256 && (
            <div className="pt-3 border-t border-[var(--rule-subtle)] space-y-1.5">
              <div className="text-xs font-semibold text-[var(--ink-primary)]">
                Mã kiểm tra toàn vẹn SHA-256
              </div>
              <div className="flex items-center gap-2">
                <code className="font-ipa text-[11px] text-[var(--ink-tertiary)] break-all flex-1">
                  {release.sha256}
                </code>
                <button
                  type="button"
                  onClick={handleCopySha}
                  className="kb-press h-8 px-2.5 rounded-[6px] border border-[var(--rule-strong)] bg-[var(--paper-surface)] hover:bg-[var(--paper-hover)] text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {copiedSha ? (
                    <Check className="w-3.5 h-3.5 text-[var(--ok-moss)]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedSha ? 'Đã chép' : 'Chép'}</span>
                </button>
              </div>
            </div>
          )}
        </article>

        <article className="kb-card p-5 space-y-3.5">
          <h2 className="text-base font-bold text-[var(--ink-primary)] pb-2.5 border-b border-[var(--rule-subtle)]">
            Hướng dẫn chạy nhanh trên Windows
          </h2>
          <ol className="space-y-2 text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed list-decimal pl-4">
            <li>
              Tải tệp <strong className="text-[var(--ink-primary)]">{release.fileName}</strong> và đặt vào một thư mục cố định (ví dụ <code className="font-ipa">D:\LingoLens\</code>) để ứng dụng lưu dữ liệu cài đặt ổn định.
            </li>
            <li>
              Nhấp đúp mở <strong className="text-[var(--ink-primary)]">{release.fileName}</strong>. Nếu Windows Defender SmartScreen hiện cảnh báo tệp mới chưa ký số, bấm <strong>More info</strong> → <strong>Run anyway</strong>.
            </li>
            <li>
              Chọn ngôn ngữ nguồn/đích (Anh / Nhật / Việt), bật khung quét OCR trên bất kỳ ứng dụng nào — mọi tùy chọn sẽ tự lưu lại cho lần mở tiếp theo.
            </li>
          </ol>

          <div className="pt-3 border-t border-[var(--rule-subtle)] space-y-1.5">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">Yêu cầu hệ thống</div>
            <ul className="space-y-1 text-xs text-[var(--ink-tertiary)]">
              {release.requirements.map((req, idx) => (
                <li key={idx}>• {req}</li>
              ))}
            </ul>
          </div>
        </article>
      </section>
    </div>
  );
}

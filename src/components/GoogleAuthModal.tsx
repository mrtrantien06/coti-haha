import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CloudDownload,
  CloudUpload,
  Copy,
  ExternalLink,
  KeyRound,
  Loader2,
  LogOut,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import {
  getConfiguredGoogleClientId,
  isEnvGoogleClientId,
  isValidGoogleClientIdFormat,
  mountGoogleSignInButton,
  pullBackupFromGoogleDrive,
  pushBackupToGoogleDrive,
  saveGoogleClientId,
} from '../lib/googleAuth';
import type { AuthUser, LearnerProgress, SrsCard } from '../types/learning';

export function GoogleGIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export interface GoogleAuthModalProps {
  open: boolean;
  theme: 'light' | 'dark';
  user: AuthUser | null;
  cards: SrsCard[];
  progress: LearnerProgress;
  onClose: () => void;
  onSignedIn: (user: AuthUser) => void;
  onSignOut: () => void;
  onCloudPulled: (cards: SrsCard[], progress: LearnerProgress, syncedAt: number) => void;
  onCloudPushed: (syncedAt: number) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatSyncTime(ts?: number): string {
  if (!ts) return 'Chưa đồng bộ Google Drive';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    }).format(new Date(ts));
  } catch {
    return 'Vừa đồng bộ';
  }
}

export function GoogleAuthModal({
  open,
  theme,
  user,
  cards,
  progress,
  onClose,
  onSignedIn,
  onSignOut,
  onCloudPulled,
  onCloudPushed,
}: GoogleAuthModalProps) {
  const [clientId, setClientId] = useState<string>(() => getConfiguredGoogleClientId());
  const [clientIdDraft, setClientIdDraft] = useState<string>(() => getConfiguredGoogleClientId());
  const [editingClientId, setEditingClientId] = useState<boolean>(false);

  const [gisLoading, setGisLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [copiedOrigin, setCopiedOrigin] = useState<string>('');

  const [showLocalForm, setShowLocalForm] = useState<boolean>(false);
  const [localName, setLocalName] = useState<string>('');
  const [localEmail, setLocalEmail] = useState<string>('');

  const [syncBusy, setSyncBusy] = useState<'push' | 'pull' | null>(null);
  const [syncNotice, setSyncNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const googleBtnRef = useRef<HTMLDivElement | null>(null);
  const envLocked = isEnvGoogleClientId();
  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'http://127.0.0.1:5173';

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Mount official Google Sign-In button when Client ID is ready and user is signed out
  useEffect(() => {
    if (!open || user || !clientId || editingClientId) return;
    const container = googleBtnRef.current;
    if (!container) return;

    let cancelled = false;
    setGisLoading(true);
    setAuthError('');

    mountGoogleSignInButton({
      container,
      clientId,
      theme,
      width: Math.min(360, Math.max(260, container.clientWidth || 340)),
      onSuccess: (signedUser) => {
        if (!cancelled) {
          onSignedIn(signedUser);
          onClose();
        }
      },
      onError: (msg) => {
        if (!cancelled) setAuthError(msg);
      },
    })
      .then(() => {
        if (!cancelled) setGisLoading(false);
      })
      .catch((err) => {
        if (!cancelled) {
          setGisLoading(false);
          setAuthError(
            err instanceof Error
              ? err.message
              : 'Không thể khởi tạo nút đăng nhập Google.'
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, user, clientId, editingClientId, theme, onSignedIn, onClose]);

  if (!open) return null;

  const handleSaveClientId = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = clientIdDraft.trim();
    if (!trimmed) {
      saveGoogleClientId('');
      setClientId('');
      setEditingClientId(false);
      setAuthError('');
      return;
    }
    if (!isValidGoogleClientIdFormat(trimmed)) {
      setAuthError(
        'Google Client ID chưa đúng định dạng (thường có đuôi .apps.googleusercontent.com).'
      );
      return;
    }
    saveGoogleClientId(trimmed);
    setClientId(trimmed);
    setEditingClientId(false);
    setAuthError('');
  };

  const handleCopyOrigin = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedOrigin(value);
      window.setTimeout(() => setCopiedOrigin(''), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const handleCreateLocalProfile = (e: FormEvent) => {
    e.preventDefault();
    const name = localName.trim();
    const email = localEmail.trim().toLowerCase();
    if (!name) {
      setAuthError('Hãy nhập tên hiển thị cho hồ sơ học của bạn.');
      return;
    }
    const slug = (email || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 32);

    const localUser: AuthUser = {
      id: `local_${slug || 'learner'}`,
      name,
      email: email || 'Hồ sơ học cục bộ trên máy này',
      provider: 'local',
      signedInAt: Date.now(),
    };
    setAuthError('');
    onSignedIn(localUser);
    onClose();
  };

  const handleDrivePush = async () => {
    if (!user || user.provider !== 'google' || !clientId) return;
    setSyncBusy('push');
    setSyncNotice(null);
    try {
      const syncedAt = await pushBackupToGoogleDrive(clientId, user.email, {
        version: 1,
        updatedAt: Date.now(),
        cards,
        progress,
      });
      onCloudPushed(syncedAt);
      setSyncNotice({
        kind: 'ok',
        text: `Đã sao lưu ${cards.length} thẻ SRS & tiến độ lên Google Drive riêng tư của bạn.`,
      });
    } catch (err) {
      setSyncNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Đồng bộ lên Google Drive thất bại.',
      });
    } finally {
      setSyncBusy(null);
    }
  };

  const handleDrivePull = async () => {
    if (!user || user.provider !== 'google' || !clientId) return;
    setSyncBusy('pull');
    setSyncNotice(null);
    try {
      const data = await pullBackupFromGoogleDrive(clientId, user.email);
      if (!data) {
        setSyncNotice({
          kind: 'err',
          text: 'Chưa có bản sao lưu Coti Haha nào trên Google Drive của tài khoản này. Hãy bấm "Lưu lên Google Drive" trước.',
        });
        return;
      }
      onCloudPulled(data.cards, data.progress, data.updatedAt);
      setSyncNotice({
        kind: 'ok',
        text: `Đã khôi phục ${data.cards.length} thẻ SRS & tiến độ từ Google Drive.`,
      });
    } catch (err) {
      setSyncNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Không tải được dữ liệu từ Google Drive.',
      });
    } finally {
      setSyncBusy(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coti-auth-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        style={{ transformOrigin: 'center' }}
        className="kb-enter w-full max-w-[460px] max-h-[90dvh] flex flex-col rounded-[var(--radius-sheet)] bg-[var(--paper-surface)] shadow-[var(--shadow-popover)] border border-[var(--rule-strong)] text-[var(--ink-primary)] overflow-hidden"
      >
        {/* Header */}
        <div className="shrink-0 px-5 py-4 border-b border-[var(--rule-subtle)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-[8px] bg-[var(--paper-inset)] border border-[var(--rule-subtle)] flex items-center justify-center shrink-0">
              <GoogleGIcon className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="coti-auth-title"
                className="text-[15px] font-semibold leading-tight text-[var(--ink-primary)]"
              >
                {user ? 'Tài khoản học Coti Haha' : 'Đăng nhập tài khoản Google'}
              </h2>
              <p className="text-xs text-[var(--ink-tertiary)] mt-0.5 truncate">
                {user
                  ? 'Lưu riêng thẻ SRS, Kana đã thuộc & đồng bộ Google Drive'
                  : 'Giữ nguyên toàn bộ thẻ ôn & tiến độ theo từng tài khoản'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại tài khoản"
            className="kb-press w-9 h-9 rounded-[var(--radius-control)] inline-flex items-center justify-center text-[var(--ink-tertiary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.85} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-4">
          {user ? (
            <>
              {/* Profile Summary */}
              <div className="flex items-center gap-3.5">
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border border-[var(--rule-strong)] shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border border-[var(--indigo-border)] flex items-center justify-center text-sm font-bold shrink-0">
                    {getInitials(user.name)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[15px] font-semibold text-[var(--ink-primary)] truncate">
                      {user.name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-pill)] text-[11px] font-medium border ${
                        user.provider === 'google'
                          ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                          : 'bg-[var(--paper-inset)] text-[var(--ink-secondary)] border-[var(--rule-strong)]'
                      }`}
                    >
                      {user.provider === 'google' ? (
                        <>
                          <ShieldCheck className="w-3 h-3" strokeWidth={2} />
                          <span>Google</span>
                        </>
                      ) : (
                        <>
                          <User className="w-3 h-3" strokeWidth={2} />
                          <span>Hồ sơ cục bộ</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-tertiary)] truncate mt-0.5">
                    {user.email}
                  </p>
                </div>
              </div>

              {/* Account Stats Strip */}
              <div className="border-y border-[var(--rule-subtle)] py-3 grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="tabular-nums text-base font-bold text-[var(--ink-primary)]">
                    {cards.length}
                  </div>
                  <div className="text-xs text-[var(--ink-tertiary)]">Thẻ SRS</div>
                </div>
                <div className="border-x border-[var(--rule-subtle)]">
                  <div className="tabular-nums text-base font-bold text-[var(--jp-jade)]">
                    {progress.masteredKana.length}/92
                  </div>
                  <div className="text-xs text-[var(--ink-tertiary)]">Kana thuộc</div>
                </div>
                <div>
                  <div className="tabular-nums text-base font-bold text-[var(--vi-anchor)]">
                    {progress.streakDays} ngày
                  </div>
                  <div className="text-xs text-[var(--ink-tertiary)]">Chuỗi học</div>
                </div>
              </div>

              {/* Google Drive Cloud Sync (real appDataFolder) */}
              {user.provider === 'google' ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      Đồng bộ đám mây (Google Drive riêng tư)
                    </span>
                    <span className="text-[var(--ink-tertiary)] tabular-nums">
                      {formatSyncTime(user.lastCloudSyncAt)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    Dữ liệu được lưu vào thư mục ẩn riêng của ứng dụng trên Google Drive của chính bạn (Coti Haha không đọc bất kỳ tệp cá nhân nào khác).
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleDrivePush}
                      disabled={syncBusy !== null}
                      className="kb-press h-10 px-3 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] hover:bg-[var(--indigo-seal-hover)] text-[var(--paper-surface)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      {syncBusy === 'push' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CloudUpload className="w-3.5 h-3.5" strokeWidth={1.9} />
                      )}
                      <span>Lưu lên Google Drive</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDrivePull}
                      disabled={syncBusy !== null}
                      className="kb-press h-10 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] hover:bg-[var(--paper-hover)] text-[var(--ink-primary)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      {syncBusy === 'pull' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CloudDownload className="w-3.5 h-3.5" strokeWidth={1.9} />
                      )}
                      <span>Tải từ Google Drive</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 text-xs text-[var(--ink-secondary)] leading-relaxed">
                  <p>
                    Hồ sơ cục bộ lưu dữ liệu tách biệt ngay trên trình duyệt này. Để đồng bộ qua nhiều thiết bị bằng Google Drive, hãy đăng xuất và gắn <strong>Google Client ID</strong>.
                  </p>
                </div>
              )}

              {syncNotice && (
                <div
                  className={`rounded-[var(--radius-control)] border px-3 py-2.5 text-xs flex items-start gap-2 ${
                    syncNotice.kind === 'ok'
                      ? 'bg-[var(--ok-soft)] border-[var(--ok-border)] text-[var(--ok-moss)]'
                      : 'bg-[var(--trap-soft)] border-[var(--trap-border)] text-[var(--trap-vermilion)]'
                  }`}
                >
                  {syncNotice.kind === 'ok' ? (
                    <Check className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
                  )}
                  <span className="leading-relaxed">{syncNotice.text}</span>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Signed Out State */}
              {clientId && !editingClientId ? (
                <div className="space-y-3">
                  <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                    Đăng nhập bằng tài khoản Google chính thức để lưu riêng tiến độ học, danh sách thẻ SRS và bật đồng bộ Google Drive.
                  </p>

                  <div className="py-2 flex flex-col items-center justify-center min-h-[54px]">
                    {gisLoading && (
                      <div className="flex items-center gap-2 text-xs text-[var(--ink-tertiary)] mb-2">
                        <Loader2 className="w-4 h-4 animate-spin text-[var(--indigo-seal)]" />
                        <span>Đang nạp nút đăng nhập Google...</span>
                      </div>
                    )}
                    <div ref={googleBtnRef} className="w-full flex justify-center" />
                  </div>

                  {!envLocked && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setClientIdDraft(clientId);
                          setEditingClientId(true);
                          setAuthError('');
                        }}
                        className="kb-press h-8 px-2 rounded-[6px] text-xs font-medium text-[var(--ink-tertiary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Đổi Google Client ID</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSaveClientId} className="space-y-3">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">
                      Kích hoạt Đăng nhập Google chính thức (Google Identity Services)
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                      Vì Coti Haha chạy trực tiếp trên trình duyệt không qua máy chủ trung gian, bạn chỉ cần dán <strong>Google OAuth Web Client ID</strong> miễn phí 1 lần:
                    </p>
                  </div>

                  <ol className="text-xs text-[var(--ink-secondary)] space-y-1.5 list-decimal pl-4 leading-relaxed">
                    <li>
                      Mở{' '}
                      <a
                        href="https://console.cloud.google.com/apis/credentials"
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[var(--indigo-seal)] hover:underline inline-flex items-center gap-0.5"
                      >
                        Google Cloud Console → Credentials
                        <ExternalLink className="w-3 h-3" />
                      </a>{' '}
                      → tạo <strong>OAuth client ID</strong> (loại <em>Web application</em>).
                    </li>
                    <li>
                      Thêm đường dẫn web hiện tại vào mục <strong>Authorized JavaScript origins</strong>:
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {Array.from(new Set([currentOrigin, 'http://localhost:5173'])).map(
                          (origin) => (
                            <button
                              key={origin}
                              type="button"
                              onClick={() => handleCopyOrigin(origin)}
                              className="kb-press h-7 px-2 rounded-[6px] border border-[var(--rule-strong)] bg-[var(--paper-inset)] text-[11px] font-ipa text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>{origin}</span>
                              {copiedOrigin === origin ? (
                                <Check className="w-3 h-3 text-[var(--ok-moss)]" />
                              ) : (
                                <Copy className="w-3 h-3 text-[var(--ink-tertiary)]" />
                              )}
                            </button>
                          )
                        )}
                      </div>
                    </li>
                    <li>
                      Dán mã <strong>Client ID</strong> (đuôi <code className="font-ipa">.apps.googleusercontent.com</code>) vào ô bên dưới hoặc khai báo <code className="font-ipa">VITE_GOOGLE_CLIENT_ID</code> trong tệp <code className="font-ipa">.env</code>.
                    </li>
                  </ol>

                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={clientIdDraft}
                      onChange={(e) => setClientIdDraft(e.target.value)}
                      placeholder="123456789-abcdef.apps.googleusercontent.com"
                      aria-label="Google OAuth Web Client ID"
                      className="kb-inset w-full h-10 px-3 text-xs font-ipa text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="kb-press flex-1 h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] hover:bg-[var(--indigo-seal-hover)] text-[var(--paper-surface)] text-xs font-semibold cursor-pointer"
                      >
                        Lưu & Mở nút Đăng nhập Google
                      </button>
                      {editingClientId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingClientId(false);
                            setAuthError('');
                          }}
                          className="kb-press h-10 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
                        >
                          Hủy
                        </button>
                      )}
                    </div>
                  </div>
                </form>
              )}

              {authError && (
                <div className="rounded-[var(--radius-control)] bg-[var(--trap-soft)] border border-[var(--trap-border)] px-3 py-2.5 flex items-start gap-2 text-xs text-[var(--trap-vermilion)]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.9} />
                  <span className="leading-relaxed">{authError}</span>
                </div>
              )}

              {/* Optional Local Profile Section */}
              <div className="pt-3 border-t border-[var(--rule-subtle)] space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowLocalForm((v) => !v);
                    setAuthError('');
                  }}
                  className="kb-press w-full h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] hover:bg-[var(--paper-hover)] text-xs font-medium text-[var(--ink-secondary)] flex items-center justify-between cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[var(--ink-tertiary)]" />
                    <span>Chưa có Google Client ID? Tạo hồ sơ học cục bộ ngay</span>
                  </span>
                </button>

                {showLocalForm && (
                  <form onSubmit={handleCreateLocalProfile} className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={localName}
                      onChange={(e) => setLocalName(e.target.value)}
                      placeholder="Tên của bạn (ví dụ: Minh Anh)"
                      aria-label="Tên hiển thị hồ sơ cục bộ"
                      className="kb-inset w-full h-9 px-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />
                    <input
                      type="email"
                      value={localEmail}
                      onChange={(e) => setLocalEmail(e.target.value)}
                      placeholder="Email ghi chú (tùy chọn)"
                      aria-label="Email ghi chú"
                      className="kb-inset w-full h-9 px-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />
                    <button
                      type="submit"
                      className="kb-press w-full h-9 px-3 rounded-[var(--radius-control)] bg-[var(--jp-jade)] hover:bg-[var(--jp-jade-hover)] text-[var(--paper-surface)] text-xs font-semibold cursor-pointer"
                    >
                      Bắt đầu học với hồ sơ cục bộ
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer when signed in */}
        {user && (
          <div className="shrink-0 px-5 py-3 bg-[var(--paper-canvas)] border-t border-[var(--rule-subtle)] flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--ink-tertiary)]">
              Tiến độ tự động lưu theo tài khoản này
            </span>
            <button
              type="button"
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="kb-press h-9 px-3 rounded-[var(--radius-control)] border border-[var(--trap-border)] bg-[var(--trap-soft)] text-[var(--trap-vermilion)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.9} />
              <span>Đăng xuất</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

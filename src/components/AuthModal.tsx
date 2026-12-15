import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  Cloud,
  CloudOff,
  Copy,
  Database,
  ExternalLink,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import {
  getFirebaseConfig,
  isEnvFirebaseConfig,
  parseFirebaseSnippet,
  resetFirebaseInstance,
  saveFirebaseConfig,
  sendPasswordResetFirebase,
  signInWithEmailFirebase,
  signInWithGoogleFirebase,
  signUpWithEmailFirebase,
  type FirebaseWebConfig,
} from '../lib/firebaseAuth';
import type { D1StatusInfo } from '../lib/d1Sync';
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

export interface AuthModalProps {
  open: boolean;
  user: AuthUser | null;
  cards: SrsCard[];
  progress: LearnerProgress;
  d1Status: D1StatusInfo;
  syncState: 'idle' | 'syncing' | 'synced' | 'local-only' | 'error';
  lastSyncAt?: number;
  syncError?: string;
  onClose: () => void;
  onFirebaseConfigUpdated: () => void;
  onLocalProfileSignIn: (user: AuthUser) => void;
  onSignOut: () => void;
  onManualSyncNow: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatSyncTime(ts?: number): string {
  if (!ts) return 'Chưa đồng bộ';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    }).format(new Date(ts));
  } catch {
    return 'Vừa xong';
  }
}

export function AuthModal({
  open,
  user,
  cards,
  progress,
  d1Status,
  syncState,
  lastSyncAt,
  syncError,
  onClose,
  onFirebaseConfigUpdated,
  onLocalProfileSignIn,
  onSignOut,
  onManualSyncNow,
}: AuthModalProps) {
  const envLocked = isEnvFirebaseConfig();
  const [fbConfig, setFbConfig] = useState<FirebaseWebConfig | null>(() => getFirebaseConfig());
  const [editingConfig, setEditingConfig] = useState<boolean>(false);

  const [apiKeyDraft, setApiKeyDraft] = useState<string>(fbConfig?.apiKey ?? '');
  const [authDomainDraft, setAuthDomainDraft] = useState<string>(fbConfig?.authDomain ?? '');
  const [projectIdDraft, setProjectIdDraft] = useState<string>(fbConfig?.projectId ?? '');
  const [snippetDraft, setSnippetDraft] = useState<string>('');

  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [nameInput, setNameInput] = useState<string>('');
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');

  const [busy, setBusy] = useState<'google' | 'email' | 'reset' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [okMsg, setOkMsg] = useState<string>('');
  const [copiedDomain, setCopiedDomain] = useState<boolean>(false);

  const [showLocalForm, setShowLocalForm] = useState<boolean>(false);
  const [localName, setLocalName] = useState<string>('');
  const [localEmail, setLocalEmail] = useState<string>('');

  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname : 'cotihaha.tech';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      const latest = getFirebaseConfig();
      setFbConfig(latest);
      setApiKeyDraft(latest?.apiKey ?? '');
      setAuthDomainDraft(latest?.authDomain ?? '');
      setProjectIdDraft(latest?.projectId ?? '');
      setErrorMsg('');
      setOkMsg('');
    }
  }, [open]);

  if (!open) return null;

  const handleSnippetChange = (raw: string) => {
    setSnippetDraft(raw);
    const extracted = parseFirebaseSnippet(raw);
    if (extracted.apiKey) setApiKeyDraft(extracted.apiKey);
    if (extracted.authDomain) setAuthDomainDraft(extracted.authDomain);
    if (extracted.projectId) setProjectIdDraft(extracted.projectId);
  };

  const handleSaveConfig = (e: FormEvent) => {
    e.preventDefault();
    const apiKey = apiKeyDraft.trim();
    const authDomain = authDomainDraft.trim();
    const projectId = projectIdDraft.trim();
    if (!apiKey || !authDomain || !projectId) {
      setErrorMsg('Hãy điền đủ cả 3 trường: apiKey, authDomain và projectId từ Firebase.');
      return;
    }
    const nextCfg: FirebaseWebConfig = { apiKey, authDomain, projectId };
    saveFirebaseConfig(nextCfg);
    resetFirebaseInstance();
    setFbConfig(nextCfg);
    setEditingConfig(false);
    setErrorMsg('');
    setOkMsg('Đã lưu cấu hình Firebase! Bạn có thể bấm Đăng nhập Google ngay bên dưới.');
    onFirebaseConfigUpdated();
  };

  const handleGoogleSignIn = async () => {
    setBusy('google');
    setErrorMsg('');
    setOkMsg('');
    try {
      await signInWithGoogleFirebase();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Đăng nhập Google thất bại.');
    } finally {
      setBusy(null);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput) {
      setErrorMsg('Vui lòng nhập đầy đủ Email và Mật khẩu.');
      return;
    }
    setBusy('email');
    setErrorMsg('');
    setOkMsg('');
    try {
      if (authTab === 'signup') {
        await signUpWithEmailFirebase(nameInput, emailInput, passwordInput);
      } else {
        await signInWithEmailFirebase(emailInput, passwordInput);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xác thực bằng Email.');
    } finally {
      setBusy(null);
    }
  };

  const handleForgotPassword = async () => {
    if (!emailInput.trim()) {
      setErrorMsg('Hãy nhập địa chỉ Email của bạn vào ô trên trước khi bấm Quên mật khẩu.');
      return;
    }
    setBusy('reset');
    setErrorMsg('');
    setOkMsg('');
    try {
      await sendPasswordResetFirebase(emailInput);
      setOkMsg(`Đã gửi email đặt lại mật khẩu tới ${emailInput.trim()}. Hãy kiểm tra hộp thư.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không gửi được email khôi phục.');
    } finally {
      setBusy(null);
    }
  };

  const handleCopyHost = async () => {
    try {
      await navigator.clipboard.writeText(currentHost);
      setCopiedDomain(true);
      window.setTimeout(() => setCopiedDomain(false), 1600);
    } catch {
      // ignore clipboard error
    }
  };

  const handleCreateLocalProfile = (e: FormEvent) => {
    e.preventDefault();
    const name = localName.trim();
    if (!name) {
      setErrorMsg('Hãy nhập tên hiển thị cho hồ sơ cục bộ.');
      return;
    }
    const email = localEmail.trim().toLowerCase();
    const slug = (email || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 32);

    onLocalProfileSignIn({
      id: `local_${slug || 'learner'}`,
      name,
      email: email || 'Hồ sơ cục bộ trên máy này',
      provider: 'local',
      signedInAt: Date.now(),
    });
    onClose();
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
        className="kb-enter w-full max-w-[468px] max-h-[90dvh] flex flex-col rounded-[var(--radius-sheet)] bg-[var(--paper-surface)] shadow-[var(--shadow-popover)] border border-[var(--rule-strong)] text-[var(--ink-primary)] overflow-hidden"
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
                {user ? 'Tài khoản & Đồng bộ Coti Haha' : 'Đăng nhập Coti Haha'}
              </h2>
              <p className="text-xs text-[var(--ink-tertiary)] mt-0.5 truncate">
                Firebase Auth (Google / Email) + Cloudflare D1 tự đồng bộ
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
                        user.provider === 'local'
                          ? 'bg-[var(--paper-inset)] text-[var(--ink-secondary)] border-[var(--rule-strong)]'
                          : 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                      }`}
                    >
                      {user.provider === 'google' ? (
                        <>
                          <ShieldCheck className="w-3 h-3" strokeWidth={2} />
                          <span>Google</span>
                        </>
                      ) : user.provider === 'email' ? (
                        <>
                          <Mail className="w-3 h-3" strokeWidth={2} />
                          <span>Email</span>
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

              {/* Stats Row */}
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

              {/* Cloudflare D1 Sync Status Panel */}
              {user.provider !== 'local' ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                      <Database className="w-3.5 h-3.5 text-[var(--indigo-seal)]" strokeWidth={1.9} />
                      <span>Cloudflare D1 (Tự động đồng bộ)</span>
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-pill)] text-[11px] font-semibold border ${
                        d1Status.d1Bound
                          ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                          : 'bg-[var(--vi-soft)] text-[var(--vi-anchor)] border-[var(--vi-border)]'
                      }`}
                    >
                      {d1Status.d1Bound ? (
                        <>
                          <Cloud className="w-3 h-3" />
                          <span>Đã kết nối D1</span>
                        </>
                      ) : (
                        <>
                          <CloudOff className="w-3 h-3" />
                          <span>Chưa gắn D1</span>
                        </>
                      )}
                    </span>
                  </div>

                  {d1Status.d1Bound ? (
                    <>
                      <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                        Mọi thẻ SRS, chữ Kana và tiến độ học được tự động lưu vào cơ sở dữ liệu Cloudflare D1 theo tài khoản của bạn. Lần đồng bộ gần nhất:{' '}
                        <strong className="tabular-nums text-[var(--ink-primary)]">
                          {formatSyncTime(lastSyncAt)}
                        </strong>
                        .
                      </p>
                      <button
                        type="button"
                        onClick={onManualSyncNow}
                        disabled={syncState === 'syncing'}
                        className="kb-press w-full h-10 px-3 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] hover:bg-[var(--indigo-seal-hover)] text-[var(--paper-surface)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        {syncState === 'syncing' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.9} />
                        )}
                        <span>
                          {syncState === 'syncing' ? 'Đang đồng bộ D1...' : 'Đồng bộ với Cloudflare D1 ngay'}
                        </span>
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                      Tài khoản Firebase đã đăng nhập thành công (dữ liệu đang lưu trên máy này). Để bật đồng bộ điện thoại ↔ máy tính, vào Cloudflare → Worker <strong>coti-haha</strong> → <strong>Settings → Bindings → Add D1 database</strong> đặt tên biến là <code className="font-ipa">DB</code>.
                    </p>
                  )}

                  {syncError && (
                    <div className="rounded-[var(--radius-control)] bg-[var(--trap-soft)] border border-[var(--trap-border)] px-3 py-2 text-xs text-[var(--trap-vermilion)] flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{syncError}</span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  Hồ sơ cục bộ chỉ lưu trên trình duyệt này. Để đồng bộ tự động giữa điện thoại và máy tính qua Cloudflare D1, hãy đăng xuất và đăng nhập bằng Google / Email.
                </p>
              )}
            </>
          ) : (
            <>
              {/* Signed Out: Firebase Auth ready OR Setup Config */}
              {fbConfig && !editingConfig ? (
                <div className="space-y-4">
                  {/* Primary 1-click Google Sign-In */}
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={busy !== null}
                    className="kb-press w-full h-11 px-4 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] hover:bg-[var(--paper-hover)] text-sm font-semibold text-[var(--ink-primary)] inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
                  >
                    {busy === 'google' ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[var(--indigo-seal)]" />
                    ) : (
                      <GoogleGIcon className="w-4 h-4" />
                    )}
                    <span>Tiếp tục với tài khoản Google</span>
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-3 text-xs text-[var(--ink-tertiary)]">
                    <span className="h-px flex-1 bg-[var(--rule-subtle)]" />
                    <span>hoặc dùng Email & Mật khẩu</span>
                    <span className="h-px flex-1 bg-[var(--rule-subtle)]" />
                  </div>

                  {/* Login / Sign Up tabs */}
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-[var(--radius-control)] bg-[var(--paper-inset)]">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('login');
                        setErrorMsg('');
                        setOkMsg('');
                      }}
                      className={`kb-press h-8 rounded-[6px] text-xs font-semibold cursor-pointer ${
                        authTab === 'login'
                          ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                          : 'text-[var(--ink-tertiary)]'
                      }`}
                    >
                      Đăng nhập
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('signup');
                        setErrorMsg('');
                        setOkMsg('');
                      }}
                      className={`kb-press h-8 rounded-[6px] text-xs font-semibold cursor-pointer ${
                        authTab === 'signup'
                          ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                          : 'text-[var(--ink-tertiary)]'
                      }`}
                    >
                      Tạo tài khoản mới
                    </button>
                  </div>

                  <form onSubmit={handleEmailSubmit} className="space-y-2.5">
                    {authTab === 'signup' && (
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="Tên hiển thị (ví dụ: Trần Tiến)"
                        aria-label="Tên hiển thị"
                        className="kb-inset w-full h-10 px-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                      />
                    )}
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Email của bạn"
                      aria-label="Email"
                      required
                      className="kb-inset w-full h-10 px-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                      aria-label="Mật khẩu"
                      required
                      minLength={6}
                      className="kb-inset w-full h-10 px-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />

                    <button
                      type="submit"
                      disabled={busy !== null}
                      className="kb-press w-full h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] hover:bg-[var(--indigo-seal-hover)] text-[var(--paper-surface)] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {busy === 'email' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{authTab === 'signup' ? 'Đăng ký tài khoản' : 'Đăng nhập'}</span>
                    </button>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      {authTab === 'login' ? (
                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          disabled={busy !== null}
                          className="kb-press h-8 px-1.5 rounded-[6px] text-xs font-medium text-[var(--indigo-seal)] hover:underline cursor-pointer"
                        >
                          {busy === 'reset' ? 'Đang gửi email...' : 'Quên mật khẩu?'}
                        </button>
                      ) : (
                        <span />
                      )}

                      {!envLocked && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingConfig(true);
                            setErrorMsg('');
                          }}
                          className="kb-press h-8 px-2 rounded-[6px] text-xs font-medium text-[var(--ink-tertiary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <KeyRound className="w-3 h-3" />
                          <span>Đổi cấu hình Firebase</span>
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              ) : (
                <form onSubmit={handleSaveConfig} className="space-y-3">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">
                      Kết nối Firebase Auth (miễn phí, bật Google 1 nút gạt)
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                      Mở{' '}
                      <a
                        href="https://console.firebase.google.com/"
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[var(--indigo-seal)] hover:underline inline-flex items-center gap-0.5"
                      >
                        Firebase Console
                        <ExternalLink className="w-3 h-3" />
                      </a>{' '}
                      → bật <strong>Google</strong> &amp; <strong>Email/Password</strong> trong <em>Authentication</em> → thêm tên miền hiện tại vào <em>Authorized domains</em>:
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={handleCopyHost}
                        className="kb-press h-7 px-2.5 rounded-[6px] border border-[var(--rule-strong)] bg-[var(--paper-inset)] text-[11px] font-ipa text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{currentHost}</span>
                        {copiedDomain ? (
                          <Check className="w-3 h-3 text-[var(--ok-moss)]" />
                        ) : (
                          <Copy className="w-3 h-3 text-[var(--ink-tertiary)]" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Smart paste snippet */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-medium text-[var(--ink-tertiary)]">
                      Dán nhanh đoạn firebaseConfig từ Firebase (tự tách 3 ô dưới):
                    </label>
                    <textarea
                      rows={3}
                      value={snippetDraft}
                      onChange={(e) => handleSnippetChange(e.target.value)}
                      placeholder={'const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "..." };'}
                      className="kb-inset w-full p-2.5 text-[11px] font-ipa text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      value={apiKeyDraft}
                      onChange={(e) => setApiKeyDraft(e.target.value)}
                      placeholder="VITE_FIREBASE_API_KEY (AIzaSy...)"
                      aria-label="Firebase API Key"
                      className="kb-inset w-full h-9 px-3 text-xs font-ipa text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />
                    <input
                      type="text"
                      value={authDomainDraft}
                      onChange={(e) => setAuthDomainDraft(e.target.value)}
                      placeholder="VITE_FIREBASE_AUTH_DOMAIN (ten-du-an.firebaseapp.com)"
                      aria-label="Firebase Auth Domain"
                      className="kb-inset w-full h-9 px-3 text-xs font-ipa text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />
                    <input
                      type="text"
                      value={projectIdDraft}
                      onChange={(e) => setProjectIdDraft(e.target.value)}
                      placeholder="VITE_FIREBASE_PROJECT_ID (ten-du-an)"
                      aria-label="Firebase Project ID"
                      className="kb-inset w-full h-9 px-3 text-xs font-ipa text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="submit"
                      className="kb-press flex-1 h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] hover:bg-[var(--indigo-seal-hover)] text-[var(--paper-surface)] text-xs font-semibold cursor-pointer"
                    >
                      Lưu &amp; Bật Đăng nhập Google / Email
                    </button>
                    {editingConfig && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingConfig(false);
                          setErrorMsg('');
                        }}
                        className="kb-press h-10 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
                      >
                        Hủy
                      </button>
                    )}
                  </div>
                </form>
              )}

              {okMsg && (
                <div className="rounded-[var(--radius-control)] bg-[var(--ok-soft)] border border-[var(--ok-border)] px-3 py-2.5 flex items-start gap-2 text-xs text-[var(--ok-moss)]">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
                  <span className="leading-relaxed">{okMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-[var(--radius-control)] bg-[var(--trap-soft)] border border-[var(--trap-border)] px-3 py-2.5 flex items-start gap-2 text-xs text-[var(--trap-vermilion)]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.9} />
                  <span className="leading-relaxed">{errorMsg}</span>
                </div>
              )}

              {/* Optional Local Offline Profile */}
              <div className="pt-3 border-t border-[var(--rule-subtle)] space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowLocalForm((v) => !v);
                    setErrorMsg('');
                  }}
                  className="kb-press w-full h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] hover:bg-[var(--paper-hover)] text-xs font-medium text-[var(--ink-secondary)] flex items-center justify-between cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[var(--ink-tertiary)]" />
                    <span>Chưa thiết lập Firebase? Tạo hồ sơ học cục bộ ngay</span>
                  </span>
                </button>

                {showLocalForm && (
                  <form onSubmit={handleCreateLocalProfile} className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={localName}
                      onChange={(e) => setLocalName(e.target.value)}
                      placeholder="Tên hiển thị của bạn"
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
              {user.provider !== 'local' && d1Status.d1Bound
                ? 'Tự đồng bộ đám mây Cloudflare D1'
                : 'Đang lưu tách riêng trên trình duyệt'}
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

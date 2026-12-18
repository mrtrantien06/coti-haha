import { useEffect, useId, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  Cloud,
  Copy,
  Eye,
  EyeOff,
  Flame,
  Layers,
  LogOut,
  Map as MapIcon,
  Plug,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  configureFirebase,
  getFirebaseConfig,
  loginWithEmail,
  parseFirebaseSnippet,
  registerWithEmail,
  requestPasswordReset,
  signInWithGoogle,
  signOutAccount,
  syncNowWithCloud,
  useAuth,
} from '../app/auth';
import { useCards } from '../app/cards';
import { overall } from '../app/plan';
import { usePreferences } from '../app/preferences';
import { useProgress } from '../app/progress';
import { useScopedLessons } from '../course/customPacks';
import { formatActiveLanguagesLabel } from '../course/languages';
import { SpringTabs } from './SpringTabs';

export type AuthTab = 'signup' | 'login';

const AUTH_TABS: readonly { id: AuthTab; label: string }[] = [
  { id: 'signup', label: 'Tạo tài khoản mới' },
  { id: 'login', label: 'Đăng nhập' },
];

/* ---------- global open state (openable from any route) ---------- */

let dialogState: { open: boolean; tab: AuthTab } = { open: false, tab: 'signup' };
const dialogListeners = new Set<() => void>();

export function openAuthDialog(tab: AuthTab = 'signup') {
  dialogState = { open: true, tab };
  dialogListeners.forEach((fn) => fn());
}

export function closeAuthDialog() {
  dialogState = { ...dialogState, open: false };
  dialogListeners.forEach((fn) => fn());
}

function useDialogState() {
  return useSyncExternalStore(
    (fn) => {
      dialogListeners.add(fn);
      return () => dialogListeners.delete(fn);
    },
    () => dialogState,
    () => dialogState
  );
}

/* ---------- Google "G" mark ---------- */

export function GoogleGIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AccountAvatar({
  name,
  picture,
  size = 36,
}: {
  name: string;
  picture?: string;
  size?: number;
}) {
  if (picture) {
    return (
      <img
        className="account-avatar"
        src={picture}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span className="account-avatar" style={{ width: size, height: size }} aria-hidden>
      {initialsOf(name)}
    </span>
  );
}

/* ---------- Firebase Google OAuth setup ---------- */

function FirebaseSetupPanel({ onDone }: { onDone?: () => void }) {
  const existing = getFirebaseConfig();
  const [snippet, setSnippet] = useState('');
  const [apiKey, setApiKey] = useState(existing?.apiKey ?? '');
  const [authDomain, setAuthDomain] = useState(existing?.authDomain ?? '');
  const [projectId, setProjectId] = useState(existing?.projectId ?? '');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const fid = useId();
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';

  return (
    <div className="auth-setup blur-swap">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Plug aria-hidden width={16} height={16} style={{ color: 'var(--cobalt)' }} />
        <strong style={{ fontSize: '0.875rem' }}>Kết nối Firebase Google OAuth (làm 1 lần)</strong>
      </div>
      <ol className="auth-setup__steps">
        <li>
          Mở Firebase Console → <strong>Authentication</strong> → bật nhà cung cấp <strong>Google</strong>.
        </li>
        <li>
          Thêm tên miền này vào <strong>Authorized domains</strong>:{' '}
          <button
            type="button"
            className="text-btn"
            style={{ minHeight: 26, padding: '2px 8px' }}
            onClick={() => {
              void navigator.clipboard?.writeText(hostname).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              });
            }}
          >
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            <code style={{ border: 0, background: 'transparent', padding: 0 }}>{hostname}</code>
          </button>
        </li>
        <li>Dán đoạn cấu hình web (firebaseConfig) vào ô bên dưới rồi bấm Lưu.</li>
      </ol>

      <label className="field-label" htmlFor={`${fid}-fb-snippet`}>
        Dán nhanh đoạn firebaseConfig
      </label>
      <textarea
        id={`${fid}-fb-snippet`}
        className="textarea"
        style={{ minHeight: 84, fontSize: '0.8125rem' }}
        value={snippet}
        placeholder={'const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "..." }'}
        onChange={(e) => {
          const raw = e.target.value;
          setSnippet(raw);
          const parsed = parseFirebaseSnippet(raw);
          if (parsed.apiKey) setApiKey(parsed.apiKey);
          if (parsed.authDomain) setAuthDomain(parsed.authDomain);
          if (parsed.projectId) setProjectId(parsed.projectId);
        }}
      />

      <div className="auth-setup__fields">
        <div>
          <label className="field-label" htmlFor={`${fid}-fb-api`}>
            apiKey
          </label>
          <input id={`${fid}-fb-api`} className="input" value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor={`${fid}-fb-domain`}>
            authDomain
          </label>
          <input
            id={`${fid}-fb-domain`}
            className="input"
            value={authDomain}
            onChange={(e) => setAuthDomain(e.target.value)}
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`${fid}-fb-project`}>
            projectId
          </label>
          <input
            id={`${fid}-fb-project`}
            className="input"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          />
        </div>
      </div>

      {msg && (
        <p role="status" className={`auth-alert auth-alert--${msg.kind}`}>
          {msg.text}
        </p>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={() => {
            try {
              configureFirebase({ apiKey, authDomain, projectId });
              setMsg({
                kind: 'ok',
                text: 'Đã lưu cấu hình. Bấm lại "Đăng nhập nhanh bằng Google" để mở cửa sổ Google chính thức.',
              });
              onDone?.();
            } catch (err) {
              setMsg({
                kind: 'error',
                text: err instanceof Error ? err.message : 'Cấu hình chưa hợp lệ.',
              });
            }
          }}
        >
          Lưu cấu hình Firebase
        </button>
        {existing && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => {
              configureFirebase(null);
              setApiKey('');
              setAuthDomain('');
              setProjectId('');
              setMsg({ kind: 'ok', text: 'Đã gỡ cấu hình Firebase. Tài khoản Email vẫn lưu trên trình duyệt này.' });
            }}
          >
            Gỡ cấu hình
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Signed-in account summary ---------- */

function AccountSummaryPanel({ onNavigate }: { onNavigate?: () => void }) {
  const auth = useAuth();
  const prefs = usePreferences();
  const lessons = useScopedLessons();
  const progress = useProgress();
  const cards = useCards();
  const ov = overall(progress, lessons);
  const [syncBusy, setSyncBusy] = useState(false);
  const [showFirebase, setShowFirebase] = useState(false);
  const user = auth.user;
  if (!user) return null;

  const syncLabel =
    auth.syncState === 'syncing'
      ? 'Đang đồng bộ…'
      : auth.syncState === 'synced'
        ? `Đã đồng bộ đám mây${
            auth.lastSyncAt
              ? ` lúc ${new Date(auth.lastSyncAt).toLocaleTimeString('vi-VN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}`
              : ''
          }`
        : auth.syncState === 'error'
          ? auth.syncError ?? 'Đồng bộ chưa thành công.'
          : 'Đang lưu an toàn trên trình duyệt này';

  return (
    <div className="auth-panel" data-no-translate>
      <div className="account-head">
        <AccountAvatar name={user.name} picture={user.picture} size={48} />
        <div style={{ minWidth: 0 }}>
          <div className="account-head__name">{user.name}</div>
          <div className="muted account-head__email">{user.email}</div>
          <span className={`tag ${user.provider === 'google' ? 'tag--both' : 'tag--line'}`} style={{ marginTop: 4 }}>
            {user.provider === 'google' ? (
              <>
                <GoogleGIcon size={12} /> Google
              </>
            ) : (
              'Tài khoản Email'
            )}
          </span>
        </div>
      </div>

      <div className="account-stats">
        <div className="account-stat">
          <MapIcon aria-hidden />
          <strong className="num">
            {ov.done}/{ov.total}
          </strong>
          <span>bài đã xong</span>
        </div>
        <div className="account-stat">
          <Flame aria-hidden />
          <strong className="num">{progress.streakDays}</strong>
          <span>ngày liên tiếp</span>
        </div>
        <div className="account-stat">
          <Layers aria-hidden />
          <strong className="num">{cards.length}</strong>
          <span>thẻ SM-2</span>
        </div>
      </div>

      <p className="muted" style={{ margin: 0, fontSize: '0.8125rem' }}>
        Lộ trình hiện tại: <strong style={{ color: 'var(--ink)' }}>{formatActiveLanguagesLabel(prefs.activeLanguages, prefs.studyMode)}</strong>
      </p>

      <div className="well" style={{ display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', fontWeight: 700 }}>
            <Cloud aria-hidden width={15} height={15} style={{ color: 'var(--cobalt)' }} />
            Đồng bộ đa thiết bị
          </span>
          <span
            className={`tag ${
              auth.syncState === 'synced' ? 'tag--ok' : auth.syncState === 'error' ? 'tag--red' : 'tag--line'
            }`}
          >
            {auth.d1Status.d1Bound && auth.firebaseConfigured ? 'Cloudflare D1' : 'Lưu cục bộ'}
          </span>
        </div>
        <span className="muted" style={{ fontSize: '0.8125rem' }}>
          {syncLabel}
        </span>
        {auth.firebaseConfigured && auth.d1Status.d1Bound && (
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            disabled={syncBusy || auth.syncState === 'syncing'}
            onClick={async () => {
              setSyncBusy(true);
              await syncNowWithCloud();
              setSyncBusy(false);
            }}
          >
            <RefreshCw aria-hidden /> Đồng bộ ngay
          </button>
        )}
      </div>

      {!auth.envLocked && (
        <div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            aria-expanded={showFirebase}
            onClick={() => setShowFirebase((v) => !v)}
          >
            <Plug aria-hidden />
            {showFirebase ? 'Đóng cấu hình Firebase' : 'Cấu hình Firebase (tuỳ chọn)'}
          </button>
          {showFirebase && <FirebaseSetupPanel />}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' }}>
        <a
          className="btn btn--primary btn--sm"
          href="#/"
          onClick={() => onNavigate?.()}
        >
          Vào bàn học
        </a>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => {
            onNavigate?.();
            void signOutAccount();
          }}
        >
          <LogOut aria-hidden /> Đăng xuất
        </button>
      </div>
    </div>
  );
}

/* ---------- Embedded auth panel (Home hero + modal) ---------- */

export function EmbeddedAuthPanel({
  defaultTab = 'signup',
  onSuccess,
  showFootnote = true,
}: {
  defaultTab?: AuthTab;
  onSuccess?: () => void;
  showFootnote?: boolean;
}) {
  const auth = useAuth();
  const prefs = usePreferences();
  const [tab, setTab] = useState<AuthTab>(defaultTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState<'google' | 'email' | 'reset' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showSetup, setShowSetup] = useState(false);
  const uid = useId();

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  if (auth.user) {
    return <AccountSummaryPanel onNavigate={onSuccess} />;
  }

  const finishSuccess = () => {
    setError(null);
    window.location.hash = '#/';
    onSuccess?.();
  };

  const onGoogle = async () => {
    setBusy('google');
    setError(null);
    setNotice(null);
    const outcome = await signInWithGoogle();
    setBusy(null);
    if (outcome.ok) {
      finishSuccess();
      return;
    }
    if (outcome.needsFirebaseSetup) {
      setShowSetup(true);
      setNotice(outcome.error);
    } else {
      setError(outcome.error);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('email');
    setError(null);
    setNotice(null);
    try {
      if (tab === 'signup') {
        await registerWithEmail(name, email, password);
      } else {
        await loginWithEmail(email, password);
      }
      setBusy(null);
      finishSuccess();
    } catch (err) {
      setBusy(null);
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại.');
    }
  };

  const onReset = async () => {
    setBusy('reset');
    setError(null);
    setNotice(null);
    try {
      const msg = await requestPasswordReset(email);
      setNotice(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không gửi được yêu cầu khôi phục.');
    }
    setBusy(null);
  };

  return (
    <div className="auth-panel" data-no-translate>
      <button
        type="button"
        className="auth-google-btn"
        onClick={onGoogle}
        disabled={busy !== null}
      >
        <GoogleGIcon size={20} />
        {busy === 'google' ? 'Đang mở cửa sổ Google…' : 'Đăng nhập nhanh bằng Google'}
      </button>

      {!auth.firebaseConfigured && !showSetup && (
        <button
          type="button"
          className="text-btn"
          style={{ justifySelf: 'center', border: 0, background: 'transparent' }}
          onClick={() => setShowSetup(true)}
        >
          <Plug aria-hidden /> Kết nối Firebase Google OAuth
        </button>
      )}

      {showSetup && !auth.envLocked && (
        <>
          {notice && <p className="auth-alert auth-alert--info">{notice}</p>}
          <FirebaseSetupPanel onDone={() => setNotice(null)} />
          <p className="muted" style={{ margin: 0, fontSize: '0.8125rem', textAlign: 'center' }}>
            Không muốn cấu hình? <strong style={{ color: 'var(--ink)' }}>Tạo tài khoản mới bằng Email</strong> ngay bên
            dưới hoạt động tức thì.
          </p>
        </>
      )}

      <div className="auth-divider" role="separator">
        <span>hoặc dùng Email</span>
      </div>

      <SpringTabs
        options={AUTH_TABS}
        value={tab}
        onChange={(next) => {
          setTab(next);
          setError(null);
          setNotice(null);
        }}
        ariaLabel="Chọn tạo tài khoản hoặc đăng nhập"
        size="sm"
        className="auth-tabs"
      />

      <form className="auth-form" onSubmit={onSubmit} noValidate>
        {tab === 'signup' && (
          <div>
            <label className="field-label" htmlFor={`${uid}-auth-name`}>
              Họ và tên
            </label>
            <input
              id={`${uid}-auth-name`}
              className="input"
              autoComplete="name"
              value={name}
              placeholder="VD: Nguyễn Minh Anh"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}
        <div>
          <label className="field-label" htmlFor={`${uid}-auth-email`}>
            Email
          </label>
          <input
            id={`${uid}-auth-email`}
            className="input"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            placeholder="ban@email.com"
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="field-label" htmlFor={`${uid}-auth-password`}>
            Mật khẩu (tối thiểu 6 ký tự)
          </label>
          <div className="auth-password">
            <input
              id={`${uid}-auth-password`}
              className="input"
              type={showPassword ? 'text' : 'password'}
              autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              placeholder="••••••"
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="icon-btn icon-btn--sm auth-password__toggle"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="auth-alert auth-alert--error">
            {error}
          </p>
        )}
        {notice && !showSetup && (
          <p role="status" className="auth-alert auth-alert--ok">
            {notice}
          </p>
        )}

        <button type="submit" className="btn btn--primary btn--block" disabled={busy !== null}>
          {busy === 'email'
            ? 'Đang xử lý…'
            : tab === 'signup'
              ? 'Tạo tài khoản và bắt đầu học'
              : 'Đăng nhập vào bàn học'}
        </button>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span className="tag tag--both">
            Mục tiêu: {formatActiveLanguagesLabel(prefs.activeLanguages, prefs.studyMode)}
          </span>
          {tab === 'login' && (
            <button
              type="button"
              className="text-btn"
              style={{ border: 0, background: 'transparent' }}
              disabled={busy !== null}
              onClick={onReset}
            >
              {busy === 'reset' ? 'Đang gửi…' : 'Quên mật khẩu?'}
            </button>
          )}
        </div>
      </form>

      {showFootnote && (
        <p className="auth-footnote">
          Bài và thẻ bạn đã học thử trước khi đăng ký sẽ được <strong>gộp tự động 100%</strong> vào tài khoản mới.
        </p>
      )}
    </div>
  );
}

/* ---------- Modal ---------- */

export function AuthDialog() {
  const { open, tab } = useDialogState();
  const auth = useAuth();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAuthDialog();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="lang-modal-backdrop"
          data-no-translate
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.16 }}
          onClick={closeAuthDialog}
        >
          <motion.div
            className="lang-modal auth-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 6 }}
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', bounce: 0.1, duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="lang-modal__head">
              <div style={{ minWidth: 0 }}>
                <h2 id="auth-modal-title" className="section-title" style={{ fontSize: '1.0625rem' }}>
                  {auth.user ? 'Tài khoản của bạn' : 'Lưu tiến độ học vĩnh viễn'}
                </h2>
                <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.8125rem' }}>
                  {auth.user
                    ? 'Tiến độ, thẻ ôn và mốc tuần được gắn với tài khoản này.'
                    : 'Đăng nhập Google hoặc tạo tài khoản Email trong 20 giây.'}
                </p>
              </div>
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label="Đóng hộp thoại tài khoản"
                onClick={closeAuthDialog}
              >
                <X aria-hidden />
              </button>
            </header>
            <div className="lang-modal__body">
              <EmbeddedAuthPanel defaultTab={tab} onSuccess={closeAuthDialog} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

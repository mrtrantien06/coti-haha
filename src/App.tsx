import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Languages,
  Laptop,
  Layers,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import {
  SelectionTranslator,
  TARGET_MODE_OPTIONS,
  type SelectionTriggerMode,
} from './components/SelectionTranslator';
import {
  checkD1Status,
  mergeLearningStates,
  pullStateFromD1,
  pushStateToD1,
  type D1StatusInfo,
} from './lib/d1Sync';
import type { QuickTargetMode } from './lib/translator';

const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);

function GoogleGIcon({ className = 'w-4 h-4' }: { className?: string }) {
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

function readLocalProfileFallback(): AuthUser | null {
  try {
    const raw = localStorage.getItem('coti.local.user.v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (parsed.id && parsed.name && parsed.provider === 'local') {
      return {
        id: parsed.id,
        name: parsed.name,
        email: parsed.email || 'Hồ sơ cục bộ trên máy này',
        provider: 'local',
        signedInAt: parsed.signedInAt || Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function hasSavedFirebaseConfig(): boolean {
  const envOk = Boolean(
    (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined)?.trim() &&
      (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() &&
      (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim()
  );
  if (envOk) return true;
  try {
    return Boolean(localStorage.getItem('coti.firebase.config.v1'));
  } catch {
    return false;
  }
}

const TranslatorView = lazy(() =>
  import('./components/TranslatorView').then((m) => ({ default: m.TranslatorView }))
);
const EnglishRootsView = lazy(() =>
  import('./components/EnglishRootsView').then((m) => ({ default: m.EnglishRootsView }))
);
const JapaneseZeroView = lazy(() =>
  import('./components/JapaneseZeroView').then((m) => ({ default: m.JapaneseZeroView }))
);
const BilingualBridgeView = lazy(() =>
  import('./components/BilingualBridgeView').then((m) => ({ default: m.BilingualBridgeView }))
);
const FlashcardsView = lazy(() =>
  import('./components/FlashcardsView').then((m) => ({ default: m.FlashcardsView }))
);
const DesktopAppView = lazy(() =>
  import('./components/DesktopAppView').then((m) => ({ default: m.DesktopAppView }))
);
import {
  createSrsCard,
  getDueCards,
  loadCards,
  loadOrMergeAccountData,
  loadProgress,
  reviewCard,
  saveCards,
  saveProgress,
} from './lib/srs';
import type {
  AuthUser,
  LangCode,
  LearnerProgress,
  NavSection,
  NewFlashcardInput,
  SrsCard,
} from './types/learning';

const THEME_KEY = 'kotobridge.theme.v1';
const QUICK_TRANSLATE_KEY = 'kotobridge.quicktranslate.v1';

interface QuickTranslatePrefs {
  enabled: boolean;
  sourceLang: LangCode | 'auto';
  targetMode: QuickTargetMode;
  triggerMode: SelectionTriggerMode;
}

function loadQuickTranslatePrefs(): QuickTranslatePrefs {
  const fallback: QuickTranslatePrefs = {
    enabled: true,
    sourceLang: 'auto',
    targetMode: 'vi',
    triggerMode: 'instant',
  };
  try {
    const raw = localStorage.getItem(QUICK_TRANSLATE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<QuickTranslatePrefs>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      sourceLang:
        parsed.sourceLang === 'auto' ||
        parsed.sourceLang === 'en' ||
        parsed.sourceLang === 'ja' ||
        parsed.sourceLang === 'vi'
          ? parsed.sourceLang
          : 'auto',
      targetMode:
        parsed.targetMode === 'vi' ||
        parsed.targetMode === 'en' ||
        parsed.targetMode === 'ja' ||
        parsed.targetMode === 'vi+alt' ||
        parsed.targetMode === 'en+ja'
          ? parsed.targetMode
          : 'vi',
      triggerMode:
        parsed.triggerMode === 'instant' || parsed.triggerMode === 'button'
          ? parsed.triggerMode
          : 'instant',
    };
  } catch {
    return fallback;
  }
}

interface NavItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  hint: string;
  shortcut: string;
  icon: typeof Compass;
  accent?: 'indigo' | 'jade';
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Lộ trình hôm nay',
    shortLabel: 'Lộ trình',
    hint: 'Tổng quan & mục tiêu 15 phút',
    shortcut: '1',
    icon: Compass,
  },
  {
    id: 'translator',
    label: 'Dịch sát nghĩa',
    shortLabel: 'Dịch',
    hint: 'Anh · Nhật · Việt chuẩn ngữ cảnh',
    shortcut: '2',
    icon: Languages,
  },
  {
    id: 'english',
    label: 'Gốc Tiếng Anh',
    shortLabel: 'Anh',
    hint: '44 IPA, ngữ pháp & 20 bẫy đọc',
    shortcut: '3',
    icon: BookOpen,
    accent: 'indigo',
  },
  {
    id: 'japanese',
    label: 'Tiếng Nhật số 0',
    shortLabel: 'Nhật',
    hint: 'Kana, tập viết, SOV & Kanji',
    shortcut: '4',
    icon: Sparkles,
    accent: 'jade',
  },
  {
    id: 'bridge',
    label: 'Cầu Song ngữ',
    shortLabel: 'Cầu nối',
    hint: 'Nghe · Nói · Đọc · Viết SVO↔SOV',
    shortcut: '5',
    icon: ArrowLeftRight,
  },
  {
    id: 'flashcards',
    label: 'Ôn tập SRS',
    shortLabel: 'SRS',
    hint: 'Nhắc lại ngắt quãng SM-2',
    shortcut: '6',
    icon: Layers,
  },
];

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // ignore storage read error
  }
  return 'light';
}

export default function App() {
  const [section, setSection] = useState<NavSection>('dashboard');
  const [translatorQuery, setTranslatorQuery] = useState<string>('');
  const [translatorNonce, setTranslatorNonce] = useState<number>(0);

  const [authUser, setAuthUser] = useState<AuthUser | null>(() => readLocalProfileFallback());
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [fbConfigNonce, setFbConfigNonce] = useState<number>(0);

  const [d1Status, setD1Status] = useState<D1StatusInfo>({
    d1Bound: false,
    projectIdPinned: false,
    reachable: false,
  });
  const [syncState, setSyncState] = useState<
    'idle' | 'syncing' | 'synced' | 'local-only' | 'error'
  >('idle');
  const [lastSyncAt, setLastSyncAt] = useState<number | undefined>(undefined);
  const [syncError, setSyncError] = useState<string>('');
  const hydratedUidRef = useRef<string | null>(null);
  const syncDebounceRef = useRef<number | null>(null);

  const [cards, setCards] = useState<SrsCard[]>(() =>
    loadCards(readLocalProfileFallback()?.id)
  );
  const [progress, setProgress] = useState<LearnerProgress>(() =>
    loadProgress(readLocalProfileFallback()?.id)
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadInitialTheme());
  const [quickPrefs, setQuickPrefs] = useState<QuickTranslatePrefs>(() =>
    loadQuickTranslatePrefs()
  );

  useEffect(() => {
    try {
      localStorage.setItem(QUICK_TRANSLATE_KEY, JSON.stringify(quickPrefs));
    } catch {
      // ignore storage errors
    }
  }, [quickPrefs]);

  const [toast, setToast] = useState<{ message: string; visible: boolean }>({
    message: '',
    visible: false,
  });
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast({ message, visible: true });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    saveCards(cards, authUser?.id);
  }, [cards, authUser?.id]);

  useEffect(() => {
    saveProgress(progress, authUser?.id);
  }, [progress, authUser?.id]);

  // Check Cloudflare D1 availability once on mount
  useEffect(() => {
    void checkD1Status().then((status) => {
      setD1Status(status);
      if (!status.d1Bound) setSyncState('local-only');
    });
  }, []);

  // Hydrate & merge state from Cloudflare D1 after Firebase sign-in
  const hydrateFromD1 = useCallback(
    async (signedUser: AuthUser, localCards: SrsCard[], localProgress: LearnerProgress) => {
      if (signedUser.provider === 'local') return;
      setSyncState('syncing');
      setSyncError('');
      try {
        const { getCurrentFirebaseIdToken } = await import('./lib/firebaseAuth');
        const idToken = await getCurrentFirebaseIdToken();
        if (!idToken) {
          setSyncState('idle');
          return;
        }
        const pulled = await pullStateFromD1(idToken);
        if (!pulled.d1Bound) {
          setD1Status((prev) => ({ ...prev, d1Bound: false }));
          setSyncState('local-only');
          hydratedUidRef.current = signedUser.id;
          return;
        }
        setD1Status((prev) => ({ ...prev, d1Bound: true, reachable: true }));

        if (pulled.exists && pulled.cards && pulled.progress) {
          const merged = mergeLearningStates(
            { cards: localCards, progress: localProgress },
            { cards: pulled.cards, progress: pulled.progress }
          );
          setCards(merged.cards);
          setProgress(merged.progress);
          saveCards(merged.cards, signedUser.id);
          saveProgress(merged.progress, signedUser.id);

          const pushed = await pushStateToD1(idToken, merged.cards, merged.progress);
          setLastSyncAt(pushed.updatedAt ?? pulled.updatedAt ?? Date.now());
        } else {
          const pushed = await pushStateToD1(idToken, localCards, localProgress);
          setLastSyncAt(pushed.updatedAt ?? Date.now());
        }

        hydratedUidRef.current = signedUser.id;
        setSyncState('synced');
      } catch (err) {
        hydratedUidRef.current = signedUser.id;
        setSyncState('error');
        setSyncError(err instanceof Error ? err.message : 'Đồng bộ Cloudflare D1 thất bại.');
      }
    },
    []
  );

  // Subscribe to Firebase Auth session (lazy-loaded only when Firebase config exists)
  useEffect(() => {
    if (!hasSavedFirebaseConfig()) return;
    let active = true;
    let unsub: (() => void) | null = null;

    void import('./lib/firebaseAuth').then(({ subscribeFirebaseAuth }) => {
      if (!active) return;
      unsub = subscribeFirebaseAuth((fbUser) => {
        if (!active) return;
        if (fbUser) {
          const loaded = loadOrMergeAccountData(fbUser.id);
          setAuthUser(fbUser);
          setCards(loaded.cards);
          setProgress(loaded.progress);
          void hydrateFromD1(fbUser, loaded.cards, loaded.progress);
        } else {
          hydratedUidRef.current = null;
          const localFallback = readLocalProfileFallback();
          setAuthUser(localFallback);
          setCards(loadCards(localFallback?.id));
          setProgress(loadProgress(localFallback?.id));
          setSyncState('idle');
        }
      });
    });

    return () => {
      active = false;
      unsub?.();
    };
  }, [fbConfigNonce, hydrateFromD1]);

  // Debounced auto-sync to Cloudflare D1 whenever cards or progress change
  useEffect(() => {
    if (!authUser || authUser.provider === 'local') return;
    if (!d1Status.d1Bound) return;
    if (hydratedUidRef.current !== authUser.id) return;

    if (syncDebounceRef.current !== null) {
      window.clearTimeout(syncDebounceRef.current);
    }
    syncDebounceRef.current = window.setTimeout(() => {
      void (async () => {
        setSyncState('syncing');
        setSyncError('');
        try {
          const { getCurrentFirebaseIdToken } = await import('./lib/firebaseAuth');
          const token = await getCurrentFirebaseIdToken();
          if (!token) return;
          const res = await pushStateToD1(token, cards, progress);
          if (res.ok) {
            setLastSyncAt(res.updatedAt ?? Date.now());
            setSyncState('synced');
          } else if (!res.d1Bound) {
            setSyncState('local-only');
          }
        } catch (err) {
          setSyncState('error');
          setSyncError(err instanceof Error ? err.message : 'Lỗi tự đồng bộ D1.');
        }
      })();
    }, 1800);

    return () => {
      if (syncDebounceRef.current !== null) {
        window.clearTimeout(syncDebounceRef.current);
      }
    };
  }, [cards, progress, authUser, d1Status.d1Bound]);

  const handleLocalProfileSignIn = useCallback(
    (localUser: AuthUser) => {
      try {
        localStorage.setItem('coti.local.user.v1', JSON.stringify(localUser));
      } catch {
        // ignore storage errors
      }
      const loaded = loadOrMergeAccountData(localUser.id);
      setAuthUser(localUser);
      setCards(loaded.cards);
      setProgress(loaded.progress);
      showToast(`Đã tạo hồ sơ cục bộ ${localUser.name}.`);
    },
    [showToast]
  );

  const handleSignOut = useCallback(() => {
    hydratedUidRef.current = null;
    try {
      localStorage.removeItem('coti.local.user.v1');
    } catch {
      // ignore storage errors
    }
    if (authUser && authUser.provider !== 'local') {
      void import('./lib/firebaseAuth').then(({ signOutFirebase }) => signOutFirebase());
    }
    setAuthUser(null);
    setCards(loadCards(null));
    setProgress(loadProgress(null));
    setLastSyncAt(undefined);
    setSyncState('idle');
    showToast('Đã đăng xuất. Dữ liệu tài khoản của bạn vẫn được giữ an toàn.');
  }, [authUser, showToast]);

  const handleManualSyncNow = useCallback(() => {
    if (!authUser || authUser.provider === 'local') return;
    void hydrateFromD1(authUser, cards, progress).then(() => {
      showToast('Đã đồng bộ thẻ SRS & tiến độ với Cloudflare D1.');
    });
  }, [authUser, cards, progress, hydrateFromD1, showToast]);

  // Passive daily study minute counter while tab is visible
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setProgress((prev) => ({
          ...prev,
          dailyMinutes: Math.min(240, prev.dailyMinutes + 1),
        }));
      }
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Zero-delay keyboard navigation: Alt+1..6
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === '7') {
        e.preventDefault();
        setSection('desktop');
        window.scrollTo({ top: 0 });
        return;
      }
      const match = NAV_ITEMS.find((item) => item.shortcut === e.key);
      if (match) {
        e.preventDefault();
        setSection(match.id);
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const dueCount = useMemo(() => getDueCards(cards).length, [cards]);

  const savedFronts = useMemo(() => {
    const set = new Set<string>();
    for (const c of cards) {
      const trimmed = c.front.trim();
      set.add(trimmed);
      set.add(trimmed.toLowerCase());
    }
    return set;
  }, [cards]);

  const handleNavigate = useCallback((next: NavSection) => {
    setSection(next);
    window.scrollTo({ top: 0 });
  }, []);

  const handleOpenTranslator = useCallback((query: string) => {
    const trimmed = query.trim();
    setTranslatorQuery(trimmed);
    setTranslatorNonce((n) => n + 1);
    setSection('translator');
    window.scrollTo({ top: 0 });
  }, []);

  const handleSaveFlashcard = useCallback(
    (input: NewFlashcardInput) => {
      const normalized = input.front.trim().toLowerCase();
      setCards((prev) => {
        const exists = prev.some((c) => c.front.trim().toLowerCase() === normalized);
        if (exists) {
          showToast('Thẻ này đã có trong bộ ôn SRS của bạn.');
          return prev;
        }
        const created = createSrsCard({ ...input, front: input.front.trim() });
        showToast('Đã lưu vào bộ thẻ ôn SRS.');
        return [created, ...prev];
      });
    },
    [showToast]
  );

  const handleReviewCard = useCallback((cardId: string, quality: 0 | 2 | 3 | 5) => {
    setCards((prev) => prev.map((c) => (c.id === cardId ? reviewCard(c, quality) : c)));
    setProgress((prev) => ({
      ...prev,
      totalReviews: prev.totalReviews + 1,
    }));
  }, []);

  const handleDeleteCard = useCallback(
    (cardId: string) => {
      setCards((prev) => prev.filter((c) => c.id !== cardId));
      showToast('Đã xóa thẻ khỏi bộ ôn.');
    },
    [showToast]
  );

  const handleImportCards = useCallback(
    (imported: SrsCard[]) => {
      setCards(imported);
      showToast(`Đã khôi phục ${imported.length} thẻ SRS.`);
    },
    [showToast]
  );

  const handleToggleEnLesson = useCallback(
    (lessonId: string) => {
      setProgress((prev) => {
        const has = prev.completedEnLessons.includes(lessonId);
        const next = has
          ? prev.completedEnLessons.filter((id) => id !== lessonId)
          : [...prev.completedEnLessons, lessonId];
        if (!has) showToast('Đã đánh dấu hoàn thành bài gốc Tiếng Anh.');
        return { ...prev, completedEnLessons: next };
      });
    },
    [showToast]
  );

  const handleToggleTrap = useCallback(
    (trapId: string) => {
      setProgress((prev) => {
        const has = prev.completedTraps.includes(trapId);
        const next = has
          ? prev.completedTraps.filter((id) => id !== trapId)
          : [...prev.completedTraps, trapId];
        if (!has) showToast('Đã ghi nhận bạn đã nắm rõ bẫy đọc hiểu này.');
        return { ...prev, completedTraps: next };
      });
    },
    [showToast]
  );

  const handleToggleMasteredKana = useCallback((kanaChar: string) => {
    setProgress((prev) => {
      const has = prev.masteredKana.includes(kanaChar);
      const next = has
        ? prev.masteredKana.filter((ch) => ch !== kanaChar)
        : [...prev.masteredKana, kanaChar];
      return { ...prev, masteredKana: next };
    });
  }, []);

  const handleToggleJpLesson = useCallback(
    (lessonId: string) => {
      setProgress((prev) => {
        const has = prev.completedJpLessons.includes(lessonId);
        const next = has
          ? prev.completedJpLessons.filter((id) => id !== lessonId)
          : [...prev.completedJpLessons, lessonId];
        if (!has) showToast('Đã đánh dấu hoàn thành bài Tiếng Nhật.');
        return { ...prev, completedJpLessons: next };
      });
    },
    [showToast]
  );

  const activeNavLabel =
    section === 'desktop'
      ? 'Tải App Windows'
      : (NAV_ITEMS.find((item) => item.id === section)?.label ?? NAV_ITEMS[0].label);

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row bg-[var(--paper-canvas)] text-[var(--ink-primary)]">
      {/* Desktop Left Navigation Rail — same canvas surface, subtle hairline separation */}
      <aside
        aria-label="Điều hướng chính"
        className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh border-r border-[var(--rule-subtle)] px-4 py-5 justify-between select-none"
      >
        <div className="space-y-6">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="kb-press w-full flex items-center gap-3 px-2 py-1.5 rounded-[var(--radius-control)] text-left cursor-pointer hover:bg-[var(--paper-hover)]"
          >
            <svg
              viewBox="0 0 32 32"
              className="w-8 h-8 shrink-0"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="8" fill="#1E3A8A" />
              <path
                d="M7.5 21.5C11 14 21 14 24.5 21.5"
                stroke="#FFFFFF"
                strokeWidth="2.3"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="11" cy="11.5" r="2.2" fill="#93C5FD" />
              <circle cx="21" cy="11.5" r="2.2" fill="#5EEAD4" />
            </svg>
            <div className="min-w-0">
              <div className="text-[15px] font-semibold leading-tight tracking-tight text-[var(--ink-primary)]">
                Coti Haha
              </div>
              <div className="text-[11px] text-[var(--ink-tertiary)] truncate mt-0.5">
                Anh · Nhật · Việt từ gốc
              </div>
            </div>
          </button>

          {/* Primary Nav */}
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              const activeIconColor =
                item.accent === 'jade'
                  ? 'text-[var(--jp-jade)]'
                  : 'text-[var(--indigo-seal)]';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`kb-press w-full flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-left cursor-pointer ${
                    isActive
                      ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? activeIconColor : 'text-[var(--ink-tertiary)]'
                    }`}
                    strokeWidth={1.85}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-medium leading-snug truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] truncate">
                      {item.hint}
                    </div>
                  </div>
                  {item.id === 'flashcards' && dueCount > 0 ? (
                    <span className="tabular-nums text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border border-[var(--indigo-border)]">
                      {dueCount}
                    </span>
                  ) : (
                    <span className="hidden xl:inline-block text-[11px] font-ipa text-[var(--ink-muted)]">
                      Alt+{item.shortcut}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-2 mt-2 border-t border-[var(--rule-subtle)]">
              <button
                type="button"
                onClick={() => handleNavigate('desktop')}
                aria-current={section === 'desktop' ? 'page' : undefined}
                className={`kb-press w-full flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-left cursor-pointer ${
                  section === 'desktop'
                    ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Laptop
                  className={`w-[18px] h-[18px] shrink-0 ${
                    section === 'desktop'
                      ? 'text-[var(--indigo-seal)]'
                      : 'text-[var(--ink-tertiary)]'
                  }`}
                  strokeWidth={1.85}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-medium leading-snug truncate">
                    App Windows (OCR)
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] truncate">
                    LingoLens · Dịch màn hình
                  </div>
                </div>
                <span className="hidden xl:inline-block text-[11px] font-ipa text-[var(--ink-muted)]">
                  Alt+7
                </span>
              </button>
            </div>
          </nav>
        </div>

        {/* Footer Status, Selection Translator Control, Google Account & Theme Switch */}
        <div className="space-y-2.5 pt-3 border-t border-[var(--rule-subtle)]">
          {/* Google Account Button / Profile Chip */}
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="kb-press w-full px-2.5 py-2 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] hover:bg-[var(--paper-hover)] flex items-center gap-2.5 text-left cursor-pointer"
          >
            {authUser ? (
              <>
                {authUser.picture ? (
                  <img
                    src={authUser.picture}
                    alt={authUser.name}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-[var(--rule-subtle)] shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border border-[var(--indigo-border)] text-[11px] font-bold flex items-center justify-center shrink-0">
                    {authUser.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[var(--ink-primary)] truncate leading-tight">
                    {authUser.name}
                  </div>
                  <div className="text-[11px] text-[var(--ink-tertiary)] truncate">
                    {authUser.provider === 'local'
                      ? 'Hồ sơ cục bộ'
                      : syncState === 'syncing'
                        ? 'Đang đồng bộ D1...'
                        : d1Status.d1Bound
                          ? 'Đã đồng bộ Cloudflare D1'
                          : authUser.email}
                  </div>
                </div>
              </>
            ) : (
              <>
                <GoogleGIcon className="w-4 h-4 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[var(--ink-primary)] leading-tight">
                    Đăng nhập Google / Email
                  </div>
                  <div className="text-[11px] text-[var(--ink-tertiary)] truncate">
                    Đồng bộ tự động Cloudflare D1
                  </div>
                </div>
              </>
            )}
          </button>

          {/* Highlight-to-Translate Quick Config */}
          <div className="space-y-1.5 pb-2 border-b border-[var(--rule-subtle)]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                <Languages className="w-3.5 h-3.5 text-[var(--indigo-seal)]" strokeWidth={1.9} />
                <span>Dịch bôi đen</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={quickPrefs.enabled}
                onClick={() =>
                  setQuickPrefs((p) => {
                    const next = !p.enabled;
                    showToast(
                      next
                        ? 'Đã bật dịch nhanh khi bôi đen văn bản.'
                        : 'Đã tắt dịch bôi đen.'
                    );
                    return { ...p, enabled: next };
                  })
                }
                className={`kb-press h-7 px-2.5 rounded-[var(--radius-pill)] text-[11px] font-semibold border cursor-pointer ${
                  quickPrefs.enabled
                    ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                    : 'bg-[var(--paper-inset)] text-[var(--ink-tertiary)] border-[var(--rule-strong)]'
                }`}
              >
                {quickPrefs.enabled ? 'Đang bật' : 'Đã tắt'}
              </button>
            </div>
            {quickPrefs.enabled && (
              <select
                aria-label="Ngôn ngữ đích khi bôi đen dịch nhanh"
                value={quickPrefs.targetMode}
                onChange={(e) =>
                  setQuickPrefs((p) => ({
                    ...p,
                    targetMode: e.target.value as QuickTargetMode,
                  }))
                }
                className="w-full h-8 px-2.5 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
              >
                {TARGET_MODE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.shortLabel}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="px-2.5 py-2 rounded-[var(--radius-control)] bg-[var(--paper-inset)] flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] font-medium">
              <Flame className="w-3.5 h-3.5 text-[var(--vi-anchor)]" strokeWidth={1.9} />
              Chuỗi học
            </span>
            <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
              {progress.streakDays} ngày · {progress.masteredKana.length}/92 Kana
            </span>
          </div>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            className="kb-press w-full h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] hover:bg-[var(--paper-hover)] flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              {theme === 'light' ? (
                <Moon className="w-3.5 h-3.5 text-[var(--ink-tertiary)]" strokeWidth={1.85} />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[var(--vi-anchor)]" strokeWidth={1.85} />
              )}
              <span>{theme === 'light' ? 'Chế độ tối ban đêm' : 'Chế độ giấy sáng'}</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Header (< 1024px) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--paper-canvas)]/95 backdrop-blur-sm border-b border-[var(--rule-subtle)] px-4 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="kb-press flex items-center gap-2.5 cursor-pointer"
        >
          <svg viewBox="0 0 32 32" className="w-7 h-7 shrink-0" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#1E3A8A" />
            <path
              d="M7.5 21.5C11 14 21 14 24.5 21.5"
              stroke="#FFFFFF"
              strokeWidth="2.3"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="11" cy="11.5" r="2.2" fill="#93C5FD" />
            <circle cx="21" cy="11.5" r="2.2" fill="#5EEAD4" />
          </svg>
          <div className="text-left">
            <div className="text-sm font-semibold leading-none text-[var(--ink-primary)]">
              Coti Haha
            </div>
            <div className="text-[11px] text-[var(--ink-tertiary)] mt-0.5">
              {activeNavLabel}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setQuickPrefs((p) => {
                const next = !p.enabled;
                showToast(
                  next
                    ? 'Đã bật dịch nhanh khi bôi đen văn bản.'
                    : 'Đã tắt dịch bôi đen.'
                );
                return { ...p, enabled: next };
              })
            }
            aria-label="Bật hoặc tắt dịch bôi đen"
            className={`kb-press h-9 px-2.5 rounded-[var(--radius-control)] border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
              quickPrefs.enabled
                ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                : 'bg-[var(--paper-surface)] text-[var(--ink-tertiary)] border-[var(--rule-strong)]'
            }`}
          >
            <Languages className="w-3.5 h-3.5" strokeWidth={1.85} />
            <span>{quickPrefs.enabled ? 'Dịch: Bật' : 'Dịch: Tắt'}</span>
          </button>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--paper-inset)] text-[11px] font-medium text-[var(--ink-secondary)] tabular-nums">
            <Flame className="w-3 h-3 text-[var(--vi-anchor)]" strokeWidth={1.9} />
            {progress.streakDays}d
          </span>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            aria-label={authUser ? `Tài khoản ${authUser.name}` : 'Đăng nhập tài khoản Google'}
            className="kb-press h-9 px-2.5 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] hover:bg-[var(--paper-hover)] inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-primary)] cursor-pointer"
          >
            {authUser?.picture ? (
              <img
                src={authUser.picture}
                alt={authUser.name}
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover"
              />
            ) : (
              <GoogleGIcon className="w-3.5 h-3.5" />
            )}
            <span className="max-w-[72px] truncate">
              {authUser ? authUser.name : 'Google'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label={theme === 'light' ? 'Bật chế độ tối' : 'Bật chế độ sáng'}
            className="kb-press w-9 h-9 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] flex items-center justify-center text-[var(--ink-secondary)] cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" strokeWidth={1.85} />
            ) : (
              <Sun className="w-4 h-4 text-[var(--vi-anchor)]" strokeWidth={1.85} />
            )}
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 lg:py-8 pb-24 lg:pb-12">
        <div className="max-w-[1140px] mx-auto">
          <Suspense
            fallback={
              <div className="kb-card p-8 text-sm text-[var(--ink-tertiary)]">
                Đang mở không gian học...
              </div>
            }
          >
            {section === 'dashboard' && (
              <DashboardView
                progress={progress}
                cards={cards}
                onNavigate={handleNavigate}
                onQuickTranslate={handleOpenTranslator}
                onSaveFlashcard={handleSaveFlashcard}
                savedFronts={savedFronts}
              />
            )}

            {section === 'translator' && (
              <TranslatorView
                key={`tr-${translatorNonce}`}
                initialQuery={translatorQuery}
                onSaveFlashcard={handleSaveFlashcard}
                savedFronts={savedFronts}
              />
            )}

            {section === 'english' && (
              <EnglishRootsView
                completedLessons={progress.completedEnLessons}
                completedTraps={progress.completedTraps}
                onToggleLessonComplete={handleToggleEnLesson}
                onToggleTrapComplete={handleToggleTrap}
                onSaveFlashcard={handleSaveFlashcard}
                savedFronts={savedFronts}
                onTryInTranslator={handleOpenTranslator}
              />
            )}

            {section === 'japanese' && (
              <JapaneseZeroView
                masteredKana={progress.masteredKana}
                completedLessons={progress.completedJpLessons}
                onToggleMasteredKana={handleToggleMasteredKana}
                onToggleLessonComplete={handleToggleJpLesson}
                onSaveFlashcard={handleSaveFlashcard}
                savedFronts={savedFronts}
                onTryInTranslator={handleOpenTranslator}
              />
            )}

            {section === 'bridge' && (
              <BilingualBridgeView
                onSaveFlashcard={handleSaveFlashcard}
                savedFronts={savedFronts}
                onTryInTranslator={handleOpenTranslator}
              />
            )}

            {section === 'flashcards' && (
              <FlashcardsView
                cards={cards}
                onReviewCard={handleReviewCard}
                onAddCard={handleSaveFlashcard}
                onDeleteCard={handleDeleteCard}
                onImportCards={handleImportCards}
              />
            )}

            {section === 'desktop' && <DesktopAppView />}
          </Suspense>
        </div>
      </main>

      {/* Mobile Sticky Bottom Bar (< 1024px) */}
      <nav
        aria-label="Điều hướng nhanh"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--paper-surface)]/95 backdrop-blur-sm border-t border-[var(--rule-subtle)] px-1.5 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-6 gap-0.5 max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`kb-press relative flex flex-col items-center justify-center py-1.5 px-1 rounded-[8px] cursor-pointer ${
                  isActive
                    ? item.accent === 'jade'
                      ? 'text-[var(--jp-jade)] bg-[var(--jp-soft)]'
                      : 'text-[var(--indigo-seal)] bg-[var(--indigo-soft)]'
                    : 'text-[var(--ink-tertiary)]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} />
                <span className="text-[11px] font-medium mt-0.5 truncate max-w-full">
                  {item.shortLabel}
                </span>
                {item.id === 'flashcards' && dueCount > 0 && (
                  <span className="tabular-nums absolute top-0.5 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-[11px] leading-none font-semibold flex items-center justify-center">
                    {dueCount > 99 ? '99+' : dueCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Firebase Auth + Cloudflare D1 Sync Modal */}
      {authModalOpen && (
        <Suspense fallback={null}>
          <AuthModal
            open={authModalOpen}
            user={authUser}
            cards={cards}
            progress={progress}
            d1Status={d1Status}
            syncState={syncState}
            lastSyncAt={lastSyncAt}
            syncError={syncError}
            onClose={() => setAuthModalOpen(false)}
            onFirebaseConfigUpdated={() => setFbConfigNonce((n) => n + 1)}
            onLocalProfileSignIn={handleLocalProfileSignIn}
            onSignOut={handleSignOut}
            onManualSyncNow={handleManualSyncNow}
          />
        </Suspense>
      )}

      {/* Global Floating Highlight-to-Translate Popover */}
      <SelectionTranslator
        enabled={quickPrefs.enabled}
        sourceLang={quickPrefs.sourceLang}
        targetMode={quickPrefs.targetMode}
        triggerMode={quickPrefs.triggerMode}
        onChangeSourceLang={(sourceLang) =>
          setQuickPrefs((p) => ({ ...p, sourceLang }))
        }
        onChangeTargetMode={(targetMode) =>
          setQuickPrefs((p) => ({ ...p, targetMode }))
        }
        onChangeTriggerMode={(triggerMode) =>
          setQuickPrefs((p) => ({ ...p, triggerMode }))
        }
        onSaveFlashcard={handleSaveFlashcard}
        savedFronts={savedFronts}
        onOpenFullTranslator={handleOpenTranslator}
      />

      {/* Subtle Interruptible Status Toast (CSS transition on transform & opacity only) */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed right-4 bottom-20 lg:bottom-6 z-50 transition-[transform,opacity] duration-200 ease-[var(--ease-out)] ${
          toast.visible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-3'
        }`}
      >
        {toast.message && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-[10px] bg-[var(--ink-primary)] text-[var(--paper-surface)] shadow-[var(--shadow-popover)] text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[var(--ok-moss)]" strokeWidth={2} />
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}

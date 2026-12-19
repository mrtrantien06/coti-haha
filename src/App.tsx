import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AudioLines,
  BookOpen,
  ChevronRight,
  Compass,
  FileCheck2,
  Flame,
  Globe2,
  Languages,
  Layers,
  Map as MapIcon,
  Monitor,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useRoute, type Route, type ScriptTab } from './app/router';
import { useAuth } from './app/auth';
import { useProgress } from './app/progress';
import {
  isLanguageActive,
  toggleRomaji,
  toggleSidebar,
  toggleTheme,
  updatePreferences,
  usePreferences,
} from './app/preferences';
import { dueCount, useCards } from './app/cards';
import { overall } from './app/plan';
import { findScopedLessonById, useScopedLessons } from './course/customPacks';
import {
  LANGUAGE_BY_ID,
  formatActiveLanguagesLabel,
} from './course/languages';
import type { StudyLanguageId } from './course/types';
import { TodayPage } from './pages/Today';
import { RoadmapPage } from './pages/Roadmap';
import { LessonPage } from './pages/Lesson';
import { ScriptsPage } from './pages/Scripts';
import { TranslatePage } from './pages/Translate';
import { ReviewPage } from './pages/Review';
import { ExamBankPage } from './pages/ExamBank';
import { WelcomeHomePage } from './pages/WelcomeHome';
import {
  AccountAvatar,
  AuthDialog,
  GoogleGIcon,
  openAuthDialog,
} from './ui/AuthDialog';
import { BrandMark } from './ui/BrandMark';
import {
  LanguageSwitcherModal,
  openLanguageSwitcher,
} from './ui/LanguageSwitcherModal';
import {
  QuickLookupModal,
  openQuickLookup,
  toggleQuickLookup,
} from './ui/QuickLookupModal';
import { SelectionTranslate } from './ui/SelectionTranslate';
import {
  StudyNotebookDrawer,
  openStudyNotebook,
} from './ui/StudyNotebookDrawer';

const DesktopAppView = lazy(() =>
  import('./components/DesktopAppView').then((m) => ({ default: m.DesktopAppView }))
);

type NavId = 'today' | 'roadmap' | 'scripts' | 'translate' | 'review' | 'exambank';

function scriptsNavLabel(langs: readonly StudyLanguageId[]): string {
  if (langs.length === 1) {
    switch (langs[0]) {
      case 'en':
        return '44 Âm IPA Tiếng Anh';
      case 'ja':
        return 'Bảng chữ Kana Nhật';
      case 'zh':
        return 'Pinyin & 4 Thanh điệu';
      case 'ko':
        return 'Bảng chữ Hangul';
      case 'de':
        return 'Âm Đức & Umlaut';
      case 'fr':
        return 'Âm mũi & Nối âm Pháp';
    }
  }
  if (langs.length === 2 && langs.includes('en') && langs.includes('ja')) {
    return 'Âm IPA & Chữ Kana';
  }
  return 'Bảng Âm & Chữ viết';
}

function buildScriptsSubnav(
  langs: readonly StudyLanguageId[]
): { tab: ScriptTab; label: string; href: string }[] {
  const items: { tab: ScriptTab; label: string; href: string }[] = [];
  for (const id of langs) {
    if (id === 'en') {
      items.push({ tab: 'en', label: '44 Âm IPA Tiếng Anh', href: '#/am-va-chu/en' });
    } else if (id === 'ja') {
      items.push(
        { tab: 'hiragana', label: '46 Chữ Hiragana số 0', href: '#/am-va-chu/hiragana' },
        { tab: 'katakana', label: '46 Chữ Katakana', href: '#/am-va-chu/katakana' }
      );
    } else if (id === 'zh') {
      items.push({ tab: 'zh', label: 'Pinyin & 4 Thanh điệu', href: '#/am-va-chu/zh' });
    } else if (id === 'ko') {
      items.push({ tab: 'ko', label: 'Hangul & Batchim Hàn', href: '#/am-va-chu/ko' });
    } else if (id === 'de') {
      items.push({ tab: 'de', label: 'Âm Umlaut & Vần Đức', href: '#/am-va-chu/de' });
    } else if (id === 'fr') {
      items.push({ tab: 'fr', label: 'Âm mũi & Liaison Pháp', href: '#/am-va-chu/fr' });
    }
  }
  return items;
}

function activeNav(route: Route): NavId {
  if (route.name === 'lesson' || route.name === 'desktop') return 'roadmap';
  if (route.name === 'welcome') return 'today';
  return route.name;
}

function titleFor(route: Route, scriptsLabel: string) {
  switch (route.name) {
    case 'welcome':
      return 'Giới thiệu & Lộ trình người mới';
    case 'lesson':
      return findScopedLessonById(route.id)?.title ?? 'Bài học';
    case 'roadmap':
      return 'Lộ trình học từ gốc';
    case 'scripts':
      return scriptsLabel;
    case 'translate':
      return 'Dịch chuẩn sát nghĩa';
    case 'review':
      return 'Ôn tập thẻ SM-2';
    case 'exambank':
      return 'Kho đề JPD113';
    case 'desktop':
      return 'Ứng dụng máy tính';
    default:
      return 'Bàn học hôm nay';
  }
}

export default function App() {
  const route = useRoute();
  const auth = useAuth();
  const lessons = useScopedLessons();
  const progress = useProgress();
  const prefs = usePreferences();
  const due = dueCount(useCards());
  const ov = overall(progress, lessons);
  const mainRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const current = activeNav(route);
  const pageTitleText = titleFor(route, scriptsNavLabel(prefs.activeLanguages));

  const jaActive = isLanguageActive(prefs, 'ja');
  const activeModeLabel = formatActiveLanguagesLabel(
    prefs.activeLanguages,
    prefs.studyMode
  );
  const dynamicScriptsLabel = scriptsNavLabel(prefs.activeLanguages);
  const scriptsSubnav = buildScriptsSubnav(prefs.activeLanguages);
  const defaultScriptTab: ScriptTab = scriptsSubnav[0]?.tab ?? 'en';

  const compactLangCodes = prefs.activeLanguages
    .slice(0, 2)
    .map((id) => LANGUAGE_BY_ID[id].badgeCode)
    .join('+');
  void compactLangCodes;

  const learnNav = [
    { id: 'today' as const, href: '#/', label: 'Bàn học hôm nay', short: 'Hôm nay', Icon: Compass },
    { id: 'roadmap' as const, href: '#/lo-trinh', label: 'Lộ trình 5 chặng', short: 'Lộ trình', Icon: MapIcon },
    { id: 'scripts' as const, href: '#/am-va-chu', label: dynamicScriptsLabel, short: 'Âm & Chữ', Icon: AudioLines },
  ] as const;

  const toolNav = [
    { id: 'translate' as const, href: '#/dich', label: 'Dịch sát nghĩa', short: 'Dịch', Icon: Languages },
    { id: 'review' as const, href: '#/on-tap', label: 'Ôn tập thẻ SM-2', short: 'Ôn tập', Icon: Layers },
    { id: 'exambank' as const, href: '#/kho-de', label: 'Kho đề JPD113', short: 'Kho đề', Icon: FileCheck2 },
  ] as const;

  const tabbarNav = [...learnNav, toolNav[0], toolNav[1]] as const;
  type SidebarNavItem = (typeof learnNav)[number] | (typeof toolNav)[number];

  const routeKey =
    route.name === 'lesson'
      ? `lesson:${route.id}`
      : route.name === 'scripts'
        ? `scripts:${route.tab ?? defaultScriptTab}`
        : route.name;

  const showWelcome =
    route.name === 'welcome' ||
    (route.name === 'today' && !auth.user && !auth.guestWorkspace);

  useEffect(() => {
    document.title = `${
      showWelcome ? 'Giới thiệu và Lộ trình người mới' : titleFor(route, dynamicScriptsLabel)
    } - Coti Haha`;
    setMobileMenuOpen(false);
    if (route.name !== 'lesson') window.scrollTo({ top: 0 });
  }, [routeKey, dynamicScriptsLabel, showWelcome]);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        toggleQuickLookup();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        if (window.matchMedia('(max-width: 960px)').matches) {
          setMobileMenuOpen((v) => !v);
        } else {
          toggleSidebar();
        }
        return;
      }
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        return;
      }
      if (jaActive && e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        toggleRomaji();
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [jaActive, mobileMenuOpen]);

  if (showWelcome) {
    return (
      <>
        <WelcomeHomePage />
        <LanguageSwitcherModal />
        <AuthDialog />
        <StudyNotebookDrawer />
        <QuickLookupModal />
        <SelectionTranslate />
      </>
    );
  }

  if (route.name === 'lesson') {
    return (
      <>
        <LessonPage id={route.id} />
        <LanguageSwitcherModal />
        <AuthDialog />
        <StudyNotebookDrawer />
        <QuickLookupModal />
        <SelectionTranslate />
      </>
    );
  }

  const sidebarCollapsed = prefs.sidebarCollapsed;
  const closeDrawer = () => setMobileMenuOpen(false);

  const renderSidebarLink = (item: SidebarNavItem, badge?: React.ReactNode) => {
    const isActive = current === item.id;
    return (
      <a
        key={item.id}
        href={item.href}
        className="rail-link"
        data-active={isActive}
        aria-current={isActive ? 'page' : undefined}
        onClick={closeDrawer}
      >
        {isActive && (
          <motion.span
            layoutId="rail-active-bg"
            className="rail-link__active-bg"
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: 'spring', bounce: 0.1, duration: 0.32 }
            }
          />
        )}
        <span className="rail-link__inner">
          <item.Icon className="rail-link__icon" aria-hidden />
          <span className="rail-link__label">{item.label}</span>
          {badge}
        </span>
      </a>
    );
  };

  return (
    <div
      className="workspace"
      data-sidebar-collapsed={sidebarCollapsed ? 'true' : 'false'}
      data-mobile-menu={mobileMenuOpen ? 'open' : 'closed'}
    >
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Bỏ qua tới nội dung chính
      </a>

      {/* Backdrop for Mobile/Tablet slide-over sidebar drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="rail-backdrop"
            aria-hidden="true"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeDrawer}
          />
        )}
      </AnimatePresence>

      {/* Collapsible Sidebar Rail (Desktop sticky toggleable + Mobile/Tablet slide-over drawer) */}
      <aside
        id="app-sidebar"
        className="rail"
        aria-label="Thanh điều hướng và cài đặt học tập"
        data-open={mobileMenuOpen ? 'true' : 'false'}
      >
        <div className="rail__top">
          <div style={{ display: 'grid', gap: 10 }}>
            <div className="rail__brand-row">
              <a className="brand" href="#/" aria-label="Coti Haha: Bàn học hôm nay" onClick={closeDrawer}>
                <BrandMark />
                <span className="brand__text">
                  <span className="brand__name">Coti Haha</span>
                  <span className="brand__tag">{activeModeLabel}</span>
                </span>
              </a>

              <button
                type="button"
                className="icon-btn icon-btn--sm rail-collapse-btn rail-collapse-btn--desktop"
                onClick={toggleSidebar}
                aria-label="Thu gọn thanh bên"
                aria-expanded={!sidebarCollapsed}
                aria-controls="app-sidebar"
                title="Thu gọn thanh bên (Ctrl+B)"
              >
                <PanelLeftClose aria-hidden width={16} height={16} />
              </button>

              <button
                type="button"
                className="icon-btn icon-btn--sm rail-collapse-btn rail-collapse-btn--mobile"
                onClick={closeDrawer}
                aria-label="Đóng thanh bên"
                title="Đóng menu"
              >
                <X aria-hidden width={16} height={16} />
              </button>
            </div>

            <button
              type="button"
              className="rail-lang-btn"
              onClick={openLanguageSwitcher}
              aria-label={`Chế độ học hiện tại: ${activeModeLabel}. Bấm để đổi chế độ hoặc ngôn ngữ`}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                <Globe2
                  aria-hidden
                  width={17}
                  height={17}
                  style={{ color: 'var(--cobalt)', flexShrink: 0 }}
                />
                <span className="rail-lang-btn__text">
                  <span className="rail-lang-btn__eyebrow">Chế độ học & Ngôn ngữ</span>
                  <span className="rail-lang-btn__value">{activeModeLabel}</span>
                </span>
              </span>
              <ChevronRight
                aria-hidden
                width={15}
                height={15}
                style={{ color: 'var(--ink-3)', flexShrink: 0 }}
              />
            </button>
          </div>

          <div className="rail__group">
            <div className="rail__heading">Lộ trình học từ gốc</div>
            <nav className="rail__nav" aria-label="Lộ trình học">
              {renderSidebarLink(learnNav[0])}
              {renderSidebarLink(
                learnNav[1],
                <span className="rail-count">
                  {ov.done}/{ov.total}
                </span>
              )}
              {renderSidebarLink(learnNav[2])}
            </nav>

            {route.name === 'scripts' && scriptsSubnav.length > 0 && (
              <div className="rail__subnav" aria-label="Bảng âm và chữ chi tiết">
                {scriptsSubnav.map((sub) => (
                  <a
                    key={sub.tab}
                    href={sub.href}
                    data-active={(route.tab ?? defaultScriptTab) === sub.tab}
                  >
                    {sub.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="rail__group">
            <div className="rail__heading">Công cụ thực chiến</div>
            <nav className="rail__nav" aria-label="Công cụ dịch và ôn tập">
              {renderSidebarLink(toolNav[0])}
              {renderSidebarLink(
                toolNav[1],
                <span className={due > 0 ? 'rail-count rail-count--due' : 'rail-count'}>
                  {due}
                </span>
              )}
              {renderSidebarLink(toolNav[2])}
              <button
                type="button"
                className="rail-link rail-tool-btn"
                onClick={() => {
                  closeDrawer();
                  openStudyNotebook();
                }}
              >
                <span className="rail-link__inner">
                  <BookOpen className="rail-link__icon" aria-hidden />
                  <span className="rail-link__label">Vở ghi chép</span>
                </span>
              </button>
              <button
                type="button"
                className="rail-link rail-tool-btn"
                onClick={() => {
                  closeDrawer();
                  openQuickLookup();
                }}
              >
                <span className="rail-link__inner">
                  <Search className="rail-link__icon" aria-hidden />
                  <span className="rail-link__label">Tra nhanh</span>
                  <kbd className="kbd-cap" style={{ marginLeft: 'auto' }}>Ctrl K</kbd>
                </span>
              </button>
            </nav>
          </div>
        </div>

        <div className="rail__bottom">
          {auth.user ? (
            <div className="rail-account">
              <button
                type="button"
                className="rail-account__card"
                onClick={() => openAuthDialog('login')}
                aria-label={`Tài khoản ${auth.user.name}. Bấm để xem tiến độ hoặc đăng xuất`}
              >
                <AccountAvatar name={auth.user.name} picture={auth.user.picture} size={32} />
                <span className="rail-account__text">
                  <span className="rail-account__name">{auth.user.name}</span>
                  <span className="rail-account__meta">
                    {auth.user.provider === 'google' ? 'Google, đã lưu tiến độ' : 'Tài khoản, đã lưu tiến độ'}
                  </span>
                </span>
              </button>
              <a className="rail-account__link" href="#/gioi-thieu">
                Trang giới thiệu
              </a>
            </div>
          ) : (
            <div className="rail-account">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                style={{ width: '100%', justifyContent: 'flex-start' }}
                onClick={() => openAuthDialog('signup')}
              >
                <GoogleGIcon size={16} />
                <span>Lưu tiến độ bằng Google</span>
              </button>
              <a className="rail-account__link" href="#/gioi-thieu">
                Trang giới thiệu
              </a>
            </div>
          )}

          <div className="rail__controls">
            <div className="rail__heading">Hỗ trợ người mới</div>

            {jaActive && (
              <button
                type="button"
                className="switch-row"
                role="switch"
                aria-checked={prefs.showRomaji}
                onClick={toggleRomaji}
                title="Phím tắt Alt + R"
              >
                <span className="switch-row__text">
                  <strong>Phiên âm Romaji</strong>
                  <small>Gợi ý đọc chữ Nhật</small>
                </span>
                <span className="m-switch" data-on={prefs.showRomaji} aria-hidden />
              </button>
            )}

            <button
              type="button"
              className="switch-row"
              role="switch"
              aria-checked={prefs.selectionTranslate}
              onClick={() =>
                updatePreferences({ selectionTranslate: !prefs.selectionTranslate })
              }
            >
              <span className="switch-row__text">
                <strong>Bôi đen để dịch</strong>
                <small>Tra nghĩa ngay trên trang</small>
              </span>
              <span className="m-switch" data-on={prefs.selectionTranslate} aria-hidden />
            </button>
          </div>

          <div className="rail__footer">
            <div className="rail__streak" title="Chuỗi ngày duy trì học tập">
              <Flame aria-hidden />
              <span>
                Chuỗi <strong className="num">{progress.streakDays}</strong> ngày
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <a
                href="#/ung-dung"
                className="icon-btn icon-btn--sm"
                title="Ứng dụng dịch cho máy tính Windows"
                aria-label="Ứng dụng dịch cho máy tính Windows"
              >
                <Monitor aria-hidden />
              </a>
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label={
                  prefs.theme === 'dark'
                    ? 'Chuyển sang giao diện Sáng'
                    : 'Chuyển sang giao diện Đêm'
                }
                title={prefs.theme === 'dark' ? 'Giao diện Sáng' : 'Giao diện Đêm'}
                onClick={toggleTheme}
              >
                {prefs.theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Header (hidden on Desktop >= 961px) */}
      <header className="m-topbar">
        <div className="m-topbar__left">
          <button
            type="button"
            className="icon-btn icon-btn--sm m-topbar__menu-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Đóng thanh điều hướng' : 'Mở thanh điều hướng'}
            aria-expanded={mobileMenuOpen}
            aria-controls="app-sidebar"
          >
            {mobileMenuOpen ? <PanelLeftClose aria-hidden width={17} height={17} /> : <PanelLeftOpen aria-hidden width={17} height={17} />}
          </button>
          <a className="brand" href="#/" aria-label="Coti Haha: Bàn học hôm nay">
            <BrandMark />
            <span className="brand__name">Coti Haha</span>
          </a>
        </div>
        <div className="m-topbar__tools">
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            onClick={openQuickLookup}
            aria-label="Tra nhanh từ điển (Ctrl+K)"
            title="Tra nhanh (Ctrl+K)"
          >
            <Search aria-hidden />
          </button>
          <button
            type="button"
            className="text-btn m-topbar__nb-btn"
            onClick={() => openStudyNotebook()}
            aria-label="Mở Vở ghi chép đối chiếu"
            title="Vở ghi"
          >
            <BookOpen aria-hidden width={15} height={15} />
            <span>Vở ghi</span>
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            aria-label={
              prefs.theme === 'dark'
                ? 'Chuyển sang giao diện Sáng'
                : 'Chuyển sang giao diện Đêm'
            }
            onClick={toggleTheme}
          >
            {prefs.theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
          </button>
          <button
            type="button"
            className="m-topbar__account"
            onClick={() => openAuthDialog(auth.user ? 'login' : 'signup')}
            aria-label={
              auth.user
                ? `Tài khoản ${auth.user.name}`
                : 'Đăng nhập Google hoặc tạo tài khoản'
            }
          >
            {auth.user ? (
              <AccountAvatar name={auth.user.name} picture={auth.user.picture} size={28} />
            ) : (
              <GoogleGIcon size={16} />
            )}
          </button>
        </div>
      </header>

      {/* Main Workspace Stage */}
      <div className="stage-shell">
        {sidebarCollapsed && (
          <header className="desk-collapsed-bar" aria-label="Thanh công cụ nhanh khi đóng thanh bên">
            <div className="desk-collapsed-bar__left">
              <button
                type="button"
                className="desk-sidebar-reopen"
                onClick={toggleSidebar}
                aria-label="Mở thanh bên"
                aria-expanded="false"
                aria-controls="app-sidebar"
                title="Mở thanh bên (Ctrl+B)"
              >
                <PanelLeftOpen aria-hidden width={16} height={16} />
                <span>Mở menu</span>
              </button>
              <a className="desk-collapsed-bar__brand" href="#/" aria-label="Coti Haha: Bàn học hôm nay">
                <BrandMark />
                <span>Coti Haha</span>
              </a>
              <span className="desk-collapsed-bar__sep" aria-hidden="true">/</span>
              <span className="desk-collapsed-bar__title">{pageTitleText}</span>
            </div>

            <div className="desk-collapsed-bar__right">
              <button
                type="button"
                className="desk-bar-btn"
                onClick={openQuickLookup}
                title="Tra nhanh từ điển (Ctrl+K)"
              >
                <Search aria-hidden width={15} height={15} />
                <span>Tra nhanh</span>
                <kbd className="kbd-cap">Ctrl K</kbd>
              </button>
              <button
                type="button"
                className="desk-bar-btn"
                onClick={() => openStudyNotebook()}
              >
                <BookOpen aria-hidden width={15} height={15} />
                <span>Vở ghi</span>
              </button>
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label={prefs.theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Đêm'}
                onClick={toggleTheme}
              >
                {prefs.theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
              </button>
            </div>
          </header>
        )}

        <main
          id="main"
          ref={mainRef}
          className="main"
          tabIndex={-1}
          data-translatable
          style={{ outline: 'none' }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={routeKey}
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.18, ease: [0.23, 1, 0.32, 1] }
              }
            >
              <Page route={route} />
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="footer">
          <div className="footer__inner">
            <span>
              <strong>Coti Haha</strong> ({activeModeLabel}): học từ gốc và giải thích sát nghĩa bằng Tiếng Việt.
            </span>
            <div className="footer__links">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                style={{ minHeight: 28, padding: '0 8px' }}
                onClick={() => openStudyNotebook()}
              >
                Vở ghi chép
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                style={{ minHeight: 28, padding: '0 8px' }}
                onClick={openLanguageSwitcher}
              >
                Đổi ngôn ngữ
              </button>
              <a href="#/lo-trinh">Sao lưu dữ liệu (.json)</a>
              <a href="#/ung-dung">Ứng dụng Windows</a>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Thumb-Zone Bottom Dock */}
      <nav className="tabbar" aria-label="Điều hướng di động">
        {tabbarNav.map((n) => (
          <a
            key={n.id}
            href={n.href}
            aria-current={current === n.id ? 'page' : undefined}
          >
            <n.Icon aria-hidden />
            <span>{n.short}</span>
          </a>
        ))}
      </nav>

      <LanguageSwitcherModal />
      <AuthDialog />
      <StudyNotebookDrawer />
      <QuickLookupModal />
      <SelectionTranslate />
    </div>
  );
}

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case 'roadmap':
      return <RoadmapPage />;
    case 'lesson':
      return <LessonPage id={route.id} />;
    case 'scripts':
      return <ScriptsPage tab={route.tab} />;
    case 'translate':
      return <TranslatePage initial={route.text} />;
    case 'review':
      return <ReviewPage />;
    case 'exambank':
      return <ExamBankPage />;
    case 'desktop':
      return (
        <Suspense fallback={<div className="skeleton" style={{ height: 320 }} />}>
          <DesktopAppView />
        </Suspense>
      );
    default:
      return <TodayPage />;
  }
}

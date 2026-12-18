import { useSyncExternalStore } from 'react';
import type { StudyFocusMode, StudyLanguageId } from '../course/types';

export type ThemeMode = 'light' | 'dark';
export type StudyPace = 'steady' | 'intensive';

export interface UserPreferences {
  theme: ThemeMode;
  /** Helping crutch for absolute-zero Japanese beginners; can be toggled off anytime. */
  showRomaji: boolean;
  /** Pause continuous circuit pulse on the blueprint map. */
  pauseAmbientMotion: boolean;
  /** Global highlight-to-translate toggle. */
  selectionTranslate: boolean;
  /** Daily study rhythm: 'steady' (~25m/day) or 'intensive' (90m/day 24-week N5 action plan). */
  studyPace: StudyPace;
  /** Single-language focus vs Bilingual / Multi-language parallel mode. */
  studyMode: StudyFocusMode;
  /** Ordered list of active target languages (length === 1 in 'single', length >= 2 in 'bilingual'). */
  activeLanguages: StudyLanguageId[];
  /** Desktop workspace sidebar collapsed state (persisted across reloads). */
  sidebarCollapsed: boolean;
}

const VALID_LANG_IDS: readonly StudyLanguageId[] = ['en', 'ja', 'zh', 'ko', 'de', 'fr'];

function isValidLang(value: unknown): value is StudyLanguageId {
  return typeof value === 'string' && (VALID_LANG_IDS as readonly string[]).includes(value);
}

function sanitizeLanguageSelection(
  rawMode: unknown,
  rawLangs: unknown
): { studyMode: StudyFocusMode; activeLanguages: StudyLanguageId[] } {
  const studyMode: StudyFocusMode = rawMode === 'single' ? 'single' : 'bilingual';
  const uniqueValid: StudyLanguageId[] = [];
  if (Array.isArray(rawLangs)) {
    for (const item of rawLangs) {
      if (isValidLang(item) && !uniqueValid.includes(item)) {
        uniqueValid.push(item);
      }
    }
  }

  if (studyMode === 'single') {
    return {
      studyMode: 'single',
      activeLanguages: [uniqueValid[0] ?? 'en'],
    };
  }

  if (uniqueValid.length >= 2) {
    return {
      studyMode: 'bilingual',
      activeLanguages: uniqueValid,
    };
  }

  if (uniqueValid.length === 1) {
    const first = uniqueValid[0];
    const companion: StudyLanguageId = first === 'en' ? 'ja' : 'en';
    return {
      studyMode: 'bilingual',
      activeLanguages: [first, companion],
    };
  }

  return {
    studyMode: 'bilingual',
    activeLanguages: ['en', 'ja'],
  };
}

const PREF_KEY = 'coti.prefs.v2';

const DEFAULT_PREFS: UserPreferences = {
  theme: 'light',
  showRomaji: true,
  pauseAmbientMotion: false,
  selectionTranslate: true,
  studyPace: 'steady',
  studyMode: 'bilingual',
  activeLanguages: ['en', 'ja'],
  sidebarCollapsed: false,
};

function normalizePrefs(parsed: Partial<UserPreferences>): UserPreferences {
  const { studyMode, activeLanguages } = sanitizeLanguageSelection(
    parsed.studyMode,
    parsed.activeLanguages
  );
  return {
    theme: parsed.theme === 'dark' ? 'dark' : 'light',
    showRomaji: typeof parsed.showRomaji === 'boolean' ? parsed.showRomaji : true,
    pauseAmbientMotion: Boolean(parsed.pauseAmbientMotion),
    selectionTranslate:
      typeof parsed.selectionTranslate === 'boolean' ? parsed.selectionTranslate : true,
    studyPace: parsed.studyPace === 'intensive' ? 'intensive' : 'steady',
    studyMode,
    activeLanguages,
    sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
  };
}

function readPrefs(): UserPreferences {
  if (typeof localStorage === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return normalizePrefs(parsed);
  } catch {
    return DEFAULT_PREFS;
  }
}

let prefsState: UserPreferences = readPrefs();
const listeners = new Set<() => void>();

function applyDomTheme(p: UserPreferences) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = p.theme;
  document.documentElement.dataset.romaji = p.showRomaji ? 'on' : 'off';
  document.documentElement.dataset.studyMode = p.studyMode;
  document.documentElement.dataset.sidebar = p.sidebarCollapsed ? 'collapsed' : 'open';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', p.theme === 'dark' ? '#0A0D14' : '#F4F6FA');
  }
}

applyDomTheme(prefsState);

function commitPrefs(next: UserPreferences) {
  const normalized = normalizePrefs(next);
  prefsState = normalized;
  applyDomTheme(normalized);
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify(normalized));
  } catch {
    /* ignore storage quota errors */
  }
  listeners.forEach((fn) => fn());
}

export function getPreferences(): UserPreferences {
  return prefsState;
}

export function updatePreferences(patch: Partial<UserPreferences>) {
  commitPrefs({ ...prefsState, ...patch });
}

export function toggleTheme() {
  updatePreferences({ theme: prefsState.theme === 'dark' ? 'light' : 'dark' });
}

export function toggleRomaji() {
  updatePreferences({ showRomaji: !prefsState.showRomaji });
}

export function toggleSidebar() {
  updatePreferences({ sidebarCollapsed: !prefsState.sidebarCollapsed });
}

export function setStudyPace(studyPace: StudyPace) {
  updatePreferences({ studyPace });
}

export function setSingleLanguage(lang: StudyLanguageId) {
  if (!isValidLang(lang)) return;
  commitPrefs({
    ...prefsState,
    studyMode: 'single',
    activeLanguages: [lang],
  });
}

export function setBilingualLanguages(langs: StudyLanguageId[]) {
  const sanitized = sanitizeLanguageSelection('bilingual', langs);
  commitPrefs({
    ...prefsState,
    ...sanitized,
  });
}

export function setStudySelection(mode: StudyFocusMode, langs: StudyLanguageId[]) {
  const sanitized = sanitizeLanguageSelection(mode, langs);
  commitPrefs({
    ...prefsState,
    ...sanitized,
  });
}

export function toggleStudyLanguage(lang: StudyLanguageId) {
  if (!isValidLang(lang)) return;

  if (prefsState.studyMode === 'single') {
    commitPrefs({
      ...prefsState,
      studyMode: 'single',
      activeLanguages: [lang],
    });
    return;
  }

  const current = prefsState.activeLanguages;
  if (current.includes(lang)) {
    const remaining = current.filter((id) => id !== lang);
    if (remaining.length >= 2) {
      commitPrefs({
        ...prefsState,
        studyMode: 'bilingual',
        activeLanguages: remaining,
      });
    } else if (remaining.length === 1) {
      commitPrefs({
        ...prefsState,
        studyMode: 'single',
        activeLanguages: remaining,
      });
    }
    return;
  }

  commitPrefs({
    ...prefsState,
    studyMode: 'bilingual',
    activeLanguages: [...current, lang],
  });
}

export function isLanguageActive(
  prefs: Pick<UserPreferences, 'activeLanguages'>,
  lang: StudyLanguageId
): boolean {
  return prefs.activeLanguages.includes(lang);
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === PREF_KEY) {
      prefsState = readPrefs();
      applyDomTheme(prefsState);
      fn();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

export function usePreferences(): UserPreferences {
  return useSyncExternalStore(subscribe, getPreferences, () => DEFAULT_PREFS);
}

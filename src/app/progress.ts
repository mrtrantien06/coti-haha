import { useSyncExternalStore } from 'react';

/**
 * All course progress lives in this module.
 * - Guest mode (`accountId === null`) uses `'coti.course.v1'` (100% backward compatible).
 * - Signed-in mode (`accountId !== null`) uses `'coti.course.v1::' + accountId`,
 *   automatically migrating guest progress on a brand-new account's first sign-in.
 */

export interface LessonResult {
  at: number;
  score: number;
  total: number;
}

export interface CourseProgress {
  version: 1;
  completed: Record<string, LessonResult>;
  lastLessonId?: string;
  streakDays: number;
  lastStudyDate?: string;
  /** Task ids finished today; reset when the date changes. */
  today: { date: string; done: string[] };
  /** Kana the learner marked as known. */
  knownKana: string[];
  /** Week numbers (1..24) marked completed in the 24-week action plan. */
  checkedWeeks: number[];
}

const GUEST_KEY = 'coti.course.v1';

const storageKeyFor = (id: string | null): string =>
  id ? `${GUEST_KEY}::${id}` : GUEST_KEY;

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const empty = (): CourseProgress => ({
  version: 1,
  completed: {},
  streakDays: 0,
  today: { date: todayKey(), done: [] },
  knownKana: [],
  checkedWeeks: [],
});

function sanitizeProgress(rawObj: Partial<CourseProgress> | null | undefined): CourseProgress {
  const base = empty();
  if (!rawObj || typeof rawObj !== 'object') return base;
  const t = todayKey();
  const rawToday = rawObj.today;
  const today =
    rawToday && typeof rawToday === 'object' && rawToday.date === t && Array.isArray(rawToday.done)
      ? { date: t, done: Array.from(new Set(rawToday.done)) }
      : { date: t, done: [] };

  const completed: Record<string, LessonResult> = {};
  if (rawObj.completed && typeof rawObj.completed === 'object') {
    for (const [k, v] of Object.entries(rawObj.completed)) {
      if (v && typeof v === 'object' && typeof v.score === 'number' && typeof v.total === 'number') {
        completed[k] = {
          at: typeof v.at === 'number' ? v.at : Date.now(),
          score: v.score,
          total: Math.max(1, v.total),
        };
      }
    }
  }

  return {
    version: 1,
    completed,
    lastLessonId: typeof rawObj.lastLessonId === 'string' ? rawObj.lastLessonId : undefined,
    streakDays: typeof rawObj.streakDays === 'number' && rawObj.streakDays >= 0 ? rawObj.streakDays : 0,
    lastStudyDate: typeof rawObj.lastStudyDate === 'string' ? rawObj.lastStudyDate : undefined,
    today,
    knownKana: Array.isArray(rawObj.knownKana) ? Array.from(new Set(rawObj.knownKana)) : [],
    checkedWeeks: Array.isArray(rawObj.checkedWeeks)
      ? Array.from(new Set(rawObj.checkedWeeks)).sort((a, b) => a - b)
      : [],
  };
}

function readFromKey(key: string): CourseProgress {
  if (typeof localStorage === 'undefined') return empty();
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return empty();
    return sanitizeProgress(JSON.parse(raw) as Partial<CourseProgress>);
  } catch {
    return empty();
  }
}

function hasAnyMeaningfulProgress(p: CourseProgress): boolean {
  return (
    Object.keys(p.completed).length > 0 ||
    p.knownKana.length > 0 ||
    p.checkedWeeks.length > 0 ||
    p.today.done.length > 0 ||
    p.streakDays > 0
  );
}

/**
 * Losslessly merges two CourseProgress objects (e.g. guest -> account or local <-> cloud).
 */
export function mergeCourseProgress(
  base: CourseProgress,
  incoming: Partial<CourseProgress>
): CourseProgress {
  const cleanBase = sanitizeProgress(base);
  const cleanInc = sanitizeProgress(incoming);

  const mergedCompleted: Record<string, LessonResult> = { ...cleanBase.completed };
  for (const [lessonId, incRes] of Object.entries(cleanInc.completed)) {
    const prev = mergedCompleted[lessonId];
    if (!prev) {
      mergedCompleted[lessonId] = incRes;
    } else {
      const prevRatio = prev.score / Math.max(1, prev.total);
      const incRatio = incRes.score / Math.max(1, incRes.total);
      if (incRatio > prevRatio || (incRatio === prevRatio && incRes.at >= prev.at)) {
        mergedCompleted[lessonId] = incRes;
      }
    }
  }

  const t = todayKey();
  const baseDone = cleanBase.today.date === t ? cleanBase.today.done : [];
  const incDone = cleanInc.today.date === t ? cleanInc.today.done : [];

  const dates = [cleanBase.lastStudyDate, cleanInc.lastStudyDate].filter(
    (d): d is string => Boolean(d)
  );
  dates.sort();

  return {
    version: 1,
    completed: mergedCompleted,
    lastLessonId: cleanInc.lastLessonId ?? cleanBase.lastLessonId,
    streakDays: Math.max(cleanBase.streakDays, cleanInc.streakDays),
    lastStudyDate: dates.length > 0 ? dates[dates.length - 1] : undefined,
    today: {
      date: t,
      done: Array.from(new Set([...baseDone, ...incDone])),
    },
    knownKana: Array.from(new Set([...cleanBase.knownKana, ...cleanInc.knownKana])),
    checkedWeeks: Array.from(
      new Set([...cleanBase.checkedWeeks, ...cleanInc.checkedWeeks])
    ).sort((a, b) => a - b),
  };
}

let accountId: string | null = null;
let state: CourseProgress = readFromKey(GUEST_KEY);
const listeners = new Set<() => void>();

function commit(next: CourseProgress) {
  state = next;
  try {
    localStorage.setItem(storageKeyFor(accountId), JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep the in-memory copy */
  }
  listeners.forEach((l) => l());
}

export function getProgressAccount(): string | null {
  return accountId;
}

export function setProgressAccount(nextAccountId: string | null): void {
  const cleanId = nextAccountId && nextAccountId.trim() ? nextAccountId.trim() : null;

  if (cleanId === null) {
    accountId = null;
    state = readFromKey(GUEST_KEY);
    listeners.forEach((l) => l());
    return;
  }

  const acctKey = storageKeyFor(cleanId);
  let hasStoredAccountProgress = false;
  if (typeof localStorage !== 'undefined') {
    try {
      hasStoredAccountProgress = localStorage.getItem(acctKey) !== null;
    } catch {
      hasStoredAccountProgress = false;
    }
  }

  accountId = cleanId;

  if (!hasStoredAccountProgress) {
    // Lossless Guest -> New Account Migration
    const guestProgress = readFromKey(GUEST_KEY);
    if (hasAnyMeaningfulProgress(guestProgress)) {
      commit(guestProgress);
      return;
    }
    state = empty();
    listeners.forEach((l) => l());
    return;
  }

  state = readFromKey(acctKey);
  listeners.forEach((l) => l());
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return todayKey(d);
}

/** Counts today toward the streak the first time the learner finishes something. */
function touchStreak(p: CourseProgress): CourseProgress {
  const t = todayKey();
  if (p.lastStudyDate === t) return p;
  const streakDays = p.lastStudyDate === yesterdayKey() ? p.streakDays + 1 : 1;
  return { ...p, streakDays, lastStudyDate: t };
}

export const getProgress = () => state;
export const replaceProgress = (next: CourseProgress) =>
  commit(sanitizeProgress(next));

export function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    const activeKey = storageKeyFor(accountId);
    if (e.key === activeKey) {
      state = readFromKey(activeKey);
      fn();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

export const useProgress = () => useSyncExternalStore(subscribe, getProgress, getProgress);

const LIT_KEY = 'coti.justLit';

/** The star lit by the last finished lesson, read once so the chart animates it a single time. */
export function takeJustLit(): string | null {
  try {
    const id = sessionStorage.getItem(LIT_KEY);
    if (id) sessionStorage.removeItem(LIT_KEY);
    return id;
  } catch {
    return null;
  }
}

export function completeLesson(id: string, score: number, total: number) {
  try {
    if (!state.completed[id]) sessionStorage.setItem(LIT_KEY, id);
  } catch {
    /* ignore */
  }
  const prev = state.completed[id];
  const best =
    prev && prev.score / Math.max(1, prev.total) > score / Math.max(1, total)
      ? prev
      : { at: Date.now(), score, total };
  commit(touchStreak({ ...state, completed: { ...state.completed, [id]: best }, lastLessonId: id }));
}

export function openLesson(id: string) {
  if (state.lastLessonId !== id) commit({ ...state, lastLessonId: id });
}

export function markTask(taskId: string, done = true) {
  const set = new Set(state.today.done);
  if (done) set.add(taskId);
  else set.delete(taskId);
  const next = { ...state, today: { date: todayKey(), done: [...set] } };
  commit(done ? touchStreak(next) : next);
}

export function toggleKana(char: string) {
  const set = new Set(state.knownKana);
  if (set.has(char)) set.delete(char);
  else set.add(char);
  commit({ ...state, knownKana: [...set] });
}

export function toggleWeekMilestone(week: number) {
  const set = new Set(state.checkedWeeks ?? []);
  const adding = !set.has(week);
  if (adding) set.add(week);
  else set.delete(week);
  const next = { ...state, checkedWeeks: [...set].sort((a, b) => a - b) };
  commit(adding ? touchStreak(next) : next);
}

export function resetProgress() {
  commit(empty());
}

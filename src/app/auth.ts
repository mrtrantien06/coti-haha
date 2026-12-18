import { useSyncExternalStore } from 'react';
import {
  checkD1Status,
  mergeLearningStates,
  pullStateFromD1,
  pushStateToD1,
  type D1StatusInfo,
} from '../lib/d1Sync';
import {
  formatFirebaseError,
  getCurrentFirebaseIdToken,
  getFirebaseConfig,
  isEnvFirebaseConfig,
  loadLocalProfileUser,
  parseFirebaseSnippet,
  resetFirebaseInstance,
  saveFirebaseConfig,
  sendPasswordResetFirebase,
  signInWithEmailFirebase,
  signInWithGoogleFirebase,
  signOutFirebase,
  signUpWithEmailFirebase,
  subscribeFirebaseAuth,
  type FirebaseWebConfig,
} from '../lib/firebaseAuth';
import type { AuthUser, LearnerProgress, SrsCard } from '../types/learning';
import { getCardsSnapshot, replaceCards, setCardAccount } from './cards';
import {
  getProgress,
  mergeCourseProgress,
  replaceProgress,
  setProgressAccount,
  todayKey,
  type CourseProgress,
} from './progress';
import { navigate } from './router';

export type { FirebaseWebConfig } from '../lib/firebaseAuth';
export type { D1StatusInfo } from '../lib/d1Sync';
export { getFirebaseConfig, parseFirebaseSnippet };

export interface AuthSnapshot {
  user: AuthUser | null;
  guestWorkspace: boolean;
  firebaseConfigured: boolean;
  envLocked: boolean;
  d1Status: D1StatusInfo;
  syncState: 'idle' | 'syncing' | 'synced' | 'local-only' | 'error';
  lastSyncAt?: number;
  syncError?: string;
}

export type GoogleSignInOutcome =
  | { ok: true; user: AuthUser }
  | { ok: false; needsFirebaseSetup?: boolean; error: string };

interface LocalVaultAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: number;
}

const ACCOUNTS_VAULT_KEY = 'coti.accounts.v1';
const SESSION_USER_KEY = 'coti.auth.session.v1';
const GUEST_WORKSPACE_KEY = 'coti.guest.workspace.v1';

const DEFAULT_D1_STATUS: D1StatusInfo = {
  d1Bound: false,
  projectIdPinned: false,
  reachable: false,
};

function readLocalAccounts(): LocalVaultAccount[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ACCOUNTS_VAULT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LocalVaultAccount =>
        Boolean(
          item &&
            typeof item.id === 'string' &&
            typeof item.name === 'string' &&
            typeof item.email === 'string' &&
            typeof item.passwordHash === 'string'
        )
    );
  } catch {
    return [];
  }
}

function writeLocalAccounts(accounts: LocalVaultAccount[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(ACCOUNTS_VAULT_KEY, JSON.stringify(accounts));
  } catch {
    /* ignore storage quota errors */
  }
}

function readPersistedSession(): AuthUser | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_USER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AuthUser>;
      if (parsed && typeof parsed.id === 'string' && typeof parsed.name === 'string') {
        return {
          id: parsed.id,
          name: parsed.name,
          email: typeof parsed.email === 'string' ? parsed.email : '',
          picture: typeof parsed.picture === 'string' ? parsed.picture : undefined,
          provider:
            parsed.provider === 'google' || parsed.provider === 'email' || parsed.provider === 'local'
              ? parsed.provider
              : 'email',
          signedInAt: typeof parsed.signedInAt === 'number' ? parsed.signedInAt : Date.now(),
          lastCloudSyncAt:
            typeof parsed.lastCloudSyncAt === 'number' ? parsed.lastCloudSyncAt : undefined,
        };
      }
    }
    return loadLocalProfileUser();
  } catch {
    return null;
  }
}

function persistSessionUser(user: AuthUser | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (!user) {
      localStorage.removeItem(SESSION_USER_KEY);
    } else {
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
    }
  } catch {
    /* ignore storage errors */
  }
}

function readGuestWorkspaceFlag(): boolean {
  if (typeof sessionStorage === 'undefined') return false;
  try {
    return sessionStorage.getItem(GUEST_WORKSPACE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeGuestWorkspaceFlag(enabled: boolean): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    if (enabled) {
      sessionStorage.setItem(GUEST_WORKSPACE_KEY, '1');
    } else {
      sessionStorage.removeItem(GUEST_WORKSPACE_KEY);
    }
  } catch {
    /* ignore */
  }
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback for environments without SubtleCrypto
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

async function hashPasswordWithSalt(email: string, password: string): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();
  return sha256Hex(`coti.vault.v1::${normalizedEmail}::${password}`);
}

async function buildDeterministicAccountId(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  const slug = normalized
    .split('@')[0]
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 20);
  const digest = (await sha256Hex(normalized)).slice(0, 8);
  return `acct_${slug || 'user'}_${digest}`;
}

function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* ---------- Reactive Store ---------- */

const initialFirebaseConfigured = getFirebaseConfig() !== null;
const initialUser = readPersistedSession();

if (initialUser) {
  setProgressAccount(initialUser.id);
  setCardAccount(initialUser.id);
}

let snapshot: AuthSnapshot = {
  user: initialUser,
  guestWorkspace: readGuestWorkspaceFlag(),
  firebaseConfigured: initialFirebaseConfigured,
  envLocked: isEnvFirebaseConfig(),
  d1Status: DEFAULT_D1_STATUS,
  syncState: initialUser ? (initialFirebaseConfigured ? 'idle' : 'local-only') : 'idle',
  lastSyncAt: initialUser?.lastCloudSyncAt,
};

const listeners = new Set<() => void>();
let unsubscribeFirebase: (() => void) | null = null;

function emit(patch: Partial<AuthSnapshot>) {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((fn) => fn());
}

function activateAuthenticatedUser(user: AuthUser, triggerCloudSync = true) {
  setProgressAccount(user.id);
  setCardAccount(user.id);
  persistSessionUser(user);
  writeGuestWorkspaceFlag(false);
  const fbReady = getFirebaseConfig() !== null;
  emit({
    user,
    guestWorkspace: false,
    firebaseConfigured: fbReady,
    envLocked: isEnvFirebaseConfig(),
    syncState: fbReady && snapshot.d1Status.d1Bound ? 'idle' : 'local-only',
    syncError: undefined,
  });
  if (triggerCloudSync && fbReady) {
    void syncNowWithCloud();
  }
}

function wireFirebaseSubscription() {
  if (unsubscribeFirebase) {
    unsubscribeFirebase();
    unsubscribeFirebase = null;
  }
  if (typeof window === 'undefined' || !getFirebaseConfig()) return;

  unsubscribeFirebase = subscribeFirebaseAuth((fbUser) => {
    if (fbUser) {
      activateAuthenticatedUser(fbUser, true);
    } else if (snapshot.user && snapshot.user.id.startsWith('fb_')) {
      persistSessionUser(null);
      setProgressAccount(null);
      setCardAccount(null);
      emit({
        user: null,
        syncState: 'idle',
        syncError: undefined,
      });
    }
  });
}

if (typeof window !== 'undefined') {
  wireFirebaseSubscription();
  void checkD1Status().then((status) => {
    emit({
      d1Status: status,
      syncState:
        snapshot.user && (!getFirebaseConfig() || !status.d1Bound)
          ? 'local-only'
          : snapshot.syncState,
    });
    if (status.d1Bound && snapshot.user && getFirebaseConfig()) {
      void syncNowWithCloud();
    }
  });
}

export function getAuthSnapshot(): AuthSnapshot {
  return snapshot;
}

function subscribeAuth(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SESSION_USER_KEY) {
      const nextUser = readPersistedSession();
      setProgressAccount(nextUser ? nextUser.id : null);
      setCardAccount(nextUser ? nextUser.id : null);
      snapshot = {
        ...snapshot,
        user: nextUser,
        syncState: nextUser ? (getFirebaseConfig() ? 'idle' : 'local-only') : 'idle',
      };
      fn();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

export function useAuth(): AuthSnapshot {
  return useSyncExternalStore(subscribeAuth, getAuthSnapshot, getAuthSnapshot);
}

/* ---------- Public Auth Actions ---------- */

export async function signInWithGoogle(): Promise<GoogleSignInOutcome> {
  if (!getFirebaseConfig()) {
    return {
      ok: false,
      needsFirebaseSetup: true,
      error:
        'Cần dán cấu hình Firebase Auth (1 lần) để bật cửa sổ đăng nhập Google chính thức, hoặc tạo tài khoản bằng Email ngay bên dưới.',
    };
  }

  try {
    const user = await signInWithGoogleFirebase();
    activateAuthenticatedUser(user, true);
    return { ok: true, user };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : formatFirebaseError(err),
    };
  }
}

export async function registerWithEmail(
  name: string,
  email: string,
  password: string
): Promise<AuthUser> {
  const cleanName = name.trim();
  if (!cleanName) {
    throw new Error('Vui lòng nhập tên hiển thị của bạn.');
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!isValidEmailFormat(cleanEmail)) {
    throw new Error('Địa chỉ email chưa đúng định dạng.');
  }
  if (password.length < 6) {
    throw new Error('Mật khẩu cần tối thiểu 6 ký tự.');
  }

  if (getFirebaseConfig()) {
    const user = await signUpWithEmailFirebase(cleanName, cleanEmail, password);
    activateAuthenticatedUser(user, true);
    return user;
  }

  const accounts = readLocalAccounts();
  if (accounts.some((acct) => acct.email.toLowerCase() === cleanEmail)) {
    throw new Error('Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập.');
  }

  const [id, passwordHash] = await Promise.all([
    buildDeterministicAccountId(cleanEmail),
    hashPasswordWithSalt(cleanEmail, password),
  ]);

  const record: LocalVaultAccount = {
    id,
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    createdAt: Date.now(),
  };
  writeLocalAccounts([...accounts, record]);

  const user: AuthUser = {
    id,
    name: cleanName,
    email: cleanEmail,
    provider: 'email',
    signedInAt: Date.now(),
  };

  activateAuthenticatedUser(user, false);
  return user;
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<AuthUser> {
  const cleanEmail = email.trim().toLowerCase();
  if (!isValidEmailFormat(cleanEmail)) {
    throw new Error('Địa chỉ email chưa đúng định dạng.');
  }
  if (!password) {
    throw new Error('Vui lòng nhập mật khẩu.');
  }

  if (getFirebaseConfig()) {
    const user = await signInWithEmailFirebase(cleanEmail, password);
    activateAuthenticatedUser(user, true);
    return user;
  }

  const accounts = readLocalAccounts();
  const found = accounts.find((acct) => acct.email.toLowerCase() === cleanEmail);
  if (!found) {
    throw new Error('Không tìm thấy tài khoản với email này.');
  }

  const passwordHash = await hashPasswordWithSalt(cleanEmail, password);
  if (found.passwordHash !== passwordHash) {
    throw new Error('Mật khẩu chưa chính xác.');
  }

  const user: AuthUser = {
    id: found.id,
    name: found.name,
    email: found.email,
    provider: 'email',
    signedInAt: Date.now(),
  };

  activateAuthenticatedUser(user, false);
  return user;
}

export async function requestPasswordReset(email: string): Promise<string> {
  const cleanEmail = email.trim().toLowerCase();
  if (!isValidEmailFormat(cleanEmail)) {
    throw new Error('Vui lòng nhập đúng địa chỉ email cần khôi phục mật khẩu.');
  }

  if (getFirebaseConfig()) {
    await sendPasswordResetFirebase(cleanEmail);
    return 'Đã gửi email đặt lại mật khẩu. Hãy kiểm tra hộp thư đến (và mục Spam) của bạn.';
  }

  const accounts = readLocalAccounts();
  const exists = accounts.some((acct) => acct.email.toLowerCase() === cleanEmail);
  if (!exists) {
    throw new Error('Không tìm thấy tài khoản với email này trên trình duyệt hiện tại.');
  }
  return 'Tài khoản này đang lưu cục bộ trên trình duyệt (chưa gắn máy chủ gửi mail Firebase). Hãy kết nối Firebase Auth nếu muốn gửi email khôi phục tự động.';
}

export function configureFirebase(cfg: FirebaseWebConfig | null): void {
  if (cfg !== null) {
    const apiKey = cfg.apiKey.trim();
    const authDomain = cfg.authDomain.trim();
    const projectId = cfg.projectId.trim();
    if (!apiKey || !authDomain || !projectId) {
      throw new Error('Vui lòng điền đủ apiKey, authDomain và projectId từ Firebase Console.');
    }
    saveFirebaseConfig({ apiKey, authDomain, projectId });
    resetFirebaseInstance();
    wireFirebaseSubscription();
    emit({
      firebaseConfigured: true,
      envLocked: isEnvFirebaseConfig(),
      syncError: undefined,
    });
    return;
  }

  saveFirebaseConfig(null);
  resetFirebaseInstance();
  if (unsubscribeFirebase) {
    unsubscribeFirebase();
    unsubscribeFirebase = null;
  }
  emit({
    firebaseConfigured: isEnvFirebaseConfig(),
    envLocked: isEnvFirebaseConfig(),
    syncState: snapshot.user ? 'local-only' : 'idle',
    syncError: undefined,
  });
}

export function enterGuestWorkspace(): void {
  writeGuestWorkspaceFlag(true);
  emit({ guestWorkspace: true });
}

export function showWelcomeHome(): void {
  writeGuestWorkspaceFlag(false);
  emit({ guestWorkspace: false });
}

export async function signOutAccount(): Promise<void> {
  await signOutFirebase();
  persistSessionUser(null);
  writeGuestWorkspaceFlag(false);
  setProgressAccount(null);
  setCardAccount(null);
  emit({
    user: null,
    guestWorkspace: false,
    syncState: 'idle',
    syncError: undefined,
  });
  if (typeof window !== 'undefined') {
    navigate({ name: 'today' });
  }
}

/* ---------- Cloudflare D1 Cloud Sync Bridge ---------- */

function courseToLearnerProgress(course: CourseProgress, cards: SrsCard[]): LearnerProgress {
  const completedIds = Object.keys(course.completed);
  return {
    streakDays: course.streakDays,
    lastStudyDate: course.lastStudyDate ?? todayKey(),
    masteredKana: course.knownKana,
    completedEnLessons: completedIds,
    completedJpLessons: completedIds,
    completedTraps: [],
    dailyMinutes: Math.max(15, course.today.done.length * 10),
    totalReviews: cards.reduce((sum, c) => sum + c.repetitions, 0),
  };
}

function learnerToPartialCourseProgress(lp: LearnerProgress, updatedAt?: number): Partial<CourseProgress> {
  const at = updatedAt ?? Date.now();
  const completed: CourseProgress['completed'] = {};
  for (const id of [...(lp.completedEnLessons ?? []), ...(lp.completedJpLessons ?? [])]) {
    if (id) {
      completed[id] = { at, score: 1, total: 1 };
    }
  }
  return {
    completed,
    streakDays: lp.streakDays ?? 0,
    lastStudyDate: lp.lastStudyDate,
    knownKana: lp.masteredKana ?? [],
  };
}

export async function syncNowWithCloud(): Promise<boolean> {
  if (!snapshot.user || !getFirebaseConfig()) {
    emit({ syncState: snapshot.user ? 'local-only' : 'idle' });
    return false;
  }

  const idToken = await getCurrentFirebaseIdToken();
  if (!idToken) {
    emit({ syncState: 'local-only' });
    return false;
  }

  emit({ syncState: 'syncing', syncError: undefined });

  try {
    const status = await checkD1Status();
    if (!status.d1Bound) {
      emit({
        d1Status: status,
        syncState: 'local-only',
      });
      return false;
    }

    const pulled = await pullStateFromD1(idToken);
    let currentCourse = getProgress();
    let currentCards = getCardsSnapshot();

    if (pulled.exists && (pulled.cards || pulled.progress)) {
      const localLearner = courseToLearnerProgress(currentCourse, currentCards);
      const cloudLearner = pulled.progress ?? localLearner;
      const mergedStates = mergeLearningStates(
        { cards: currentCards, progress: localLearner },
        { cards: pulled.cards ?? [], progress: cloudLearner }
      );

      currentCards = mergedStates.cards;
      replaceCards(currentCards);

      if (pulled.progress) {
        currentCourse = mergeCourseProgress(
          currentCourse,
          learnerToPartialCourseProgress(pulled.progress, pulled.updatedAt)
        );
        replaceProgress(currentCourse);
      }
    }

    const pushed = await pushStateToD1(
      idToken,
      currentCards,
      courseToLearnerProgress(currentCourse, currentCards)
    );

    const syncedAt = pushed.updatedAt ?? Date.now();
    const updatedUser: AuthUser | null = snapshot.user
      ? { ...snapshot.user, lastCloudSyncAt: syncedAt }
      : null;
    if (updatedUser) {
      persistSessionUser(updatedUser);
    }

    emit({
      user: updatedUser,
      d1Status: status,
      syncState: pushed.ok ? 'synced' : 'local-only',
      lastSyncAt: syncedAt,
      syncError: undefined,
    });
    return pushed.ok;
  } catch (err) {
    emit({
      syncState: 'error',
      syncError:
        err instanceof Error ? err.message : 'Không thể đồng bộ đám mây lúc này.',
    });
    return false;
  }
}

import { initializeApp, getApps, deleteApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User as FirebaseUser,
} from 'firebase/auth';
import type { AuthUser } from '../types/learning';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
}

const FB_CONFIG_KEY = 'coti.firebase.config.v1';
const LOCAL_USER_KEY = 'coti.local.user.v1';

export function getEnvFirebaseConfig(): FirebaseWebConfig | null {
  const apiKey = (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined)?.trim() || '';
  const authDomain =
    (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() || '';
  const projectId =
    (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim() || '';

  if (apiKey && authDomain && projectId) {
    return { apiKey, authDomain, projectId };
  }
  return null;
}

export function isEnvFirebaseConfig(): boolean {
  return getEnvFirebaseConfig() !== null;
}

export function getFirebaseConfig(): FirebaseWebConfig | null {
  const fromEnv = getEnvFirebaseConfig();
  if (fromEnv) return fromEnv;
  try {
    const raw = localStorage.getItem(FB_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FirebaseWebConfig>;
    if (parsed.apiKey?.trim() && parsed.authDomain?.trim() && parsed.projectId?.trim()) {
      return {
        apiKey: parsed.apiKey.trim(),
        authDomain: parsed.authDomain.trim(),
        projectId: parsed.projectId.trim(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveFirebaseConfig(config: FirebaseWebConfig | null): void {
  try {
    if (!config) {
      localStorage.removeItem(FB_CONFIG_KEY);
    } else {
      localStorage.setItem(
        FB_CONFIG_KEY,
        JSON.stringify({
          apiKey: config.apiKey.trim(),
          authDomain: config.authDomain.trim(),
          projectId: config.projectId.trim(),
        })
      );
    }
  } catch {
    // ignore storage errors
  }
}

/** Extract apiKey, authDomain, projectId even if the user pastes raw JS snippet from Firebase Console */
export function parseFirebaseSnippet(raw: string): Partial<FirebaseWebConfig> {
  const pick = (key: string): string | undefined => {
    const re = new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`, 'i');
    const match = raw.match(re);
    return match?.[1]?.trim();
  };
  return {
    apiKey: pick('apiKey'),
    authDomain: pick('authDomain'),
    projectId: pick('projectId'),
  };
}

let activeApp: FirebaseApp | null = null;
let activeAuth: Auth | null = null;
let activeProjectKey = '';

function ensureFirebaseAuth(): Auth | null {
  const cfg = getFirebaseConfig();
  if (!cfg) return null;

  const key = `${cfg.apiKey}|${cfg.authDomain}|${cfg.projectId}`;
  if (activeAuth && activeProjectKey === key) {
    return activeAuth;
  }

  const existing = getApps().find((a) => a.name === 'coti-haha-auth');
  if (existing && activeProjectKey !== key) {
    void deleteApp(existing);
  }

  activeApp = initializeApp(cfg, 'coti-haha-auth');
  activeAuth = getAuth(activeApp);
  activeAuth.languageCode = 'vi';
  activeProjectKey = key;
  return activeAuth;
}

export function resetFirebaseInstance(): void {
  const existing = getApps().find((a) => a.name === 'coti-haha-auth');
  if (existing) {
    void deleteApp(existing);
  }
  activeApp = null;
  activeAuth = null;
  activeProjectKey = '';
}

function mapFirebaseUser(fbUser: FirebaseUser): AuthUser {
  const hasGoogle = fbUser.providerData.some((p) => p.providerId === 'google.com');
  return {
    id: `fb_${fbUser.uid}`,
    name: fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'Học viên'),
    email: fbUser.email || '',
    picture: fbUser.photoURL || undefined,
    provider: hasGoogle ? 'google' : 'email',
    signedInAt: Date.now(),
  };
}

export function formatFirebaseError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  const map: Record<string, string> = {
    'auth/unauthorized-domain':
      'Tên miền hiện tại chưa được thêm vào Authorized domains trên Firebase Console (Authentication → Settings → Authorized domains).',
    'auth/popup-closed-by-user': 'Bạn đã đóng cửa sổ đăng nhập Google trước khi hoàn tất.',
    'auth/cancelled-popup-request': 'Cửa sổ đăng nhập trước đó đã bị hủy, hãy bấm lại.',
    'auth/popup-blocked':
      'Trình duyệt đang chặn cửa sổ bật lên (popup). Hãy cho phép popup hoặc thử lại.',
    'auth/operation-not-allowed':
      'Phương thức đăng nhập này chưa được bật trong Firebase Console → Authentication → Sign-in method.',
    'auth/invalid-credential': 'Email hoặc mật khẩu không đúng.',
    'auth/user-not-found': 'Không tìm thấy tài khoản với email này.',
    'auth/wrong-password': 'Mật khẩu chưa chính xác.',
    'auth/email-already-in-use': 'Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập.',
    'auth/weak-password': 'Mật khẩu cần tối thiểu 6 ký tự.',
    'auth/invalid-email': 'Địa chỉ email chưa đúng định dạng.',
    'auth/invalid-api-key': 'Firebase API Key chưa chính xác — hãy kiểm tra lại cấu hình.',
    'auth/network-request-failed': 'Lỗi kết nối mạng đến Firebase, hãy thử lại.',
  };

  if (code && map[code]) return map[code];
  if (err instanceof Error && err.message) return err.message;
  return 'Không thể đăng nhập lúc này. Hãy thử lại sau ít giây.';
}

export function subscribeFirebaseAuth(
  onUserChange: (user: AuthUser | null) => void
): () => void {
  const auth = ensureFirebaseAuth();
  if (!auth) {
    return () => {};
  }

  // Handle redirect return if mobile browser used signInWithRedirect
  void getRedirectResult(auth).catch(() => {
    // handled cleanly via onAuthStateChanged
  });

  return onAuthStateChanged(auth, (fbUser) => {
    onUserChange(fbUser ? mapFirebaseUser(fbUser) : null);
  });
}

export async function signInWithGoogleFirebase(): Promise<AuthUser> {
  const auth = ensureFirebaseAuth();
  if (!auth) {
    throw new Error('Chưa cấu hình Firebase Auth.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    const cred = await signInWithPopup(auth, provider);
    return mapFirebaseUser(cred.user);
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, provider);
      throw new Error('Đang chuyển hướng sang trang đăng nhập Google...');
    }
    throw new Error(formatFirebaseError(err));
  }
}

export async function signInWithEmailFirebase(
  email: string,
  password: string
): Promise<AuthUser> {
  const auth = ensureFirebaseAuth();
  if (!auth) throw new Error('Chưa cấu hình Firebase Auth.');
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return mapFirebaseUser(cred.user);
  } catch (err) {
    throw new Error(formatFirebaseError(err));
  }
}

export async function signUpWithEmailFirebase(
  name: string,
  email: string,
  password: string
): Promise<AuthUser> {
  const auth = ensureFirebaseAuth();
  if (!auth) throw new Error('Chưa cấu hình Firebase Auth.');
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const cleanName = name.trim();
    if (cleanName) {
      await updateProfile(cred.user, { displayName: cleanName });
    }
    return {
      ...mapFirebaseUser(cred.user),
      name: cleanName || mapFirebaseUser(cred.user).name,
    };
  } catch (err) {
    throw new Error(formatFirebaseError(err));
  }
}

export async function sendPasswordResetFirebase(email: string): Promise<void> {
  const auth = ensureFirebaseAuth();
  if (!auth) throw new Error('Chưa cấu hình Firebase Auth.');
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (err) {
    throw new Error(formatFirebaseError(err));
  }
}

export async function signOutFirebase(): Promise<void> {
  const auth = ensureFirebaseAuth();
  if (auth) {
    try {
      await signOut(auth);
    } catch {
      // ignore sign-out error
    }
  }
  clearLocalProfileUser();
}

export async function getCurrentFirebaseIdToken(forceRefresh = false): Promise<string | null> {
  const auth = ensureFirebaseAuth();
  const current = auth?.currentUser;
  if (!current) return null;
  try {
    return await current.getIdToken(forceRefresh);
  } catch {
    return null;
  }
}

export function loadLocalProfileUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(LOCAL_USER_KEY);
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

export function saveLocalProfileUser(user: AuthUser): void {
  try {
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
  } catch {
    // ignore storage errors
  }
}

export function clearLocalProfileUser(): void {
  try {
    localStorage.removeItem(LOCAL_USER_KEY);
  } catch {
    // ignore storage errors
  }
}

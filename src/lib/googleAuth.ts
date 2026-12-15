import type { AuthUser, LearnerProgress, SrsCard } from '../types/learning';

const AUTH_USER_KEY = 'kotobridge.auth.user.v1';
const CLIENT_ID_KEY = 'kotobridge.google.clientId.v1';
const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
const DRIVE_SYNC_FILENAME = 'coti-haha-sync-v1.json';

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      locale?: string;
      width?: number;
    }
  ) => void;
  disableAutoSelect: () => void;
  revoke?: (hint: string, done: () => void) => void;
}

interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
}

interface GoogleAccountsOAuth2 {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    hint?: string;
    callback: (response: { access_token?: string; error?: string; error_description?: string }) => void;
    error_callback?: (err: { type?: string; message?: string }) => void;
  }) => GoogleTokenClient;
}

interface GoogleGlobal {
  accounts?: {
    id?: GoogleAccountsId;
    oauth2?: GoogleAccountsOAuth2;
  };
}

function getGoogleGlobal(): GoogleGlobal | null {
  if (typeof window === 'undefined') return null;
  return (window as unknown as { google?: GoogleGlobal }).google ?? null;
}

export function getConfiguredGoogleClientId(): string {
  const envId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || '';
  if (envId) return envId;
  try {
    return (localStorage.getItem(CLIENT_ID_KEY) ?? '').trim();
  } catch {
    return '';
  }
}

export function isEnvGoogleClientId(): boolean {
  return Boolean((import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim());
}

export function saveGoogleClientId(clientId: string): void {
  try {
    const clean = clientId.trim();
    if (!clean) {
      localStorage.removeItem(CLIENT_ID_KEY);
    } else {
      localStorage.setItem(CLIENT_ID_KEY, clean);
    }
  } catch {
    // ignore storage errors
  }
}

export function isValidGoogleClientIdFormat(clientId: string): boolean {
  return /^[0-9]+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(clientId.trim());
}

export function loadAuthUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (
      typeof parsed.id === 'string' &&
      typeof parsed.name === 'string' &&
      typeof parsed.email === 'string' &&
      (parsed.provider === 'google' || parsed.provider === 'local')
    ) {
      return {
        id: parsed.id,
        name: parsed.name,
        email: parsed.email,
        picture: typeof parsed.picture === 'string' ? parsed.picture : undefined,
        provider: parsed.provider,
        signedInAt: typeof parsed.signedInAt === 'number' ? parsed.signedInAt : Date.now(),
        lastCloudSyncAt:
          typeof parsed.lastCloudSyncAt === 'number' ? parsed.lastCloudSyncAt : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAuthUser(user: AuthUser): void {
  try {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  } catch {
    // ignore storage errors
  }
}

export function clearAuthUser(user?: AuthUser | null): void {
  try {
    localStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // ignore storage errors
  }
  const g = getGoogleGlobal();
  if (user?.provider === 'google' && g?.accounts?.id) {
    try {
      g.accounts.id.disableAutoSelect();
    } catch {
      // ignore GIS teardown error
    }
  }
}

let gisLoadPromise: Promise<void> | null = null;

export function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Không chạy trên môi trường trình duyệt.'));
  }
  if (getGoogleGlobal()?.accounts?.id) {
    return Promise.resolve();
  }
  if (gisLoadPromise) return gisLoadPromise;

  gisLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_SRC}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => {
          gisLoadPromise = null;
          reject(new Error('Không thể tải thư viện Google Identity Services.'));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisLoadPromise = null;
      reject(
        new Error(
          'Không thể kết nối đến accounts.google.com. Hãy kiểm tra mạng hoặc trình chặn quảng cáo.'
        )
      );
    };
    document.head.appendChild(script);
  });

  return gisLoadPromise;
}

interface GoogleJwtPayload {
  sub?: string;
  name?: string;
  given_name?: string;
  email?: string;
  picture?: string;
  email_verified?: boolean;
}

export function decodeGoogleCredential(credential: string): AuthUser {
  const parts = credential.split('.');
  if (parts.length < 2) {
    throw new Error('Mã xác thực Google không hợp lệ.');
  }
  const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  const json = new TextDecoder('utf-8').decode(bytes);
  const payload = JSON.parse(json) as GoogleJwtPayload;

  if (!payload.sub || !payload.email) {
    throw new Error('Không đọc được thông tin tài khoản Google.');
  }

  return {
    id: `google_${payload.sub}`,
    name: payload.name || payload.given_name || payload.email.split('@')[0],
    email: payload.email,
    picture: payload.picture,
    provider: 'google',
    signedInAt: Date.now(),
  };
}

export async function mountGoogleSignInButton(params: {
  container: HTMLElement;
  clientId: string;
  theme: 'light' | 'dark';
  width?: number;
  onSuccess: (user: AuthUser) => void;
  onError: (message: string) => void;
}): Promise<void> {
  await loadGoogleIdentityScript();
  const gis = getGoogleGlobal()?.accounts?.id;
  if (!gis) {
    throw new Error('Google Identity Services chưa sẵn sàng trên trình duyệt này.');
  }

  gis.initialize({
    client_id: params.clientId.trim(),
    callback: (response) => {
      if (!response.credential) {
        params.onError('Đăng nhập Google đã bị hủy hoặc không trả về mã xác thực.');
        return;
      }
      try {
        const user = decodeGoogleCredential(response.credential);
        params.onSuccess(user);
      } catch (err) {
        params.onError(
          err instanceof Error ? err.message : 'Lỗi giải mã thông tin tài khoản Google.'
        );
      }
    },
    auto_select: false,
    cancel_on_tap_outside: true,
  });

  params.container.innerHTML = '';
  gis.renderButton(params.container, {
    type: 'standard',
    theme: params.theme === 'dark' ? 'filled_black' : 'outline',
    size: 'large',
    text: 'continue_with',
    shape: 'rectangular',
    locale: 'vi',
    width: params.width ?? 340,
  });
}

export interface CloudSyncPayload {
  version: 1;
  updatedAt: number;
  cards: SrsCard[];
  progress: LearnerProgress;
}

async function requestDriveAccessToken(clientId: string, emailHint?: string): Promise<string> {
  await loadGoogleIdentityScript();
  const oauth2 = getGoogleGlobal()?.accounts?.oauth2;
  if (!oauth2) {
    throw new Error('Trình duyệt chưa nạp được Google OAuth2.');
  }

  return new Promise<string>((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: clientId.trim(),
      scope: 'https://www.googleapis.com/auth/drive.appdata',
      hint: emailHint,
      callback: (res) => {
        if (res.error || !res.access_token) {
          reject(
            new Error(
              res.error_description ||
                'Không nhận được quyền truy cập thư mục đồng bộ riêng trên Google Drive.'
            )
          );
          return;
        }
        resolve(res.access_token);
      },
      error_callback: (err) => {
        reject(
          new Error(
            err.message ||
              'Cửa sổ cấp quyền Google Drive bị đóng hoặc bị trình duyệt chặn popup.'
          )
        );
      },
    });
    client.requestAccessToken({ prompt: '' });
  });
}

async function findDriveSyncFileId(token: string): Promise<string | null> {
  const query = encodeURIComponent(`name='${DRIVE_SYNC_FILENAME}' and trashed=false`);
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${query}&fields=files(id,modifiedTime)`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!res.ok) {
    throw new Error(`Không đọc được Google Drive (HTTP ${res.status}).`);
  }
  const data = (await res.json()) as { files?: Array<{ id?: string }> };
  return data.files?.[0]?.id ?? null;
}

export async function pushBackupToGoogleDrive(
  clientId: string,
  emailHint: string,
  payload: CloudSyncPayload
): Promise<number> {
  const token = await requestDriveAccessToken(clientId, emailHint);
  const existingId = await findDriveSyncFileId(token);

  if (existingId) {
    const updateRes = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingId)}?uploadType=media`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify(payload),
      }
    );
    if (!updateRes.ok) {
      throw new Error(`Không thể cập nhật bản sao lưu lên Google Drive (HTTP ${updateRes.status}).`);
    }
    return Date.now();
  }

  const boundary = `cotihaha_sync_${Date.now()}`;
  const metadata = JSON.stringify({
    name: DRIVE_SYNC_FILENAME,
    parents: ['appDataFolder'],
    mimeType: 'application/json',
  });
  const multipartBody =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${metadata}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(payload)}\r\n` +
    `--${boundary}--`;

  const createRes = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    }
  );
  if (!createRes.ok) {
    throw new Error(`Không thể tạo bản sao lưu trên Google Drive (HTTP ${createRes.status}).`);
  }
  return Date.now();
}

export async function pullBackupFromGoogleDrive(
  clientId: string,
  emailHint: string
): Promise<CloudSyncPayload | null> {
  const token = await requestDriveAccessToken(clientId, emailHint);
  const existingId = await findDriveSyncFileId(token);
  if (!existingId) return null;

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(existingId)}?alt=media`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!res.ok) {
    throw new Error(`Không tải được dữ liệu từ Google Drive (HTTP ${res.status}).`);
  }
  const parsed = (await res.json()) as Partial<CloudSyncPayload>;
  if (!Array.isArray(parsed.cards) || !parsed.progress) {
    throw new Error('Dữ liệu đồng bộ trên Google Drive không đúng định dạng.');
  }
  return {
    version: 1,
    updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    cards: parsed.cards,
    progress: parsed.progress,
  };
}

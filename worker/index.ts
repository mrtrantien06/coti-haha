interface D1PreparedStatementLike {
  bind: (...values: unknown[]) => D1PreparedStatementLike;
  first: <T = Record<string, unknown>>() => Promise<T | null>;
  run: () => Promise<{ success: boolean }>;
}

interface D1DatabaseLike {
  prepare: (query: string) => D1PreparedStatementLike;
  exec: (query: string) => Promise<unknown>;
}

interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
  DB?: D1DatabaseLike;
  FIREBASE_PROJECT_ID?: string;
}

interface GoogleDictEntry {
  pos: string;
  terms: string[];
  backTranslations?: string[];
}

interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  name: string;
  picture?: string;
  projectId: string;
}

interface JwkKey extends JsonWebKey {
  kid?: string;
  alg?: string;
}

const FIREBASE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

let cachedJwks: { keys: JwkKey[]; expiresAt: number } | null = null;
let schemaReady = false;

function base64UrlToUint8Array(input: string): Uint8Array<ArrayBuffer> {
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const binary = atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const bytes = base64UrlToUint8Array(segment);
  const text = new TextDecoder('utf-8').decode(bytes);
  return JSON.parse(text) as T;
}

async function getFirebasePublicJwks(): Promise<JwkKey[]> {
  const now = Date.now();
  if (cachedJwks && cachedJwks.expiresAt > now) {
    return cachedJwks.keys;
  }

  const res = await fetch(FIREBASE_JWKS_URL, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) {
    throw new Error(`Không tải được khóa công khai Firebase (HTTP ${res.status}).`);
  }
  const data = (await res.json()) as { keys?: JwkKey[] };
  const keys = Array.isArray(data.keys) ? data.keys : [];

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.min(21600, Math.max(300, Number(maxAgeMatch[1]))) : 3600;
  cachedJwks = { keys, expiresAt: now + maxAgeSec * 1000 };
  return keys;
}

async function verifyFirebaseIdToken(
  token: string,
  pinnedProjectId?: string
): Promise<VerifiedFirebaseUser> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Firebase token không đúng định dạng JWT.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerB64);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Thuật toán ký Firebase token không hợp lệ.');
  }

  const payload = decodeBase64UrlJson<{
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    name?: string;
    picture?: string;
  }>(payloadB64);

  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.sub || typeof payload.sub !== 'string' || payload.sub.length > 128) {
    throw new Error('Thiếu mã người dùng trong Firebase token.');
  }
  if (!payload.exp || payload.exp <= nowSec - 30) {
    throw new Error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.');
  }
  if (payload.iat && payload.iat > nowSec + 120) {
    throw new Error('Thời gian cấp token không hợp lệ.');
  }

  const aud = (payload.aud ?? '').trim();
  if (!aud || !/^[a-z0-9-]+$/i.test(aud)) {
    throw new Error('Firebase project ID (aud) không hợp lệ.');
  }
  if (pinnedProjectId && pinnedProjectId.trim() && aud !== pinnedProjectId.trim()) {
    throw new Error('Token không khớp với Firebase Project của ứng dụng.');
  }
  if (payload.iss !== `https://securetoken.google.com/${aud}`) {
    throw new Error('Nguồn phát hành token (iss) không hợp lệ.');
  }

  const keys = await getFirebasePublicJwks();
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    throw new Error('Không tìm thấy khóa công khai tương ứng để xác minh token.');
  }

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );

  const signingInput = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const signatureBytes = base64UrlToUint8Array(signatureB64);
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    signatureBytes,
    signingInput
  );

  if (!valid) {
    throw new Error('Chữ ký xác thực Firebase token không hợp lệ.');
  }

  return {
    uid: payload.sub,
    email: payload.email ?? '',
    name: payload.name ?? (payload.email ? payload.email.split('@')[0] : 'Học viên'),
    picture: payload.picture,
    projectId: aud,
  };
}

async function ensureSyncSchema(db: D1DatabaseLike): Promise<void> {
  if (schemaReady) return;
  await db.exec(
    'CREATE TABLE IF NOT EXISTS user_sync_state (uid TEXT PRIMARY KEY, email TEXT NOT NULL DEFAULT "", display_name TEXT NOT NULL DEFAULT "", cards_json TEXT NOT NULL, progress_json TEXT NOT NULL, updated_at INTEGER NOT NULL);'
  );
  schemaReady = true;
}

async function fetchGoogleTranslate(text: string, sl: string, tl: string) {
  const params = new URLSearchParams();
  params.set('client', 'gtx');
  params.set('sl', sl);
  params.set('tl', tl);
  params.set('hl', 'vi');
  params.append('dt', 't');
  params.append('dt', 'bd');
  params.append('dt', 'rm');
  params.set('q', text);

  const url = `https://translate.googleapis.com/translate_a/single?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
    signal: AbortSignal.timeout(7000),
  });

  if (!res.ok) throw new Error(`Upstream HTTP ${res.status}`);

  const data = (await res.json()) as unknown[];
  const sentenceBlocks = Array.isArray(data[0]) ? (data[0] as unknown[][]) : [];

  let translated = '';
  let sourceReading = '';
  let targetReading = '';

  for (const block of sentenceBlocks) {
    if (!Array.isArray(block)) continue;
    if (typeof block[0] === 'string') translated += block[0];
    if (typeof block[2] === 'string' && block[2].trim()) targetReading = block[2].trim();
    if (typeof block[3] === 'string' && block[3].trim()) sourceReading = block[3].trim();
  }

  const dictionary: GoogleDictEntry[] = [];
  if (Array.isArray(data[1])) {
    for (const group of data[1] as unknown[][]) {
      if (!Array.isArray(group)) continue;
      const pos = typeof group[0] === 'string' ? group[0] : 'khác';
      const terms = Array.isArray(group[1])
        ? (group[1] as unknown[]).filter((t): t is string => typeof t === 'string').slice(0, 6)
        : [];
      const backTranslations: string[] = [];
      if (Array.isArray(group[2])) {
        for (const row of (group[2] as unknown[][]).slice(0, 4)) {
          if (Array.isArray(row) && typeof row[0] === 'string' && Array.isArray(row[1])) {
            const backs = (row[1] as unknown[])
              .filter((b): b is string => typeof b === 'string')
              .slice(0, 3)
              .join(', ');
            if (backs) backTranslations.push(`${row[0]} (${backs})`);
          }
        }
      }
      if (terms.length > 0) dictionary.push({ pos, terms, backTranslations });
    }
  }

  const detectedLang = typeof data[2] === 'string' ? data[2] : sl;
  return {
    translated: translated.trim(),
    detectedLang,
    sourceReading,
    targetReading,
    dictionary,
    engine: 'google-gtx',
  };
}

async function fetchMyMemory(text: string, sl: string, tl: string) {
  const src = sl === 'auto' ? 'en' : sl;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${src}|${tl}`)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
  const data = (await res.json()) as { responseData?: { translatedText?: string } };
  return {
    translated: data.responseData?.translatedText?.trim() ?? '',
    detectedLang: src,
    sourceReading: '',
    targetReading: '',
    dictionary: [] as GoogleDictEntry[],
    engine: 'mymemory',
  };
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

const TTS_LANG_MAP: Record<string, string> = {
  vi: 'vi',
  en: 'en',
  ja: 'ja',
  jp: 'ja',
  zh: 'zh-CN',
  ko: 'ko',
  de: 'de',
  fr: 'fr',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 0. Real MP3 TTS proxy (works on every browser without OS language voice packs)
    if (url.pathname === '/api/tts') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204 });
      }
      if (request.method !== 'GET') {
        return jsonResponse({ error: 'Method Not Allowed' }, 405);
      }

      const rawLang = (url.searchParams.get('lang') || 'vi').toLowerCase();
      const tl = TTS_LANG_MAP[rawLang];
      const text = (url.searchParams.get('q') || '').trim().slice(0, 220);

      if (!tl) {
        return jsonResponse({ error: 'Unsupported language' }, 400);
      }
      if (!text) {
        return jsonResponse({ error: 'Missing text' }, 400);
      }

      try {
        const ttsUrl =
          `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`;
        const upstream = await fetch(ttsUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            Referer: 'https://translate.google.com/',
          },
          signal: AbortSignal.timeout(7000),
        });

        if (!upstream.ok) {
          const fallbackUrl =
            `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`;
          const fallback = await fetch(fallbackUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
            signal: AbortSignal.timeout(7000),
          });
          if (!fallback.ok) {
            return jsonResponse({ error: `TTS upstream HTTP ${fallback.status}` }, 502);
          }
          const audioBytes = await fallback.arrayBuffer();
          return new Response(audioBytes, {
            status: 200,
            headers: {
              'Content-Type': 'audio/mpeg',
              'Cache-Control': 'public, max-age=86400',
              'Accept-Ranges': 'bytes',
            },
          });
        }

        const audioBytes = await upstream.arrayBuffer();
        return new Response(audioBytes, {
          status: 200,
          headers: {
            'Content-Type': 'audio/mpeg',
            'Cache-Control': 'public, max-age=86400',
            'Accept-Ranges': 'bytes',
          },
        });
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : 'TTS upstream unavailable' },
          502
        );
      }
    }

    // 1. Live translation proxy
    if (url.pathname === '/api/translate') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204 });
      }
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method Not Allowed' }, 405);
      }

      try {
        const body = (await request.json()) as { text?: string; sl?: string; tl?: string };
        const text = (body.text ?? '').trim();
        const sl = body.sl || 'auto';
        const tl = body.tl || 'vi';

        if (!text) {
          return jsonResponse({ error: 'Missing text' }, 400);
        }

        try {
          const result = await fetchGoogleTranslate(text, sl, tl);
          return jsonResponse(result, 200);
        } catch {
          const fallback = await fetchMyMemory(text, sl, tl);
          return jsonResponse(fallback, 200);
        }
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : 'Translation upstream unavailable' },
          502
        );
      }
    }

    // 2. Cloudflare D1 sync health check
    if (url.pathname === '/api/sync/status') {
      if (request.method !== 'GET') {
        return jsonResponse({ error: 'Method Not Allowed' }, 405);
      }
      return jsonResponse({
        d1Bound: Boolean(env.DB),
        projectIdPinned: Boolean(env.FIREBASE_PROJECT_ID?.trim()),
      });
    }

    // 3. Authenticated Cloudflare D1 User Sync (GET / PUT /api/sync)
    if (url.pathname === '/api/sync') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204 });
      }
      if (!env.DB) {
        return jsonResponse(
          {
            d1Bound: false,
            error:
              'Chưa gắn Cloudflare D1 binding tên "DB" cho Worker này. Dữ liệu vẫn đang lưu an toàn trên trình duyệt.',
          },
          503
        );
      }

      const token = extractBearerToken(request);
      if (!token) {
        return jsonResponse({ error: 'Thiếu Authorization Bearer token.' }, 401);
      }

      let user: VerifiedFirebaseUser;
      try {
        user = await verifyFirebaseIdToken(token, env.FIREBASE_PROJECT_ID);
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : 'Xác thực Firebase thất bại.' },
          401
        );
      }

      try {
        await ensureSyncSchema(env.DB);

        if (request.method === 'GET') {
          const row = await env.DB.prepare(
            'SELECT cards_json, progress_json, updated_at FROM user_sync_state WHERE uid = ?'
          )
            .bind(user.uid)
            .first<{ cards_json: string; progress_json: string; updated_at: number }>();

          if (!row) {
            return jsonResponse({ d1Bound: true, exists: false, updatedAt: 0 }, 200);
          }

          return jsonResponse(
            {
              d1Bound: true,
              exists: true,
              cards: JSON.parse(row.cards_json),
              progress: JSON.parse(row.progress_json),
              updatedAt: row.updated_at,
            },
            200
          );
        }

        if (request.method === 'PUT') {
          const rawBody = await request.text();
          if (rawBody.length > 2_000_000) {
            return jsonResponse({ error: 'Dữ liệu đồng bộ vượt quá 2 MB.' }, 413);
          }
          const parsed = JSON.parse(rawBody) as {
            cards?: unknown;
            progress?: unknown;
          };
          if (!Array.isArray(parsed.cards) || !parsed.progress || typeof parsed.progress !== 'object') {
            return jsonResponse({ error: 'Định dạng dữ liệu cards/progress không hợp lệ.' }, 400);
          }

          const updatedAt = Date.now();
          await env.DB.prepare(
            `INSERT INTO user_sync_state (uid, email, display_name, cards_json, progress_json, updated_at)
             VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT(uid) DO UPDATE SET
               email = excluded.email,
               display_name = excluded.display_name,
               cards_json = excluded.cards_json,
               progress_json = excluded.progress_json,
               updated_at = excluded.updated_at`
          )
            .bind(
              user.uid,
              user.email,
              user.name,
              JSON.stringify(parsed.cards),
              JSON.stringify(parsed.progress),
              updatedAt
            )
            .run();

          return jsonResponse({ ok: true, d1Bound: true, updatedAt }, 200);
        }

        return jsonResponse({ error: 'Method Not Allowed' }, 405);
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : 'Lỗi đọc/ghi Cloudflare D1.' },
          500
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};

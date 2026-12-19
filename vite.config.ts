import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface ProxyTranslatePayload {
  text: string;
  sl: string;
  tl: string;
}

interface GoogleDictEntry {
  pos: string;
  terms: string[];
  backTranslations?: string[];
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

  if (!res.ok) {
    throw new Error(`Upstream HTTP ${res.status}`);
  }

  const data = (await res.json()) as unknown[];
  const sentenceBlocks = Array.isArray(data[0]) ? (data[0] as unknown[][]) : [];

  let translated = '';
  let sourceReading = '';
  let targetReading = '';

  for (const block of sentenceBlocks) {
    if (!Array.isArray(block)) continue;
    if (typeof block[0] === 'string') {
      translated += block[0];
    }
    if (typeof block[2] === 'string' && block[2].trim()) {
      targetReading = block[2].trim();
    }
    if (typeof block[3] === 'string' && block[3].trim()) {
      sourceReading = block[3].trim();
    }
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
      if (terms.length > 0) {
        dictionary.push({ pos, terms, backTranslations });
      }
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

function attachTranslateMiddleware(middlewares: { use: (path: string, fn: (req: IncomingMessage, res: ServerResponse) => void) => void }) {
  middlewares.use('/api/translate', (req, res) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Method Not Allowed' }));
      return;
    }

    let raw = '';
    req.on('data', (chunk: Buffer | string) => {
      raw += String(chunk);
      if (raw.length > 64_000) {
        res.statusCode = 413;
        res.end(JSON.stringify({ error: 'Payload too large' }));
      }
    });

    req.on('end', async () => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      try {
        const body = JSON.parse(raw) as ProxyTranslatePayload;
        const text = (body.text ?? '').trim();
        const sl = body.sl || 'auto';
        const tl = body.tl || 'vi';
        if (!text) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Missing text' }));
          return;
        }
        try {
          const result = await fetchGoogleTranslate(text, sl, tl);
          res.statusCode = 200;
          res.end(JSON.stringify(result));
        } catch {
          const fallback = await fetchMyMemory(text, sl, tl);
          res.statusCode = 200;
          res.end(JSON.stringify(fallback));
        }
      } catch (err) {
        res.statusCode = 502;
        res.end(
          JSON.stringify({
            error: err instanceof Error ? err.message : 'Translation upstream unavailable',
          })
        );
      }
    });
  });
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

function attachTtsMiddleware(middlewares: { use: (path: string, fn: (req: IncomingMessage, res: ServerResponse) => void) => void }) {
  middlewares.use('/api/tts', async (req, res) => {
    if (req.method !== 'GET') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Method Not Allowed' }));
      return;
    }

    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const rawLang = (reqUrl.searchParams.get('lang') || 'vi').toLowerCase();
    const tl = TTS_LANG_MAP[rawLang];
    const text = (reqUrl.searchParams.get('q') || '').trim().slice(0, 220);

    if (!tl || !text) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Invalid lang or missing q' }));
      return;
    }

    try {
      const ttsUrl =
        `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`;
      const upstream = await fetch(ttsUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        signal: AbortSignal.timeout(7000),
      });
      if (!upstream.ok) {
        res.statusCode = 502;
        res.end(JSON.stringify({ error: `TTS HTTP ${upstream.status}` }));
        return;
      }
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.statusCode = 200;
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Content-Length', String(buf.length));
      res.end(buf);
    } catch (err) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'TTS error' }));
    }
  });
}

function translateApiPlugin(): Plugin {
  return {
    name: 'kotobridge-translate-api',
    configureServer(server) {
      attachTranslateMiddleware(server.middlewares);
      attachTtsMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachTranslateMiddleware(server.middlewares);
      attachTtsMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), translateApiPlugin()],
  server: {
    host: true,
    port: 5175,
  },
  preview: {
    host: true,
    port: 4173,
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('firebase')) return 'firebase';
          if (id.includes('node_modules')) return 'vendor';
          if (id.includes('nuanceLexicon') || id.includes('lib/translator')) return 'translator-lexicon';
          if (
            id.includes('englishData') ||
            id.includes('japaneseData') ||
            id.includes('bilingualData') ||
            id.includes('n5BilingualLessons') ||
            id.includes('polyglotStarterLessons')
          ) {
            return 'course-corpus';
          }
          return undefined;
        },
      },
    },
  },
});

interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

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

    return env.ASSETS.fetch(request);
  },
};

import type { LangCode } from '../types/learning';

export const LANG_LOCALE: Record<LangCode, string> = {
  en: 'en-US',
  ja: 'ja-JP',
  zh: 'zh-CN',
  ko: 'ko-KR',
  de: 'de-DE',
  fr: 'fr-FR',
  vi: 'vi-VN',
};

const PREFERRED_KEYWORDS: Record<LangCode, string[]> = {
  en: ['google us english', 'aria', 'samantha', 'natural', 'en-us'],
  ja: ['google 日本語', 'nanami', 'kyoko', 'haruka', 'natural', 'ja-jp'],
  zh: ['xiaoxiao', 'yunxi', 'google 普通话', 'tingting', 'meijia', 'natural', 'zh-cn'],
  ko: ['sunhi', 'injoon', 'google 한국의', 'yuna', 'natural', 'ko-kr'],
  de: ['katja', 'conrad', 'google deutsch', 'anna', 'natural', 'de-de'],
  fr: ['denise', 'henri', 'google français', 'thomas', 'amelie', 'natural', 'fr-fr'],
  vi: ['hoaimy', 'namminh', 'google tiếng việt', 'natural', 'vi-vn'],
};

export interface SpeakOptions {
  /** Called if the browser blocks autoplay before a user gesture. */
  onBlocked?: () => void;
  /** Called on real audio playback progress (0..1) when using MP3 TTS. */
  onProgress?: (ratio: number) => void;
}

let activeAudio: HTMLAudioElement | null = null;
let speakSessionId = 0;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined';
}

function splitSpeechChunks(input: string, maxLen = 165): string[] {
  const clean = input
    .replace(/\s+/g, ' ')
    .replace(/[•·]/g, ', ')
    .replace(/[—–]/g, ', ')
    .trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const parts: string[] = [];
  const sentences = clean.split(/(?<=[.!?;:。！？；：])\s*/);
  let current = '';

  for (const seg of sentences) {
    const piece = seg.trim();
    if (!piece) continue;
    if ((current ? `${current} ${piece}` : piece).length <= maxLen) {
      current = current ? `${current} ${piece}` : piece;
      continue;
    }
    if (current) {
      parts.push(current);
      current = '';
    }
    if (piece.length <= maxLen) {
      current = piece;
    } else {
      const words = piece.split(' ');
      let buf = '';
      for (const w of words) {
        if ((buf ? `${buf} ${w}` : w).length <= maxLen) {
          buf = buf ? `${buf} ${w}` : w;
        } else {
          if (buf) parts.push(buf);
          buf = w.slice(0, maxLen);
        }
      }
      if (buf) current = buf;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function pickVoice(lang: LangCode): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const locale = LANG_LOCALE[lang] ?? LANG_LOCALE.en;
  const target = locale.toLowerCase();
  const prefix = lang.toLowerCase();

  const matching = voices.filter((v) => {
    const vLang = v.lang.toLowerCase().replace('_', '-');
    return vLang === target || vLang.startsWith(`${prefix}-`) || vLang === prefix;
  });
  if (!matching.length) return null;

  const keywords = PREFERRED_KEYWORDS[lang] ?? PREFERRED_KEYWORDS.en;
  for (const kw of keywords) {
    const found = matching.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return matching[0];
}

function speakWithBrowserFallback(
  text: string,
  lang: LangCode,
  rate: number,
  sessionId: number,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    onEnd?.();
    return;
  }
  if (sessionId !== speakSessionId) return;

  const locale = LANG_LOCALE[lang] ?? LANG_LOCALE.en;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale;
  utterance.rate = Math.max(0.5, Math.min(2.0, rate));
  utterance.pitch = 1;

  const voice = pickVoice(lang);
  if (voice) utterance.voice = voice;

  let settled = false;
  const finish = () => {
    if (settled || sessionId !== speakSessionId) return;
    settled = true;
    onEnd?.();
  };
  utterance.onend = finish;
  utterance.onerror = finish;

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    finish();
  }
}

export function stopSpeaking(): void {
  speakSessionId += 1;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      /* ignore */
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
}

export function setSpeechRate(rate: number): void {
  if (activeAudio) {
    activeAudio.playbackRate = Math.max(0.5, Math.min(2.0, rate));
  }
}

/**
 * Dual-engine TTS narrator:
 * 1) Real MP3 stream via `/api/tts` (natural Vietnamese/English/Japanese/CJK voices on every OS/browser).
 * 2) Graceful fallback to `window.speechSynthesis` if offline or upstream fails.
 * Reports `onBlocked` immediately if browser Autoplay Policy stops playback prior to a user click.
 */
export function speak(
  text: string,
  lang: LangCode,
  rate = 0.96,
  onEnd?: () => void,
  opts?: SpeakOptions
): void {
  if (typeof window === 'undefined' || !text.trim()) {
    onEnd?.();
    return;
  }

  stopSpeaking();
  const mySession = speakSessionId;
  const chunks = splitSpeechChunks(text);
  if (chunks.length === 0) {
    onEnd?.();
    return;
  }

  const safeRate = Math.max(0.5, Math.min(2.0, rate));

  const playChunk = (idx: number) => {
    if (mySession !== speakSessionId) return;
    if (idx >= chunks.length) {
      activeAudio = null;
      opts?.onProgress?.(1);
      onEnd?.();
      return;
    }

    const chunk = chunks[idx];
    const audio = new Audio(`/api/tts?lang=${encodeURIComponent(lang)}&q=${encodeURIComponent(chunk)}`);
    audio.preload = 'auto';
    audio.playbackRate = safeRate;
    activeAudio = audio;

    audio.ontimeupdate = () => {
      if (mySession !== speakSessionId) return;
      if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
        const chunkRatio = audio.currentTime / audio.duration;
        opts?.onProgress?.((idx + chunkRatio) / chunks.length);
      }
    };

    audio.onended = () => {
      if (mySession !== speakSessionId) return;
      playChunk(idx + 1);
    };

    audio.onerror = () => {
      if (mySession !== speakSessionId) return;
      activeAudio = null;
      // Fallback to OS speechSynthesis for remaining text
      speakWithBrowserFallback(chunks.slice(idx).join(' '), lang, safeRate, mySession, onEnd);
    };

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err: unknown) => {
        if (mySession !== speakSessionId) return;
        const name = (err as { name?: string })?.name;
        if (name === 'NotAllowedError') {
          activeAudio = null;
          opts?.onBlocked?.();
          return;
        }
        // Network / codec error -> fallback to OS voice
        activeAudio = null;
        speakWithBrowserFallback(chunks.slice(idx).join(' '), lang, safeRate, mySession, onEnd);
      });
    }
  };

  playChunk(0);
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export function startListening(
  lang: LangCode,
  callbacks: {
    onResult: (transcript: string, confidence: number) => void;
    onError: (message: string) => void;
    onEnd: () => void;
  }
): () => void {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    callbacks.onError(
      'Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói. Bạn hãy dùng Chrome hoặc Edge để luyện nói bằng micro.'
    );
    callbacks.onEnd();
    return () => {};
  }

  const recognition = new Ctor();
  recognition.lang = LANG_LOCALE[lang] ?? LANG_LOCALE.en;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    const first = event.results?.[0]?.[0];
    if (first) {
      callbacks.onResult(first.transcript, first.confidence ?? 0.8);
    }
  };

  recognition.onerror = (event) => {
    const map: Record<string, string> = {
      'not-allowed': 'Chưa cấp quyền micro. Hãy cho phép quyền micro trên thanh địa chỉ trình duyệt.',
      'no-speech': 'Không nghe thấy giọng nói. Hãy bấm lại và đọc rõ gần micro.',
      network: 'Cần kết nối mạng để trình duyệt nhận diện giọng nói.',
    };
    callbacks.onError(map[event.error] ?? `Lỗi nhận diện giọng nói (${event.error}).`);
  };

  recognition.onend = () => {
    callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('Không thể khởi động micro lúc này. Hãy thử lại.');
    callbacks.onEnd();
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore stop errors
    }
  };
}

/** Normalize text and compute similarity percentage (0..100) for speaking/dictation checks */
export function scoreTranscript(expected: string, actual: string, lang: LangCode): number {
  const isCharScript = lang === 'ja' || lang === 'zh';
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[.,!?;:'"()「」。、！？・，；：（）¿¡«»\s]+/g, isCharScript ? '' : ' ')
      .trim();

  const a = clean(expected);
  const b = clean(actual);
  if (!a || !b) return 0;
  if (a === b) return 100;

  if (isCharScript) {
    const charsA = [...a];
    const charsB = [...b];
    const matches = charsA.filter((c) => charsB.includes(c)).length;
    return Math.round((matches / Math.max(charsA.length, charsB.length)) * 100);
  }

  const wordsA = a.split(' ');
  const wordsB = b.split(' ');
  const setB = new Set(wordsB);
  const hits = wordsA.filter((w) => setB.has(w)).length;
  return Math.round((hits / Math.max(wordsA.length, wordsB.length)) * 100);
}

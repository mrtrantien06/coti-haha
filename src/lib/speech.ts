import type { LangCode } from '../types/learning';

const LANG_LOCALE: Record<LangCode, string> = {
  en: 'en-US',
  ja: 'ja-JP',
  vi: 'vi-VN',
};

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function pickVoice(lang: LangCode): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const target = LANG_LOCALE[lang].toLowerCase();
  const prefix = lang.toLowerCase();

  const preferredKeywords: Record<LangCode, string[]> = {
    en: ['google us english', 'aria', 'samantha', 'natural', 'en-us'],
    ja: ['google 日本語', 'nanami', 'kyoko', 'haruka', 'natural', 'ja-jp'],
    vi: ['hoaimy', 'namminh', 'google tiếng việt', 'vi-vn'],
  };

  const matching = voices.filter(
    (v) => v.lang.toLowerCase() === target || v.lang.toLowerCase().startsWith(prefix)
  );
  if (!matching.length) return null;

  for (const kw of preferredKeywords[lang]) {
    const found = matching.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return matching[0];
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speak(
  text: string,
  lang: LangCode,
  rate = 0.96,
  onEnd?: () => void
): void {
  if (!isSpeechSupported() || !text.trim()) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = LANG_LOCALE[lang];
  utterance.rate = Math.max(0.5, Math.min(1.5, rate));
  utterance.pitch = 1;

  const voice = pickVoice(lang);
  if (voice) utterance.voice = voice;

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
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
  recognition.lang = LANG_LOCALE[lang];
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
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[.,!?;:'"()「」。、！？・\s]+/g, lang === 'ja' ? '' : ' ')
      .trim();

  const a = clean(expected);
  const b = clean(actual);
  if (!a || !b) return 0;
  if (a === b) return 100;

  if (lang === 'ja') {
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

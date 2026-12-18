import { useEffect, useState, useSyncExternalStore } from 'react';
import { Check, Plus, Snail, Volume2 } from 'lucide-react';
import type { StudyLanguageId, Track } from '../course/types';
import { speak, stopSpeaking, isSpeechSupported } from '../lib/speech';
import { addCard } from '../app/cards';
import type { LangCode, NewFlashcardInput, RubySegment } from '../types/learning';

/* ---------- language & track labels ---------- */

const AUDIO_WHAT_BY_LANG: Record<LangCode, string> = {
  en: 'câu tiếng Anh',
  ja: 'câu tiếng Nhật',
  zh: 'câu tiếng Trung',
  ko: 'câu tiếng Hàn',
  de: 'câu tiếng Đức',
  fr: 'câu tiếng Pháp',
  vi: 'câu tiếng Việt',
};

export const LANG_NAME_VI: Record<LangCode, string> = {
  en: 'Tiếng Anh',
  ja: 'Tiếng Nhật',
  zh: 'Tiếng Trung',
  ko: 'Tiếng Hàn',
  de: 'Tiếng Đức',
  fr: 'Tiếng Pháp',
  vi: 'Tiếng Việt',
};

export function langUpperBadge(lang: LangCode | 'jp'): string {
  switch (lang) {
    case 'en':
      return 'ANH';
    case 'ja':
    case 'jp':
      return 'NHẬT';
    case 'zh':
      return 'TRUNG';
    case 'ko':
      return 'HÀN';
    case 'de':
      return 'ĐỨC';
    case 'fr':
      return 'PHÁP';
    case 'vi':
      return 'VIỆT';
  }
}

export function langTagClass(langOrTrack: StudyLanguageId | Track): string {
  switch (langOrTrack) {
    case 'en':
      return 'tag--en';
    case 'ja':
    case 'jp':
      return 'tag--jp';
    case 'zh':
      return 'tag--amber';
    case 'ko':
      return 'tag--ok';
    case 'de':
      return 'tag--both';
    case 'fr':
      return 'tag--en';
    case 'both':
      return 'tag--both';
  }
}

export function normalizeStudyLang(lang: 'en' | 'jp' | 'ja' | StudyLanguageId): StudyLanguageId {
  return lang === 'jp' ? 'ja' : lang;
}

export function isCjkLang(lang: LangCode | 'jp'): boolean {
  return lang === 'ja' || lang === 'jp' || lang === 'zh' || lang === 'ko';
}

/* ---------- audio ---------- */

let playingKey: string | null = null;
const audioListeners = new Set<() => void>();
const setPlaying = (k: string | null) => {
  playingKey = k;
  audioListeners.forEach((l) => l());
};

function usePlaying(key: string) {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    audioListeners.add(l);
    return () => {
      audioListeners.delete(l);
    };
  }, []);
  return playingKey === key;
}

interface AudioProps {
  text: string;
  lang: LangCode;
  /** Adds a second button that reads at about two-thirds speed. */
  slow?: boolean;
  size?: 'sm' | 'md';
  onPlate?: boolean;
  label?: string;
}

export function Audio({ text, lang, slow = false, size = 'sm', onPlate = false, label }: AudioProps) {
  const normalKey = `${lang}:${text}:n`;
  const slowKey = `${lang}:${text}:s`;
  const normal = usePlaying(normalKey);
  const slowOn = usePlaying(slowKey);
  if (!isSpeechSupported()) return null;

  const play = (key: string, rate: number) => {
    if (playingKey === key) {
      stopSpeaking();
      setPlaying(null);
      return;
    }
    setPlaying(key);
    speak(text, lang, rate, () => {
      if (playingKey === key) setPlaying(null);
    });
  };

  const cls = `icon-btn${size === 'sm' ? ' icon-btn--sm' : ''}${onPlate ? ' icon-btn--on-plate' : ''}`;
  const what = label ?? AUDIO_WHAT_BY_LANG[lang] ?? 'câu';
  return (
    <span className="audio-pair">
      <button
        type="button"
        className={cls}
        data-playing={normal}
        aria-label={`Nghe ${what}`}
        title="Nghe"
        onClick={() => play(normalKey, 0.95)}
      >
        <Volume2 aria-hidden />
      </button>
      {slow && (
        <button
          type="button"
          className={cls}
          data-playing={slowOn}
          aria-label={`Nghe chậm ${what}`}
          title="Nghe chậm"
          onClick={() => play(slowKey, 0.62)}
        >
          <Snail aria-hidden />
        </button>
      )}
    </span>
  );
}

/* ---------- ruby ---------- */

export function Ruby({ segments, fallback }: { segments?: RubySegment[]; fallback: string }) {
  if (!segments?.length) return <>{fallback}</>;
  return (
    <>
      {segments.map((s, i) =>
        s.ruby ? (
          <ruby key={i}>
            {s.surface}
            <rp>(</rp>
            <rt>{s.ruby}</rt>
            <rp>)</rp>
          </ruby>
        ) : (
          <span key={i}>{s.surface}</span>
        )
      )}
    </>
  );
}

/* ---------- add to review ---------- */

export function AddCard({ card, onPlate = false }: { card: NewFlashcardInput; onPlate?: boolean }) {
  const [state, setState] = useState<'idle' | 'done' | 'dup'>('idle');
  const label = state === 'done' ? 'Đã thêm vào thẻ ôn' : state === 'dup' ? 'Đã có trong thẻ ôn' : 'Thêm vào thẻ ôn';
  return (
    <button
      type="button"
      className="text-btn"
      data-state={state === 'idle' ? 'idle' : 'done'}
      style={onPlate ? { color: 'var(--chalk-2)' } : undefined}
      onClick={() => {
        if (state !== 'idle') return;
        setState(addCard(card) ? 'done' : 'dup');
      }}
      aria-live="polite"
    >
      {state === 'idle' ? <Plus aria-hidden /> : <Check aria-hidden />}
      {label}
    </button>
  );
}

/* ---------- small helpers ---------- */

export function trackLabel(t: Track): string {
  switch (t) {
    case 'en':
      return 'Tiếng Anh';
    case 'jp':
      return 'Tiếng Nhật';
    case 'both':
      return 'Song ngữ';
    case 'zh':
      return 'Tiếng Trung';
    case 'ko':
      return 'Tiếng Hàn';
    case 'de':
      return 'Tiếng Đức';
    case 'fr':
      return 'Tiếng Pháp';
  }
}

export function formatMinutes(total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} phút`;
  return m ? `${h} giờ ${m} phút` : `${h} giờ`;
}

export function highlight(text: string, phrase?: string) {
  if (!phrase) return text;
  const i = text.toLowerCase().indexOf(phrase.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <span className="mark">{text.slice(i, i + phrase.length)}</span>
      {text.slice(i + phrase.length)}
    </>
  );
}

/** True while the media query matches; follows changes such as rotating a phone. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', notify);
      return () => mq.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

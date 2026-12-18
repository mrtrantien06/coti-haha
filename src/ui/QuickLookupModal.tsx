import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { enterGuestWorkspace } from '../app/auth';
import { usePreferences } from '../app/preferences';
import { href } from '../app/router';
import { LANGUAGE_BY_ID } from '../course/languages';
import {
  SAMPLE_TRANSLATION_PHRASES,
  translateWithNuance,
  type RichTranslationResult,
} from '../lib/translator';
import { AddCard, Audio, LANG_NAME_VI, isCjkLang } from './primitives';

let lookupOpenState = false;
const lookupListeners = new Set<() => void>();

function notifyLookup() {
  lookupListeners.forEach((fn) => fn());
}

export function openQuickLookup() {
  lookupOpenState = true;
  notifyLookup();
}

export function closeQuickLookup() {
  lookupOpenState = false;
  notifyLookup();
}

export function toggleQuickLookup() {
  lookupOpenState = !lookupOpenState;
  notifyLookup();
}

function useLookupOpen(): boolean {
  return useSyncExternalStore(
    (fn) => {
      lookupListeners.add(fn);
      return () => lookupListeners.delete(fn);
    },
    () => lookupOpenState,
    () => false
  );
}

export function QuickLookupModal() {
  const open = useLookupOpen();
  const prefs = usePreferences();
  const reduceMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RichTranslationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const sampleChips = useMemo(() => {
    const activeSet = new Set<string>(prefs.activeLanguages);
    const matched = SAMPLE_TRANSLATION_PHRASES.filter((s) => activeSet.has(s.lang));
    return (matched.length > 0 ? matched : SAMPLE_TRANSLATION_PHRASES).slice(0, 6);
  }, [prefs.activeLanguages]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeQuickLookup();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const runLookup = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await translateWithNuance(trimmed, 'auto', prefs.activeLanguages);
      setResult(res);
    } catch {
      setErrorMsg('Không thể tra câu này lúc này. Vui lòng thử lại hoặc mở trang Dịch sát nghĩa.');
    } finally {
      setBusy(false);
    }
  };

  const firstTrap = result?.traps[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="lang-modal-backdrop"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeQuickLookup();
          }}
        >
          <motion.section
            className="lang-modal"
            style={{ width: 'min(640px, 100%)' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-lookup-title"
            initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.985 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: 'spring', bounce: 0.1, duration: 0.24 }
            }
          >
            <header className="lang-modal__head" style={{ alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Search aria-hidden width={18} height={18} style={{ color: 'var(--ink)' }} />
                <div>
                  <h2 id="quick-lookup-title" style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
                    Tra nhanh từ điển và bẫy nghĩa
                  </h2>
                  <p className="muted" style={{ margin: 0, fontSize: '0.8125rem' }}>
                    Phím tắt Ctrl+K hoặc Command+K ở mọi trang
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label="Đóng cửa sổ tra nhanh"
                onClick={closeQuickLookup}
              >
                <X aria-hidden width={16} height={16} />
              </button>
            </header>

            <div className="lang-modal__body" style={{ gap: 14 }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runLookup(query);
                }}
                style={{ display: 'flex', gap: 8 }}
              >
                <label htmlFor="quick-lookup-input" className="sr-only">
                  Gõ từ, cụm từ hoặc câu cần tra sát nghĩa
                </label>
                <input
                  id="quick-lookup-input"
                  ref={inputRef}
                  className="input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Gõ từ, cụm từ hoặc câu cần tra sát nghĩa..."
                />
                <button type="submit" className="btn btn--primary" disabled={busy || !query.trim()}>
                  {busy ? 'Đang tra...' : 'Tra nghĩa'}
                </button>
              </form>

              {!result && !busy && !errorMsg && (
                <div>
                  <div className="muted" style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 8 }}>
                    Hoặc bấm nhanh một mẫu câu hay gặp:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {sampleChips.map((chip) => (
                      <button
                        key={chip.text}
                        type="button"
                        className="welcome-lang-tab"
                        style={{
                          border: '1px solid var(--rule-strong)',
                          borderRadius: 'var(--r-sm)',
                        }}
                        onClick={() => void runLookup(chip.text)}
                      >
                        <span className={isCjkLang(chip.lang) ? 'jp' : undefined}>{chip.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="margin-callout margin-callout--red" role="alert">
                  <span className="margin-callout__label">Không thể tra cứu</span>
                  <p className="margin-callout__text">{errorMsg}</p>
                </div>
              )}

              {result && (
                <div className="desk-sheet" style={{ display: 'grid', gap: 12, padding: 16 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ minWidth: 0 }}>
                      <div className="muted" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                        {LANG_NAME_VI[result.sourceLang]}
                      </div>
                      <div
                        className={isCjkLang(result.sourceLang) ? 'jp' : undefined}
                        lang={result.sourceLang}
                        style={{ fontSize: '1.1875rem', fontWeight: 700, lineHeight: 1.4 }}
                      >
                        {result.sourceText}
                      </div>
                      {result.sourceReading && (
                        <div
                          className={result.sourceLang === 'en' ? 'ipa' : 'muted romaji-aid'}
                          style={{ fontSize: '0.84rem', marginTop: 2 }}
                        >
                          {result.sourceReading}
                        </div>
                      )}
                    </div>
                    <Audio text={result.sourceText} lang={result.sourceLang} slow />
                  </div>

                  <div className="margin-callout margin-callout--ok">
                    <span className="margin-callout__label">Nghĩa Tiếng Việt chuẩn ngữ cảnh</span>
                    <p className="margin-callout__text" style={{ fontWeight: 600 }}>
                      {result.viNatural}
                    </p>
                  </div>

                  {(firstTrap || result.viLiteral) && (
                    <div className="margin-callout margin-callout--red">
                      <span className="margin-callout__label">
                        {firstTrap ? `Bẫy dịch từng chữ: ${firstTrap.title}` : 'Bẫy dịch từng chữ'}
                      </span>
                      <p className="margin-callout__text">
                        {firstTrap ? `${firstTrap.wrongIdea}: ${firstTrap.explanation}` : result.viLiteral}
                      </p>
                    </div>
                  )}

                  {result.altText && result.altText !== result.sourceText && (
                    <div
                      style={{
                        paddingTop: 10,
                        borderTop: '1px solid var(--rule)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <div>
                        <span className="muted" style={{ fontSize: '0.8125rem' }}>
                          Đối chiếu {LANGUAGE_BY_ID[result.altLang].nameVi}:{' '}
                        </span>
                        <strong
                          lang={result.altLang}
                          className={isCjkLang(result.altLang) ? 'jp' : undefined}
                        >
                          {result.altText}
                        </strong>
                        {result.altReading && (
                          <span className={result.altLang === 'en' ? 'ipa' : 'muted romaji-aid'} style={{ marginLeft: 6, fontSize: '0.8125rem' }}>
                            ({result.altReading})
                          </span>
                        )}
                      </div>
                      <Audio text={result.altText} lang={result.altLang} slow />
                    </div>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <AddCard
                      card={{
                        type: firstTrap ? 'trap' : result.sourceLang === 'ja' ? 'ja' : result.sourceLang === 'en' ? 'en' : 'bilingual',
                        front: result.sourceText,
                        frontReading: result.sourceReading,
                        frontLang: result.sourceLang,
                        backVi: result.viNatural,
                        nuanceNote: firstTrap?.explanation,
                        source: 'Tra nhanh (Ctrl+K)',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <footer className="lang-modal__foot">
              <span className="muted" style={{ fontSize: '0.8125rem' }}>
                Hỗ trợ Anh, Nhật, Trung, Hàn, Đức, Pháp, Việt
              </span>
              <a
                className="text-btn"
                href={href({ name: 'translate', text: query.trim() || result?.sourceText })}
                onClick={() => {
                  enterGuestWorkspace();
                  closeQuickLookup();
                }}
              >
                Mở toàn trang Dịch sát nghĩa
              </a>
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

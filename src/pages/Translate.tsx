import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Globe2,
  History,
  Languages,
  Sparkles,
  Trash2,
  TriangleAlert,
  Volume2,
} from 'lucide-react';
import { usePreferences } from '../app/preferences';
import {
  LANGUAGE_BY_ID,
  formatActiveLanguagesLabel,
} from '../course/languages';
import {
  SAMPLE_TRANSLATION_PHRASES,
  detectLanguage,
  loadTranslationHistory,
  removeTranslationHistoryItem,
  saveTranslationHistoryItem,
  translateWithNuance,
  type RichTranslationResult,
  type TranslationHistoryItem,
} from '../lib/translator';
import { speak } from '../lib/speech';
import type { LangCode, StudyLanguageId } from '../types/learning';
import { openLanguageSwitcher } from '../ui/LanguageSwitcherModal';
import { SpringTabs } from '../ui/SpringTabs';
import {
  AddCard,
  Audio,
  LANG_NAME_VI,
  Ruby,
  isCjkLang,
  langTagClass,
} from '../ui/primitives';

type SourceChoice = 'auto' | LangCode;

const SOURCE_TABS: readonly { id: SourceChoice; label: string }[] = [
  { id: 'auto', label: 'Tự nhận diện' },
  { id: 'en', label: 'Anh' },
  { id: 'ja', label: 'Nhật' },
  { id: 'zh', label: 'Trung' },
  { id: 'ko', label: 'Hàn' },
  { id: 'de', label: 'Đức' },
  { id: 'fr', label: 'Pháp' },
  { id: 'vi', label: 'Việt' },
];

interface PolySample {
  id: string;
  lang: StudyLanguageId;
  label: string;
  text: string;
}

const POLYGLOT_SAMPLES: readonly PolySample[] = [
  {
    id: 'en-used-to',
    lang: 'en',
    label: 'Bẫy be used to V-ing',
    text: 'I am used to waking up early now.',
  },
  {
    id: 'en-day-off',
    lang: 'en',
    label: 'Cụm take the day off',
    text: 'I need to take the day off tomorrow.',
  },
  {
    id: 'ja-daijoubu',
    lang: 'ja',
    label: 'Bẫy 大丈夫です ở thu ngân',
    text: '袋は大丈夫です。',
  },
  {
    id: 'ja-kekkon',
    lang: 'ja',
    label: 'Trạng thái 〜ています',
    text: '姉は東京に住んでいます。',
  },
  {
    id: 'zh-zou',
    lang: 'zh',
    label: 'Bẫy Hán Việt 走 & 意思',
    text: '这个词是什么意思？',
  },
  {
    id: 'ko-polite',
    lang: 'ko',
    label: 'Khung S–O–V & đuôi lịch sự Hàn',
    text: '저는 매일 아침 커피를 마셔요.',
  },
  {
    id: 'de-bekommen',
    lang: 'de',
    label: 'Bẫy bekommen ≠ become',
    text: 'Ich bekomme heute eine Nachricht.',
  },
  {
    id: 'fr-librairie',
    lang: 'fr',
    label: 'Bẫy librairie ≠ library',
    text: 'J’achète un livre à la librairie.',
  },
];

export function TranslatePage({ initial }: { initial?: string }) {
  const prefs = usePreferences();
  const activeModeLabel = formatActiveLanguagesLabel(
    prefs.activeLanguages,
    prefs.studyMode
  );

  const relevantSamples = useMemo(() => {
    const activeMatched = POLYGLOT_SAMPLES.filter((s) =>
      prefs.activeLanguages.includes(s.lang)
    );
    if (
      prefs.activeLanguages.includes('en') &&
      prefs.activeLanguages.includes('ja') &&
      prefs.activeLanguages.length === 2
    ) {
      return SAMPLE_TRANSLATION_PHRASES.slice(0, 8);
    }
    if (activeMatched.length >= 4) {
      return activeMatched.slice(0, 8);
    }
    const enFallback = SAMPLE_TRANSLATION_PHRASES.filter((s) =>
      prefs.activeLanguages.includes('en') ? !/[ぁ-んァ-ン一-龯]/.test(s.text) : true
    );
    const merged = [
      ...activeMatched,
      ...enFallback.filter((f) => !activeMatched.some((a) => a.text === f.text)),
    ];
    return merged.slice(0, 8);
  }, [prefs.activeLanguages]);

  const defaultSeed =
    initial ??
    relevantSamples[0]?.text ??
    'I am used to waking up early now.';

  const [text, setText] = useState(defaultSeed);
  const [source, setSource] = useState<SourceChoice>('auto');
  const [result, setResult] = useState<RichTranslationResult | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [isDemo, setIsDemo] = useState(!initial);
  const [history, setHistory] = useState<TranslationHistoryItem[]>(() => loadTranslationHistory());
  const reqId = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const run = async (value = text, lang = source, recordHistory = true) => {
    const v = value.trim();
    if (!v) return;
    const id = ++reqId.current;
    setStatus('loading');
    try {
      const r = await translateWithNuance(v, lang, prefs.activeLanguages);
      if (id !== reqId.current) return;
      setResult(r);
      setStatus('idle');
      if (recordHistory) {
        setHistory(saveTranslationHistoryItem(r));
      }
    } catch {
      if (id !== reqId.current) return;
      setStatus('error');
    }
  };

  useEffect(() => {
    if (initial) {
      setIsDemo(false);
      setText(initial);
      void run(initial, 'auto', true);
    } else if (isDemo) {
      const nextSeed = relevantSamples[0]?.text ?? defaultSeed;
      setText(nextSeed);
      void run(nextSeed, 'auto', false);
    } else if (text.trim()) {
      void run(text, source, false);
    }
  }, [initial, prefs.studyMode, prefs.activeLanguages.join(',')]);

  const detected = text.trim() ? detectLanguage(text.trim()) : null;

  return (
    <div className="trans-studio">
      <div className="page-head">
        <div>
          <h1 className="page-title">
            {prefs.studyMode === 'single'
              ? `Dịch ${LANGUAGE_BY_ID[prefs.activeLanguages[0]].nameVi} chuẩn sát nghĩa`
              : 'Dịch chuẩn sát nghĩa đa ngôn ngữ'}
          </h1>
          <p className="page-sub">
            Đặt <strong>Nghĩa Tiếng Việt chuẩn ngữ cảnh</strong> cạnh <strong>Bẫy dịch từng chữ</strong> theo đúng chế
            độ <strong>{activeModeLabel}</strong> (hỗ trợ Anh, Nhật, Trung, Hàn, Đức, Pháp, Việt).
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <SpringTabs
            options={SOURCE_TABS}
            value={source}
            onChange={(next) => {
              setSource(next);
              if (text.trim()) void run(text, next, !isDemo);
            }}
            ariaLabel="Chọn ngôn ngữ gốc"
            size="sm"
          />
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={openLanguageSwitcher}
          >
            <Globe2 aria-hidden /> Đổi ngôn ngữ đích
          </button>
        </div>
      </div>

      {/* ZONE 1: COMPOSER + VISUAL TRAP SAMPLES */}
      <div className="trans-composer">
        <section className="card" aria-labelledby="src-label">
          <div className="card__head" style={{ marginBottom: 10 }}>
            <label id="src-label" htmlFor="src" className="section-title" style={{ cursor: 'pointer' }}>
              Nhập câu cần dịch & mổ xẻ ngữ pháp
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
              {isDemo && <span className="tag tag--amber">Ví dụ minh hoạ sẵn</span>}
              {detected && (
                <span className="tag tag--both">
                  {source === 'auto'
                    ? `Tự nhận: ${LANG_NAME_VI[detected]}`
                    : LANG_NAME_VI[source]}
                </span>
              )}
            </div>
          </div>

          <textarea
            ref={textareaRef}
            id="src"
            className="textarea"
            value={text}
            placeholder="Gõ câu Anh, Nhật, Trung, Hàn, Đức, Pháp hoặc Tiếng Việt vào đây…"
            onChange={(e) => {
              setIsDemo(false);
              setText(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                setIsDemo(false);
                void run(text, source, true);
              }
            }}
          />

          <div
            style={{
              marginTop: 12,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => {
                setIsDemo(false);
                setText('');
                textareaRef.current?.focus();
              }}
            >
              <Eraser aria-hidden /> Xoá nhập mới
            </button>

            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setIsDemo(false);
                void run(text, source, true);
              }}
              disabled={!text.trim() || status === 'loading'}
            >
              <Languages aria-hidden />
              {status === 'loading' ? 'Đang phân tích…' : 'Dịch sát nghĩa'}
            </button>
          </div>
        </section>

        <section className="card" aria-labelledby="sample-traps-h">
          <div className="card__head" style={{ marginBottom: 10 }}>
            <h2 id="sample-traps-h" className="section-title">
              Mẫu câu hay bị hiểu ngược nghĩa
            </h2>
            <span className="muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
              Bấm để soi ngay
            </span>
          </div>
          <div className="sample-cards">
            {relevantSamples.map((s) => {
              const active = text.trim() === s.text.trim();
              return (
                <button
                  key={s.id}
                  type="button"
                  className="sample-card"
                  data-active={active}
                  onClick={() => {
                    setIsDemo(false);
                    setText(s.text);
                    setSource('auto');
                    void run(s.text, 'auto', true);
                  }}
                >
                  <span className="sample-card__title">{s.label}</span>
                  <span className="sample-card__phrase">{s.text}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* LOADING & ERROR STATES */}
      {status === 'loading' && (
        <div className="card" style={{ display: 'grid', gap: 12 }}>
          <div className="skeleton" style={{ height: 34, width: '65%' }} />
          <div className="skeleton" style={{ height: 84, width: '100%' }} />
        </div>
      )}

      {status === 'error' && (
        <p className="error-note">
          Không kết nối được dịch trực tuyến lúc này. Kiểm tra mạng rồi bấm Dịch sát nghĩa lần nữa (các câu mẫu có bẫy
          nghĩa vẫn tra cứu được ngoại tuyến).
        </p>
      )}

      {/* ZONES 2, 3, 4: LANGUAGE-SCOPED RESULT STUDIO */}
      {status === 'idle' && result && (
        <ResultStudio
          key={`${result.sourceLang}:${result.sourceText}:${prefs.studyMode}:${prefs.activeLanguages.join(',')}`}
          r={result}
        />
      )}

      {history.length > 0 && (
        <section className="card" aria-labelledby="hist">
          <h2 id="hist" className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <History aria-hidden width={18} height={18} /> Lịch sử câu bạn đã tra ({history.length})
          </h2>
          <ul className="history">
            {history.slice(0, 6).map((h) => (
              <li key={h.id}>
                <button
                  type="button"
                  className="history__open"
                  onClick={() => {
                    setIsDemo(false);
                    setText(h.result.sourceText);
                    void run(h.result.sourceText, h.result.sourceLang, false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <span className="history__src">{h.result.sourceText}</span>
                  <span className="history__vi">{h.result.viNatural}</span>
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--sm"
                  aria-label={`Xoá "${h.result.sourceText}" khỏi lịch sử`}
                  onClick={() => setHistory(removeTranslationHistoryItem(h.id))}
                >
                  <Trash2 aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

interface TargetPaneData {
  lang: StudyLanguageId;
  sentence: string;
  reading?: string;
  useSourceFurigana?: boolean;
}

function ResultStudio({ r }: { r: RichTranslationResult }) {
  const prefs = usePreferences();
  const srcLang = r.sourceLang;
  const hasTrap =
    r.traps.length > 0 ||
    Boolean(r.viLiteral && r.viLiteral !== r.viNatural && srcLang !== 'vi');

  // Build language panes strictly honoring single vs bilingual/multi-language mode!
  const panes = useMemo<TargetPaneData[]>(() => {
    const map = new Map<StudyLanguageId, TargetPaneData>();

    if (srcLang !== 'vi') {
      map.set(srcLang, {
        lang: srcLang,
        sentence: r.sourceText,
        reading: r.sourceReading,
        useSourceFurigana: srcLang === 'ja',
      });
    }
    if (r.altLang && (r.altText || !map.has(r.altLang))) {
      map.set(r.altLang, {
        lang: r.altLang,
        sentence: r.altText,
        reading: r.altReading,
      });
    }
    const secondLang: StudyLanguageId | undefined =
      r.secondAltLang ??
      (r.secondAltText && !map.has('ja') ? 'ja' : undefined);
    if (secondLang && r.secondAltText && !map.has(secondLang)) {
      map.set(secondLang, {
        lang: secondLang,
        sentence: r.secondAltText,
        reading: r.secondAltReading,
      });
    }

    if (prefs.studyMode === 'single') {
      const onlyLang = prefs.activeLanguages[0] ?? 'en';
      if (srcLang !== 'vi' && srcLang !== onlyLang) {
        // User typed a sentence in another foreign language: show source + their single study language
        return [map.get(srcLang), map.get(onlyLang)].filter(
          (p): p is TargetPaneData => Boolean(p)
        );
      }
      const singlePane = map.get(onlyLang);
      return singlePane ? [singlePane] : [...map.values()].slice(0, 1);
    }

    // Bilingual / Multi-language mode: prioritize user's activeLanguages + sourceLang
    const ordered: TargetPaneData[] = [];
    if (srcLang !== 'vi' && map.has(srcLang)) {
      ordered.push(map.get(srcLang)!);
    }
    for (const id of prefs.activeLanguages) {
      const p = map.get(id);
      if (p && !ordered.some((o) => o.lang === id)) {
        ordered.push(p);
      }
    }
    if (ordered.length === 0) {
      return [...map.values()];
    }
    return ordered;
  }, [
    prefs.activeLanguages,
    prefs.studyMode,
    r.altLang,
    r.altReading,
    r.altText,
    r.secondAltLang,
    r.secondAltReading,
    r.secondAltText,
    r.sourceReading,
    r.sourceText,
    srcLang,
  ]);

  const primaryForeignPane = panes.find((p) => Boolean(p.sentence)) ?? panes[0];
  const cardFrontLang: StudyLanguageId =
    srcLang !== 'vi' ? srcLang : primaryForeignPane?.lang ?? 'en';
  const cardFrontText =
    srcLang !== 'vi' ? r.sourceText : primaryForeignPane?.sentence || r.sourceText;
  const cardFrontReading =
    srcLang !== 'vi' ? r.sourceReading : primaryForeignPane?.reading;

  const providerLabel =
    r.provider === 'offline-curated'
      ? 'Từ điển bẫy nghĩa biên soạn chuẩn'
      : r.provider === 'hybrid'
        ? 'Dịch thông minh + Bộ lọc bẫy nghĩa'
        : 'Dịch trực tuyến';

  return (
    <div className="blur-swap" style={{ display: 'grid', gap: 16 }}>
      {/* ZONE 2: HERO VERDICT — NATURAL VIETNAMESE VS LITERAL TRAP */}
      <div className="trans-verdict">
        <section className="verdict-card verdict-card--natural" aria-label="Nghĩa Tiếng Việt chuẩn">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.78rem',
                fontWeight: 800,
                color: 'var(--ok)',
              }}
            >
              <CheckCircle2 aria-hidden width={16} height={16} />
              {srcLang === 'vi' ? 'Ý GỐC TIẾNG VIỆT CỦA BẠN' : 'NGHĨA TIẾNG VIỆT CHUẨN SÁT NGỮ CẢNH'}
            </span>
            <span className="tag tag--amber">
              <Sparkles aria-hidden width={12} height={12} /> {providerLabel}
            </span>
          </div>

          <p
            style={{
              margin: '10px 0 14px',
              fontSize: '1.5rem',
              fontWeight: 800,
              lineHeight: 1.3,
              color: 'var(--ink)',
            }}
          >
            {srcLang === 'vi' ? r.sourceText : r.viNatural}
          </p>

          <AddCard
            card={{
              type: cardFrontLang === 'ja' ? 'jp' : cardFrontLang,
              front: cardFrontText,
              frontReading: cardFrontReading,
              frontLang: cardFrontLang,
              backVi: srcLang === 'vi' ? r.sourceText : r.viNatural,
              nuanceNote: r.traps[0]?.explanation ?? r.grammarNotes[0],
              source: 'Dịch chuẩn sát nghĩa',
            }}
          />
        </section>

        {hasTrap ? (
          <section className="verdict-card verdict-card--trap" aria-label="Cảnh báo dịch từng chữ sai nghĩa">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.78rem',
                fontWeight: 800,
                color: 'var(--red)',
              }}
            >
              <TriangleAlert aria-hidden width={16} height={16} />
              CHỖ NGƯỜI VIỆT DỄ HIỂU SAI (TRÁNH DỊCH TỪNG CHỮ)
            </div>

            {r.traps[0] ? (
              <>
                <p style={{ margin: '8px 0 4px', fontWeight: 700, fontSize: '0.95rem' }}>
                  {r.traps[0].title}
                </p>
                <p style={{ margin: '0 0 6px', fontSize: '0.9375rem' }}>
                  <span className="struck">{r.traps[0].wrongIdea}</span>
                </p>
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--ink-2)' }}>
                  {r.traps[0].explanation}
                </p>
              </>
            ) : (
              r.viLiteral && (
                <>
                  <p style={{ margin: '10px 0 6px', fontSize: '1.0625rem' }}>
                    <span className="struck">{r.viLiteral}</span>
                  </p>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--ink-2)' }}>
                    Ghép nghĩa từng từ rời rạc sẽ làm câu bị lệch nghĩa hoặc rất gượng trong Tiếng Việt.
                  </p>
                </>
              )
            )}
          </section>
        ) : (
          <section className="verdict-card verdict-card--neutral" aria-label="Điểm ngữ pháp cần lưu ý">
            <div className="section-title" style={{ fontSize: '0.9375rem', marginBottom: 8 }}>
              Ghi chú khung câu & từ loại
            </div>
            {r.grammarNotes.length > 0 ? (
              <ul className="dot-list" style={{ fontSize: '0.875rem' }}>
                {r.grammarNotes.slice(0, 3).map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            ) : (
              <p className="muted" style={{ margin: 0, fontSize: '0.875rem' }}>
                Câu này không chứa bẫy đa nghĩa phức tạp. Hãy bấm biểu tượng loa bên dưới để nghe chậm 0.6× và nhại theo
                đúng trật tự câu.
              </p>
            )}
          </section>
        )}
      </div>

      {/* ZONE 3: SCOPED TARGET LANGUAGE PANES (1 PANE IN SINGLE MODE, PARALLEL IN BILINGUAL) */}
      <div className={`trans-dual${panes.length <= 1 ? ' trans-dual--single' : ''}`}>
        {panes.map((pane) => {
          const cfg = LANGUAGE_BY_ID[pane.lang];
          const cjk = isCjkLang(pane.lang);
          return (
            <section
              key={pane.lang}
              className="lang-pane"
              aria-label={`Câu ${cfg.nameVi} tương ứng`}
            >
              <div className="lang-pane__head">
                <span className={`tag ${langTagClass(pane.lang)}`}>
                  {cfg.nameVi}: {cfg.syntaxOrder}
                </span>
                {pane.sentence && <Audio text={pane.sentence} lang={pane.lang} slow />}
              </div>
              <p
                className={`lang-pane__sentence${cjk ? ' jp' : ''}`}
                lang={pane.lang}
              >
                {pane.useSourceFurigana ? (
                  <Ruby segments={r.sourceFurigana} fallback={pane.sentence} />
                ) : (
                  pane.sentence || '—'
                )}
              </p>
              {pane.reading && (
                <p
                  className={pane.lang === 'ja' ? 'muted romaji-aid' : 'ipa'}
                  style={{ margin: 0, fontSize: '0.9rem' }}
                >
                  {pane.reading}
                </p>
              )}
            </section>
          );
        })}
      </div>

      {/* ZONE 4: WORD-BY-WORD & PARTICLE DISSECTION */}
      {(r.tokens.length > 0 || r.grammarNotes.length > 0 || r.dictionary.length > 0) && (
        <section className="card" aria-label="Bóc tách từng từ và ngữ pháp">
          {r.tokens.length > 0 && (
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <h2 className="section-title">Bóc tách từng thành phần trong câu</h2>
                <span className="muted" style={{ fontSize: '0.78rem' }}>
                  Bấm vào từng ô để nghe phát âm lẻ
                </span>
              </div>
              <div className="token-strip">
                {r.tokens.map((tok, idx) => {
                  const speakLang = srcLang === 'vi' ? r.altLang : srcLang;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className="token-chip"
                      title={tok.nuance ?? `Nghe: ${tok.surface}`}
                      onClick={() => speak(tok.surface, speakLang, 0.88)}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                        <span
                          lang={srcLang !== 'vi' ? srcLang : undefined}
                          className={isCjkLang(srcLang) ? 'jp' : undefined}
                        >
                          {tok.surface}
                        </span>
                        <Volume2 aria-hidden width={12} height={12} style={{ color: 'var(--cobalt)' }} />
                      </span>
                      {tok.reading && (
                        <small className={srcLang === 'ja' ? 'muted romaji-aid' : 'ipa'}>
                          {tok.reading}
                        </small>
                      )}
                      <small style={{ color: 'var(--ok)', fontWeight: 700 }}>{tok.glossVi}</small>
                      {tok.role && <small>{tok.role}</small>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(r.grammarNotes.length > 0 || r.dictionary.length > 0) && (
            <div
              style={{
                marginTop: r.tokens.length ? 16 : 0,
                paddingTop: r.tokens.length ? 16 : 0,
                borderTop: r.tokens.length ? '1px solid var(--rule)' : undefined,
                display: 'grid',
                gap: 12,
              }}
            >
              {r.grammarNotes.length > 0 && (
                <div>
                  <h3 className="section-title" style={{ fontSize: '0.9375rem' }}>
                    Phân tích cấu trúc ngữ pháp
                  </h3>
                  <ul className="dot-list" style={{ fontSize: '0.9rem' }}>
                    {r.grammarNotes.map((g, i) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ul>
                </div>
              )}

              {r.dictionary.length > 0 && (
                <div>
                  <h3 className="section-title" style={{ fontSize: '0.9375rem', marginBottom: 6 }}>
                    Các nghĩa khác theo từ loại
                  </h3>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {r.dictionary.slice(0, 4).map((d, i) => (
                      <div key={i} style={{ fontSize: '0.875rem' }}>
                        <span className="tag" style={{ marginRight: 8 }}>
                          {d.pos}
                        </span>
                        {d.terms.slice(0, 6).join(', ')}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Ear, Globe2, Lightbulb, RotateCcw, Volume2 } from 'lucide-react';
import { usePreferences } from '../app/preferences';
import { useProgress } from '../app/progress';
import type { ScriptTab } from '../app/router';
import {
  LANGUAGE_BY_ID,
  POLYGLOT_PHONETICS_BOARDS,
  type PolyglotPhoneticsBoard,
  type PolyglotPhoneticsItem,
} from '../course/languages';
import type { StudyLanguageId } from '../course/types';
import {
  IPA_CONSONANTS,
  IPA_DIPHTHONGS,
  IPA_VOWELS,
  MINIMAL_PAIRS,
  type IpaSound,
} from '../data/englishData';
import { DAKUTEN_ROWS, HIRAGANA_ROWS, KATAKANA_ROWS, YOON_ROWS } from '../data/japaneseData';
import { speak } from '../lib/speech';
import { KanaChart, KanaDetail, KanaQuickQuiz, fromKanaRows, type KanaInfo } from '../ui/Kana';
import { openLanguageSwitcher } from '../ui/LanguageSwitcherModal';
import { SpringTabs, type SpringTabOption } from '../ui/SpringTabs';
import { AddCard, Audio, isCjkLang, langTagClass } from '../ui/primitives';

const ALL_LANG_IDS: readonly StudyLanguageId[] = ['en', 'ja', 'zh', 'ko', 'de', 'fr'];

function buildScriptTabs(langs: readonly StudyLanguageId[]): SpringTabOption<ScriptTab>[] {
  const tabs: SpringTabOption<ScriptTab>[] = [];
  for (const id of langs) {
    if (id === 'en') {
      tabs.push({ id: 'en', label: '44 Âm IPA Tiếng Anh', href: '#/am-va-chu/en' });
    } else if (id === 'ja') {
      tabs.push(
        { id: 'hiragana', label: 'Hiragana từ số 0', href: '#/am-va-chu/hiragana' },
        { id: 'katakana', label: 'Katakana & Từ mượn', href: '#/am-va-chu/katakana' }
      );
    } else if (id === 'zh') {
      tabs.push({ id: 'zh', label: 'Tiếng Trung · Pinyin & Thanh', href: '#/am-va-chu/zh' });
    } else if (id === 'ko') {
      tabs.push({ id: 'ko', label: 'Tiếng Hàn · Hangul', href: '#/am-va-chu/ko' });
    } else if (id === 'de') {
      tabs.push({ id: 'de', label: 'Tiếng Đức · Umlaut', href: '#/am-va-chu/de' });
    } else if (id === 'fr') {
      tabs.push({ id: 'fr', label: 'Tiếng Pháp · Âm mũi & Liaison', href: '#/am-va-chu/fr' });
    }
  }
  return tabs;
}

export function ScriptsPage({ tab }: { tab?: ScriptTab }) {
  const prefs = usePreferences();
  const [showAllLangs, setShowAllLangs] = useState(false);
  const detailRef = useRef<HTMLElement>(null);

  const visibleLangs = showAllLangs ? ALL_LANG_IDS : prefs.activeLanguages;
  const tabs = useMemo(() => buildScriptTabs(visibleLangs), [visibleLangs]);

  const activeTab: ScriptTab =
    tab && tabs.some((t) => t.id === tab)
      ? tab
      : tabs[0]?.id ?? 'en';

  const reveal = () => {
    if (window.matchMedia('(max-width: 960px)').matches) {
      requestAnimationFrame(() =>
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      );
    }
  };

  const pageHeading =
    prefs.studyMode === 'single' && !showAllLangs
      ? `Bảng âm & Chữ gốc ${LANGUAGE_BY_ID[prefs.activeLanguages[0]].nameVi}`
      : 'Bảng Âm Chuẩn & Hệ Thống Chữ Gốc';

  const polyBoard =
    activeTab !== 'en' && activeTab !== 'hiragana' && activeTab !== 'katakana'
      ? POLYGLOT_PHONETICS_BOARDS[activeTab]
      : undefined;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">{pageHeading}</h1>
          <p className="page-sub">
            Chạm vào từng âm hoặc chữ cái để nghe mẫu tốc độ thường / chậm 0.6×, xem mẹo đặt môi lưỡi và lưu trực tiếp
            vào hộp thẻ ôn SM-2.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          {prefs.activeLanguages.length < 6 && (
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              aria-pressed={showAllLangs}
              onClick={() => setShowAllLangs((v) => !v)}
            >
              {showAllLangs ? 'Chỉ hiện ngôn ngữ đang học' : 'Xem tất cả 6 ngôn ngữ'}
            </button>
          )}
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={openLanguageSwitcher}
          >
            <Globe2 aria-hidden /> Đổi chế độ học
          </button>
        </div>
      </div>

      {tabs.length > 1 && (
        <div style={{ marginBottom: 20 }}>
          <SpringTabs
            options={tabs}
            value={activeTab}
            ariaLabel="Chọn bảng âm hoặc bảng chữ"
            size="sm"
          />
        </div>
      )}

      {activeTab === 'en' ? (
        <IpaBoard detailRef={detailRef} onPick={reveal} />
      ) : activeTab === 'hiragana' || activeTab === 'katakana' ? (
        <KanaBoard key={activeTab} script={activeTab} detailRef={detailRef} onPick={reveal} />
      ) : polyBoard ? (
        <PolyglotPhoneticsView
          key={activeTab}
          board={polyBoard}
          detailRef={detailRef}
          onPick={reveal}
        />
      ) : null}
    </div>
  );
}

function PolyglotPhoneticsView({
  board,
  detailRef,
  onPick,
}: {
  board: PolyglotPhoneticsBoard;
  detailRef: React.RefObject<HTMLElement | null>;
  onPick: () => void;
}) {
  const firstItem = board.groups[0]?.items[0];
  const [sel, setSel] = useState<PolyglotPhoneticsItem | undefined>(firstItem);

  useEffect(() => {
    setSel(board.groups[0]?.items[0]);
  }, [board.lang]);

  const langCfg = LANGUAGE_BY_ID[board.lang];
  const cjk = isCjkLang(board.lang);

  return (
    <div className="scripts">
      <div style={{ display: 'grid', gap: 22 }}>
        <div className="memory-anchor" style={{ marginTop: 0 }} role="note">
          <span className="memory-anchor__icon" aria-hidden>
            <Lightbulb width={17} height={17} />
          </span>
          <p className="memory-anchor__body">
            <strong className="memory-anchor__label">Quy tắc vàng {langCfg.nameVi}: </strong>
            <span className="memory-anchor__hook">{board.goldenRuleVi}</span>
          </p>
        </div>

        {board.groups.map((g) => (
          <section key={g.id} className="ipa-group" style={{ marginBottom: 4 }} aria-labelledby={`pg-${g.id}`}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: 12,
                flexWrap: 'wrap',
                marginBottom: 10,
              }}
            >
              <h2 id={`pg-${g.id}`} className="section-title">
                {g.title}{' '}
                <span className="muted num" style={{ fontWeight: 500 }}>
                  · {g.items.length} mục
                </span>
              </h2>
              <span className="muted" style={{ fontSize: '0.84rem' }}>
                {g.note}
              </span>
            </div>

            <div className="poly-phonetics-grid">
              {g.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="poly-cell"
                  aria-pressed={sel?.id === item.id}
                  onClick={() => {
                    setSel(item);
                    speak(item.example, board.lang, 0.9);
                    onPick();
                  }}
                >
                  <span className={`poly-cell__symbol${cjk ? ' jp' : ''}`} lang={board.lang}>
                    {item.symbol}
                  </span>
                  <span className="poly-cell__reading">{item.reading}</span>
                  <span className={`poly-cell__example${cjk ? ' jp' : ''}`} lang={board.lang}>
                    {item.example}{' '}
                    <span className="muted" style={{ fontWeight: 500, fontSize: '0.8rem' }}>
                      · {item.meaningVi}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      {sel && (
        <aside className="card scripts__detail" ref={detailRef} aria-live="polite">
          <div key={sel.id} className="blur-swap">
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span
                className={`detail-glyph${cjk ? ' jp' : ''}`}
                lang={board.lang}
                style={{ fontSize: '2.125rem', lineHeight: 1.2 }}
              >
                {sel.symbol}
              </span>
              <span className={`tag ${langTagClass(board.lang)}`}>{langCfg.nameVi}</span>
            </div>

            <p className="ipa" style={{ margin: '8px 0 0', fontSize: '0.9rem' }}>
              {sel.reading}
            </p>

            <div
              className="panel"
              style={{
                marginTop: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  className={cjk ? 'jp' : undefined}
                  lang={board.lang}
                  style={{ fontWeight: 800, fontSize: '1.25rem' }}
                >
                  {sel.example}
                </div>
                <div style={{ fontSize: '0.875rem' }}>
                  <span className="ipa">{sel.exampleReading}</span> · <strong>{sel.meaningVi}</strong>
                </div>
              </div>
              <Audio text={sel.example} lang={board.lang} slow size="md" label={sel.example} />
            </div>

            <p style={{ marginTop: 14, marginBottom: 0, fontSize: '0.9rem', lineHeight: 1.55 }}>
              <strong>Khẩu hình & mẹo đọc chuẩn:</strong> {sel.tipVi}
            </p>

            <div style={{ marginTop: 16 }}>
              <AddCard
                card={{
                  type: board.lang,
                  front: sel.example,
                  frontReading: sel.exampleReading,
                  frontLang: board.lang,
                  backVi: sel.meaningVi,
                  nuanceNote: `${sel.symbol} (${sel.reading}): ${sel.tipVi}`,
                  source: `${langCfg.nameVi} · ${sel.symbol}`,
                }}
              />
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

function IpaBoard({
  detailRef,
  onPick,
}: {
  detailRef: React.RefObject<HTMLElement | null>;
  onPick: () => void;
}) {
  const [sel, setSel] = useState<IpaSound>(IPA_VOWELS[0]);
  const groups = [
    {
      title: 'Nguyên âm đơn',
      note: 'Âm có dấu ː ngân dài gấp đôi âm ngắn (ship vs sheep).',
      items: IPA_VOWELS,
    },
    {
      title: 'Nguyên âm đôi',
      note: 'Trượt khẩu hình từ nguyên âm đầu sang âm sau trong một nhịp.',
      items: IPA_DIPHTHONGS,
    },
    {
      title: 'Phụ âm & Âm cuối',
      note: 'Đặc biệt lưu ý bật rõ âm cuối /s/, /z/, /t/, /d/, /k/, /θ/.',
      items: IPA_CONSONANTS,
    },
  ];

  return (
    <div className="scripts">
      <div style={{ display: 'grid', gap: 24 }}>
        <MinimalPairEarTrainer />

        <div>
          {groups.map((g) => (
            <section key={g.title} className="ipa-group" aria-labelledby={`g-${g.title}`}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 10,
                }}
              >
                <h2 id={`g-${g.title}`} className="section-title">
                  {g.title}{' '}
                  <span className="muted num" style={{ fontWeight: 500 }}>
                    · {g.items.length} âm
                  </span>
                </h2>
                <span className="muted" style={{ fontSize: '0.875rem' }}>
                  {g.note}
                </span>
              </div>
              <div className="ipa-grid">
                {g.items.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="ipa-cell"
                    aria-pressed={sel.id === s.id}
                    aria-label={`Âm ${s.symbol}, ví dụ ${s.sampleWord}`}
                    onClick={() => {
                      setSel(s);
                      speak(s.sampleWord, 'en', 0.9);
                      onPick();
                    }}
                  >
                    <span className="ipa-cell__symbol">{s.symbol}</span>
                    <span className="ipa-cell__word" lang="en">
                      {s.sampleWord}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <aside className="card scripts__detail" ref={detailRef} aria-live="polite">
        <div key={sel.id} className="blur-swap">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <span className="detail-glyph">{sel.symbol}</span>
            <span className="tag tag--amber">{sel.groupLabelVi}</span>
          </div>
          <div
            className="panel"
            style={{
              marginTop: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.25rem' }} lang="en">
                {sel.sampleWord}
              </div>
              <div>
                <span className="ipa">{sel.sampleIpa}</span> · {sel.sampleVi}
              </div>
            </div>
            <Audio text={sel.sampleWord} lang="en" slow size="md" label={sel.sampleWord} />
          </div>
          <p style={{ marginTop: 14, marginBottom: 0 }}>
            <strong>Đặt môi & lưỡi:</strong> {sel.mouthTipVi}
          </p>
          <p style={{ marginTop: 8, marginBottom: 0, color: 'var(--red)' }}>
            <strong>Lỗi người Việt hay mắc:</strong> {sel.commonMistakeVi}
          </p>
          <h3 className="section-title" style={{ fontSize: '0.9375rem', marginTop: 16 }}>
            Từ vựng luyện thêm âm này
          </h3>
          <ul className="word-list">
            {sel.extraWords.map((w) => (
              <li key={w.word}>
                <span>
                  <strong lang="en">{w.word}</strong> <span className="ipa">{w.ipa}</span> · {w.vi}
                </span>
                <Audio text={w.word} lang="en" slow label={w.word} />
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 12 }}>
            <AddCard
              card={{
                type: 'en',
                front: sel.sampleWord,
                frontReading: sel.sampleIpa,
                frontLang: 'en',
                backVi: sel.sampleVi,
                nuanceNote: `${sel.mouthTipVi} (${sel.commonMistakeVi})`,
                source: `Âm IPA ${sel.symbol}`,
              }}
            />
          </div>
        </div>
      </aside>
    </div>
  );
}

/** Active listening ear-training quiz for English minimal pairs (ship/sheep, think/sink, etc.) */
function MinimalPairEarTrainer() {
  const [idx, setIdx] = useState(0);
  const [side, setSide] = useState<'left' | 'right'>('right');
  const [picked, setPicked] = useState<'left' | 'right' | null>(null);

  const pair = MINIMAL_PAIRS[idx % MINIMAL_PAIRS.length];
  const target = side === 'left' ? pair.left : pair.right;

  const nextRound = () => {
    const nextIdx = (idx + 1) % MINIMAL_PAIRS.length;
    const nextSide: 'left' | 'right' = (nextIdx + idx) % 2 === 0 ? 'left' : 'right';
    setIdx(nextIdx);
    setSide(nextSide);
    setPicked(null);
    const nextTarget = nextSide === 'left' ? MINIMAL_PAIRS[nextIdx].left : MINIMAL_PAIRS[nextIdx].right;
    speak(nextTarget.word, 'en', 0.88);
  };

  return (
    <section className="card" aria-labelledby="ear-trainer-h">
      <div className="card__head" style={{ marginBottom: 8 }}>
        <h2 id="ear-trainer-h" className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Ear aria-hidden width={18} height={18} style={{ color: 'var(--cobalt)' }} />
          Luyện tai phân biệt cặp âm dễ nghe nhầm ({pair.titleVi})
        </h2>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => speak(target.word, 'en', 0.88)}
          >
            <Volume2 aria-hidden /> Nghe từ bí ẩn
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => speak(target.word, 'en', 0.6)}
          >
            Chậm 0.6×
          </button>
        </div>
      </div>

      <div className="pair__grid">
        {(['left', 'right'] as const).map((k) => {
          const item = k === 'left' ? pair.left : pair.right;
          const state =
            picked === null ? undefined : k === side ? 'right' : k === picked ? 'wrong' : undefined;
          return (
            <button
              key={item.word}
              type="button"
              className="option"
              data-state={state}
              disabled={picked !== null}
              onClick={() => {
                setPicked(k);
                speak(item.word, 'en', 0.9);
              }}
            >
              <span className="option__mark" aria-hidden>
                {k === 'left' ? 'A' : 'B'}
              </span>
              <span>
                <strong lang="en">{item.word}</strong> <span className="ipa">{item.ipa}</span> · {item.vi}
              </span>
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div
          className="blur-swap"
          style={{
            marginTop: 10,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <span style={{ fontSize: '0.875rem', color: 'var(--ink-2)' }}>
            <strong style={{ color: picked === side ? 'var(--ok)' : 'var(--red)' }}>
              {picked === side ? 'Nghe chuẩn! ' : `Từ vừa phát là "${target.word}" ${target.ipa}. `}
            </strong>
            {pair.tipVi}
          </span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={nextRound}>
            <RotateCcw aria-hidden /> Cặp âm tiếp theo
          </button>
        </div>
      )}
    </section>
  );
}

function KanaBoard({
  script,
  detailRef,
  onPick,
}: {
  script: 'hiragana' | 'katakana';
  detailRef: React.RefObject<HTMLElement | null>;
  onPick: () => void;
}) {
  const progress = useProgress();
  const kata = script === 'katakana';
  const base = fromKanaRows(kata ? KATAKANA_ROWS : HIRAGANA_ROWS);
  const daku = DAKUTEN_ROWS.map((r) => ({
    key: r.rowKey,
    label: r.rowLabel,
    cells: r.cells.map<KanaInfo>((c) => ({
      ...c,
      char: kata ? c.katakana : c.char,
      pairChar: kata ? c.char : c.katakana,
      mnemonicVi: `Chữ gốc ${kata ? c.baseKatakana : c.baseChar} thêm dấu ${
        c.mark === 'dakuten' ? '゛ (âm đục)' : '゜ (âm bật p)'
      }.`,
    })),
  }));
  const yoon = YOON_ROWS.map((r) => ({
    key: r.rowKey,
    label: r.rowLabel,
    cells: r.cells.map<KanaInfo>((c) => ({
      ...c,
      char: kata ? c.katakana : c.char,
      pairChar: kata ? c.char : c.katakana,
    })),
  }));

  const basicPool = useMemo(
    () => base.flatMap((r) => r.cells.filter((c): c is KanaInfo => Boolean(c))),
    [kata]
  );
  const [sel, setSel] = useState<KanaInfo>(basicPool[0]);
  const knownCount = basicPool.filter((c) => progress.knownKana.includes(c.char)).length;

  const pick = (k: KanaInfo) => {
    setSel(k);
    speak(k.char, 'ja', 0.92);
    onPick();
  };

  return (
    <div className="scripts">
      <div style={{ display: 'grid', gap: 28 }}>
        <KanaQuickQuiz pool={basicPool} scriptLabel={kata ? 'Katakana' : 'Hiragana'} />

        <section aria-labelledby="kana-basic">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 10,
            }}
          >
            <h2 id="kana-basic" className="section-title">
              {kata
                ? '46 chữ Katakana cơ bản (viết từ mượn Tiếng Anh)'
                : '46 chữ Hiragana cơ bản (nền móng đầu tiên của Tiếng Nhật)'}
            </h2>
            <span className="tag tag--ok num">
              Đã thuộc {knownCount}/{basicPool.length} chữ
            </span>
          </div>
          <KanaChart rows={base} selected={sel.char} onSelect={pick} />
        </section>

        <section aria-labelledby="kana-daku">
          <h2 id="kana-daku" className="section-title" style={{ marginBottom: 10 }}>
            Biến âm thêm dấu ゛ (dakuten) và ゜ (handakuten)
          </h2>
          <KanaChart rows={daku} selected={sel.char} onSelect={pick} />
        </section>

        <section aria-labelledby="kana-yoon">
          <h2 id="kana-yoon" className="section-title" style={{ marginBottom: 10 }}>
            Âm ghép ゃ · ゅ · ょ (đọc gọn trong 1 nhịp phách)
          </h2>
          <KanaChart rows={yoon} columns={3} selected={sel.char} onSelect={pick} />
        </section>
      </div>

      <aside className="card scripts__detail" ref={detailRef} aria-live="polite">
        <KanaDetail kana={sel} layout="stack" />
      </aside>
    </div>
  );
}

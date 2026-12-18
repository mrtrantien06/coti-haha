import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Keyboard,
  Lightbulb,
  Mic,
  RotateCcw,
  Split,
  TriangleAlert,
  Volume2,
} from 'lucide-react';
import { isLanguageActive, usePreferences } from '../app/preferences';
import type { Block, DictationItem, Example, StudyLanguageId } from '../course/types';
import type { MisreadingTrap, MinimalPair, IpaSound } from '../data/englishData';
import type { SovBridgeExample, StarterKanji, JpParticle } from '../data/japaneseData';
import type {
  GradedStory,
  ListeningSpeakingDrill,
  SentenceBuildDrill,
  StoryGlossaryItem,
  StoryQuestion,
} from '../data/bilingualData';
import type { BilingualSentence, SentenceChunk, SyntaxRole } from '../types/learning';
import { isRecognitionSupported, scoreTranscript, speak, startListening } from '../lib/speech';
import {
  AddCard,
  Audio,
  LANG_NAME_VI,
  Ruby,
  highlight,
  isCjkLang,
  langUpperBadge,
  normalizeStudyLang,
} from './primitives';
import { KanaChart, KanaDetail, fromKanaRows, type KanaInfo } from './Kana';

export const blockAnchor = (i: number) => `phan-${i + 1}`;

const ROLE_LABEL_VI: Record<SyntaxRole, string> = {
  subject: 'Chủ ngữ (S)',
  verb: 'Động từ (V)',
  object: 'Tân ngữ (O)',
  time: 'Thời gian',
  place: 'Nơi chốn',
  modifier: 'Bổ nghĩa',
  particle: 'Trợ từ',
  aux: 'Trợ động từ / Đuôi câu',
};

export function BlockView({ block, index }: { block: Block; index: number }) {
  return (
    <section className="block" id={blockAnchor(index)} aria-labelledby={`${blockAnchor(index)}-h`}>
      <h2 className="block-title" id={`${blockAnchor(index)}-h`}>
        {block.heading}
      </h2>
      <BlockBody block={block} />
    </section>
  );
}

function BlockBody({ block }: { block: Block }) {
  const prefs = usePreferences();
  const enOn = isLanguageActive(prefs, 'en');
  const jaOn = isLanguageActive(prefs, 'ja');

  switch (block.kind) {
    case 'prose':
      return (
        <>
          <p className="prose-body">{block.body}</p>
          {block.bullets?.length ? (
            <ul className="dot-list">
              {block.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          ) : null}
        </>
      );
    case 'formula':
      return (
        <>
          <div className="formula">
            {block.parts.map((p, i) => (
              <div key={i} className="formula__part" data-role={p.role}>
                <div className="formula__label">{p.label}</div>
                <div className="formula__detail">{p.detail}</div>
              </div>
            ))}
          </div>
          {block.note && <p className="formula__note">{block.note}</p>}
        </>
      );
    case 'textFormula':
      return (
        <>
          <div className="pattern-plate" lang="ja">
            {block.formula}
          </div>
          {block.note && <p className="formula__note">{block.note}</p>}
        </>
      );
    case 'examples':
      return (
        <ul className="examples">
          {block.items.map((e, i) => (
            <ExampleRow key={i} e={e} />
          ))}
        </ul>
      );
    case 'compare': {
      const bothInactive = !enOn && !jaOn;
      const showEnCol = enOn || bothInactive;
      const showJaCol = jaOn || bothInactive;

      return (
        <table className="compare">
          <thead>
            <tr>
              <th scope="col">Ý</th>
              {showEnCol && <th scope="col">Tiếng Anh (S–V–O)</th>}
              {showJaCol && <th scope="col">Tiếng Nhật (S–O–V)</th>}
              <th scope="col">Tiếng Việt chuẩn & Bẫy</th>
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r, i) => (
              <tr key={i}>
                <td className="compare__tag">{r.tag}</td>
                {showEnCol && (
                  <td>
                    <span lang="en" style={{ fontWeight: 600 }}>
                      {r.en}
                    </span>{' '}
                    <Audio text={r.en} lang="en" slow />
                    <div className="ipa">{r.ipa}</div>
                  </td>
                )}
                {showJaCol && (
                  <td>
                    <span lang="ja" className="jp" style={{ fontWeight: 600 }}>
                      {r.jp}
                    </span>{' '}
                    <Audio text={r.jp} lang="ja" slow />
                    <div className="muted romaji-aid" style={{ fontSize: '0.8125rem' }}>
                      {r.jpReading}
                    </div>
                  </td>
                )}
                <td>
                  <div className="right-reading">{r.viAccurate}</div>
                  <div className="struck" style={{ fontSize: '0.8125rem' }}>
                    <span className="sr-only">Dịch từng chữ, sai: </span>
                    {r.viLiteralContrast}
                  </div>
                  {r.noteVi && (
                    <div style={{ fontSize: '0.8125rem', color: 'var(--ink-2)', marginTop: 4 }}>
                      {r.noteVi}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    }
    case 'rules':
      return (
        <ul className="dot-list">
          {block.items.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      );
    case 'sounds':
      return (
        <div className="tile-grid">
          {block.sounds.map((s) => (
            <SoundTile key={s.id} s={s} />
          ))}
        </div>
      );
    case 'pairs':
      return (
        <div>
          {block.pairs.map((p) => (
            <PairCard key={p.id} p={p} />
          ))}
        </div>
      );
    case 'kana':
      return <KanaBlock rows={fromKanaRows(block.rows)} />;
    case 'dakuten':
      return (
        <KanaBlock
          rows={block.rows.map((r) => ({
            key: r.rowKey,
            label: r.rowLabel,
            cells: r.cells.map<KanaInfo>((c) => ({
              ...c,
              pairChar: c.katakana,
              mnemonicVi: `Chữ gốc ${c.baseChar} thêm dấu ${c.mark === 'dakuten' ? '゛' : '゜'}.`,
            })),
          }))}
        />
      );
    case 'yoon':
      return (
        <KanaBlock
          columns={3}
          rows={block.rows.map((r) => ({
            key: r.rowKey,
            label: r.rowLabel,
            cells: r.cells.map<KanaInfo>((c) => ({ ...c, pairChar: c.katakana })),
          }))}
        />
      );
    case 'special':
      return (
        <div>
          {block.notes.map((n) => (
            <div key={n.id} className="note-card">
              <div className="note-card__head">
                <span className="note-card__big" lang="ja">
                  {n.symbol}
                </span>
                <span className="note-card__title">{n.title}</span>
              </div>
              <p className="note-card__body">{n.summaryVi}</p>
              <p className="note-card__body">{n.ruleVi}</p>
              <div className="pair__grid">
                <ContrastWord
                  jp={n.contrastPair.shortJp}
                  romaji={n.contrastPair.shortRomaji}
                  vi={n.contrastPair.shortVi}
                />
                <ContrastWord
                  jp={n.contrastPair.longJp}
                  romaji={n.contrastPair.longRomaji}
                  vi={n.contrastPair.longVi}
                />
              </div>
            </div>
          ))}
        </div>
      );
    case 'particles':
      return (
        <div>
          {block.items.map((p) => (
            <ParticleCard key={p.id} p={p} />
          ))}
        </div>
      );
    case 'bridge':
      return (
        <div>
          {block.items.map((b) => (
            <BridgeCard key={b.id} b={b} />
          ))}
        </div>
      );
    case 'sentences':
      return (
        <div>
          {block.items.map((s) => (
            <SentenceRow key={s.id} s={s} />
          ))}
        </div>
      );
    case 'story':
      return <StoryCard story={block.story} />;
    case 'traps':
      return (
        <div>
          {block.items.map((t) => (
            <TrapCard key={t.id} t={t} />
          ))}
        </div>
      );
    case 'trap': {
      const trapLang = normalizeStudyLang(block.sourceLang);
      return (
        <div className="trap">
          <div className="trap__sentence">
            <span
              lang={trapLang}
              className={isCjkLang(trapLang) ? 'jp' : undefined}
            >
              {block.source}
            </span>
            <Audio text={block.source} lang={trapLang} slow />
          </div>
          {block.reading && (
            <p className={trapLang === 'ja' ? 'muted romaji-aid' : 'ipa'}>
              {block.reading}
            </p>
          )}
          <div className="trap__readings">
            <span className="struck">
              <span className="sr-only">Hiểu sai: </span>
              {block.literal}
            </span>
            <span className="right-reading">
              <span className="sr-only">Nghĩa đúng: </span>
              {block.meaning}
            </span>
          </div>
          <p className="trap__why">{block.why}</p>
        </div>
      );
    }
    case 'kanji':
      return (
        <div className="kanji-grid">
          {block.items.map((k) => (
            <KanjiCard key={k.kanji} k={k} />
          ))}
        </div>
      );
    case 'vocab':
      return (
        <ul className="examples">
          {block.items.map((v, i) => {
            const vLang = normalizeStudyLang(v.lang);
            return (
              <li key={i} className="example">
                <div className="example__line">
                  <span className="example__lang">{langUpperBadge(vLang)}</span>
                  <span
                    className={`example__text${isCjkLang(vLang) ? ' jp' : ''}`}
                    lang={vLang}
                  >
                    {v.term}
                  </span>
                  <Audio text={v.term} lang={vLang} slow />
                  {v.reading && (
                    <span className={vLang === 'ja' ? 'muted romaji-aid' : 'ipa'}>
                      {v.reading}
                    </span>
                  )}
                </div>
                <div className="example__vi">{v.vi}</div>
                {v.example && <div className="example__note">{v.example}</div>}
                <div className="example__actions">
                  <AddCard
                    card={{
                      type: v.lang === 'jp' ? 'jp' : vLang,
                      front: v.term,
                      frontReading: v.reading,
                      frontLang: vLang,
                      backVi: v.vi,
                      source: 'Từ vựng trong bài',
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      );
    case 'build':
      return (
        <div>
          {block.drills.map((d) => (
            <BuildDrill key={d.id} d={d} />
          ))}
        </div>
      );
    case 'listen':
      return (
        <div>
          {block.drills.map((d) => (
            <ListenDrill key={d.id} d={d} />
          ))}
        </div>
      );
    case 'dictation':
      return (
        <div>
          {block.items.map((item) => (
            <DictationDrill key={item.id} item={item} />
          ))}
        </div>
      );
  }
}

/* ---------------------------------------------------------------- pieces */

function ExampleRow({ e }: { e: Example }) {
  const prefs = usePreferences();
  const [dictateOpen, setDictateOpen] = useState(false);

  const hasPolyTarget = Boolean(e.targetLang && e.targetText);
  const showTarget = Boolean(
    hasPolyTarget &&
      e.targetLang &&
      (isLanguageActive(prefs, e.targetLang) || (!e.en && !e.jp))
  );
  const showEn = Boolean(
    e.en && (isLanguageActive(prefs, 'en') || (!e.jp && !hasPolyTarget))
  );
  const showJp = Boolean(
    e.jp && (isLanguageActive(prefs, 'ja') || (!e.en && !hasPolyTarget))
  );

  // Fallback if all languages on this example were deselected via direct URL
  const anyVisible = showTarget || showEn || showJp;
  const finalTarget = showTarget || (!anyVisible && hasPolyTarget);
  const finalEn = showEn || (!anyVisible && !hasPolyTarget && Boolean(e.en));
  const finalJp = showJp || (!anyVisible && !hasPolyTarget && !e.en && Boolean(e.jp));

  const primaryLang: StudyLanguageId =
    finalTarget && e.targetLang
      ? e.targetLang
      : finalEn
        ? 'en'
        : 'ja';
  const primaryText =
    finalTarget && e.targetText
      ? e.targetText
      : finalEn && e.en
        ? e.en
        : e.jp ?? '';
  const primaryReading =
    finalTarget
      ? e.targetReading
      : finalEn
        ? e.enIpa
        : e.romaji;

  const cardType =
    finalEn && finalJp
      ? 'bilingual'
      : finalTarget && e.targetLang
        ? e.targetLang
        : finalJp
          ? 'jp'
          : 'en';

  return (
    <li className="example">
      {finalTarget && e.targetLang && e.targetText && (
        <div className="example__line">
          <span className="example__lang">{langUpperBadge(e.targetLang)}</span>
          <span
            className={`example__text${isCjkLang(e.targetLang) ? ' jp' : ''}`}
            lang={e.targetLang}
          >
            {e.targetText}
          </span>
          <Audio text={e.targetText} lang={e.targetLang} slow />
          {e.targetReading && <span className="example__sub ipa">{e.targetReading}</span>}
        </div>
      )}

      {finalEn && e.en && (
        <div className="example__line" style={finalTarget ? { marginTop: 6 } : undefined}>
          <span className="example__lang">ANH</span>
          <span className="example__text" lang="en">
            {e.en}
          </span>
          <Audio text={e.en} lang="en" slow />
          {e.enIpa && <span className="example__sub ipa">{e.enIpa}</span>}
        </div>
      )}

      {finalJp && e.jp && (
        <div
          className="example__line"
          style={finalTarget || finalEn ? { marginTop: 6 } : undefined}
        >
          <span className="example__lang">NHẬT</span>
          <span className="example__text jp" lang="ja">
            <Ruby segments={e.furigana} fallback={e.jp} />
          </span>
          <Audio text={e.jp} lang="ja" slow />
          {e.romaji && <span className="example__sub romaji-aid">{e.romaji}</span>}
        </div>
      )}

      <div className="example__vi">{e.vi}</div>
      {e.note && <div className="example__note">{e.note}</div>}
      <div className="example__actions">
        <AddCard
          card={{
            type: cardType,
            front: primaryText,
            frontReading: primaryReading,
            frontLang: primaryLang,
            backVi: e.vi,
            exampleEn: finalEn ? e.en : undefined,
            exampleJp: finalJp ? e.jp : undefined,
            source: 'Câu ví dụ trong bài',
          }}
        />
        {primaryText && (
          <button
            type="button"
            className="text-btn"
            aria-expanded={dictateOpen}
            onClick={() => setDictateOpen((v) => !v)}
          >
            <Keyboard aria-hidden />
            {dictateOpen ? 'Đóng ô tập viết' : 'Nghe & gõ chính tả'}
          </button>
        )}
      </div>
      {dictateOpen && primaryText && (
        <div style={{ marginTop: 12 }}>
          <InlineSpellingPad
            target={primaryText}
            lang={primaryLang}
            vi={e.vi}
            reading={primaryReading}
          />
        </div>
      )}
    </li>
  );
}

function InlineSpellingPad({
  target,
  lang,
  vi,
  reading,
}: {
  target: string;
  lang: StudyLanguageId;
  vi: string;
  reading?: string;
}) {
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);
  const langLabel = LANG_NAME_VI[lang] ?? 'ngoại ngữ';

  const normalize = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[.!?,;:'"()。、！？「」«»¡¿·…]/g, '')
      .replace(/\s+/g, ' ');

  const onCheck = () => {
    const ok = normalize(typed) === normalize(target);
    setChecked(ok);
    if (ok) speak(target, lang, 0.94);
  };

  return (
    <div className="well blur-swap">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--ink-2)' }}>
          Chép chính tả ({langLabel}): “{vi}”
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => speak(target, lang, 0.94)}>
            <Volume2 aria-hidden /> Nghe
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => speak(target, lang, 0.62)}>
            Chậm 0.6×
          </button>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
        <input
          className="input"
          style={{ flex: '1 1 220px' }}
          lang={lang}
          value={typed}
          placeholder={`Gõ lại câu ${langLabel} bạn vừa nghe…`}
          onChange={(e) => {
            setTyped(e.target.value);
            if (checked !== null) setChecked(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && typed.trim()) {
              e.preventDefault();
              onCheck();
            }
          }}
        />
        <button type="button" className="btn btn--secondary" disabled={!typed.trim()} onClick={onCheck}>
          So khớp
        </button>
      </div>
      {checked !== null && (
        <p role="status" style={{ margin: '8px 0 0', fontSize: '0.875rem' }}>
          {checked ? (
            <span className="right-reading">
              <Check aria-hidden width={15} height={15} style={{ verticalAlign: '-2px' }} /> Chính xác từng chữ!{' '}
              {reading && (
                <span className={lang === 'ja' ? 'muted romaji-aid' : 'ipa'}>({reading})</span>
              )}
            </span>
          ) : (
            <span>
              <strong style={{ color: 'var(--red)' }}>Chưa khớp hết.</strong> Đáp án chuẩn:{' '}
              <strong lang={lang} className={isCjkLang(lang) ? 'jp' : undefined}>
                {target}
              </strong>
            </span>
          )}
        </p>
      )}
    </div>
  );
}

function DictationDrill({ item }: { item: DictationItem }) {
  const dLang = normalizeStudyLang(item.lang);
  return (
    <div className="drill">
      <p className="drill__prompt">Nghe và gõ lại: “{item.vi}”</p>
      {item.hint && (
        <p className="muted" style={{ fontSize: '0.8125rem', margin: '4px 0 10px' }}>
          Gợi ý: {item.hint}
        </p>
      )}
      <InlineSpellingPad
        target={item.target}
        lang={dLang}
        vi={item.vi}
        reading={item.reading}
      />
    </div>
  );
}

function SoundTile({ s }: { s: IpaSound }) {
  return (
    <div className="sound-tile">
      <div className="sound-tile__top">
        <span className="sound-tile__symbol">{s.symbol}</span>
        <Audio text={s.sampleWord} lang="en" slow label={s.sampleWord} />
      </div>
      <div>
        <span className="sound-tile__word" lang="en">
          {s.sampleWord}
        </span>{' '}
        <span className="ipa">{s.sampleIpa}</span>
        <span className="muted" style={{ fontSize: '0.875rem' }}>
          {' '}
          · {s.sampleVi}
        </span>
      </div>
      <p className="sound-tile__tip">{s.mouthTipVi}</p>
      <p className="sound-tile__warn">{s.commonMistakeVi}</p>
    </div>
  );
}

function PairCard({ p }: { p: MinimalPair }) {
  return (
    <div className="pair">
      <div className="pair__title">{p.titleVi}</div>
      <div className="pair__grid">
        {[p.left, p.right].map((w) => (
          <div key={w.word} className="pair__word">
            <div className="pair__w">
              <span lang="en">{w.word}</span>
              <Audio text={w.word} lang="en" slow label={w.word} />
            </div>
            <div className="ipa">{w.ipa}</div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{w.vi}</div>
            <div className="muted" style={{ fontSize: '0.8125rem', marginTop: 6 }}>
              <span lang="en">{w.exampleEn}</span> · {w.exampleVi}
            </div>
          </div>
        ))}
      </div>
      <p className="pair__tip">{p.tipVi}</p>
    </div>
  );
}

function ContrastWord({ jp, romaji, vi }: { jp: string; romaji: string; vi: string }) {
  const moras = splitJapaneseMoras(jp);
  return (
    <div className="pair__word">
      <div className="pair__w">
        <span lang="ja" className="jp">
          {jp}
        </span>
        <Audio text={jp} lang="ja" slow label={jp} />
      </div>
      <div className="muted romaji-aid" style={{ fontSize: '0.875rem' }}>
        {romaji}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, margin: '6px 0' }} aria-label={`Nhịp phách: ${moras.length} phách`}>
        {moras.map((m, idx) => (
          <span
            key={idx}
            lang="ja"
            className="tag tag--indigo"
            style={{ fontFamily: 'var(--font-jp)', height: 22, paddingInline: 7 }}
          >
            {m}
          </span>
        ))}
        <span className="muted num" style={{ fontSize: '0.75rem', alignSelf: 'center' }}>
          ({moras.length} nhịp)
        </span>
      </div>
      <div style={{ fontWeight: 600 }}>{vi}</div>
    </div>
  );
}

function splitJapaneseMoras(word: string): string[] {
  const small = new Set(['ゃ', 'ゅ', 'ょ', 'ャ', 'ュ', 'ョ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ']);
  const chars = Array.from(word.trim());
  const moras: string[] = [];
  for (const ch of chars) {
    if (small.has(ch) && moras.length > 0) {
      moras[moras.length - 1] += ch;
    } else {
      moras.push(ch);
    }
  }
  return moras;
}

function KanaBlock({
  rows,
  columns = 5,
}: {
  rows: { key: string; label: string; cells: (KanaInfo | null)[] }[];
  columns?: 5 | 3;
}) {
  const [sel, setSel] = useState<KanaInfo | null>(null);
  return (
    <div>
      <p className="muted" style={{ fontSize: '0.875rem', marginBottom: 12 }}>
        Chạm vào một ô chữ để nghe âm chuẩn, xem mẹo nhớ hình vẽ và tập viết nét ngay bên dưới.
      </p>
      <KanaChart
        rows={rows}
        columns={columns}
        selected={sel?.char}
        onSelect={(k) => setSel((s) => (s?.char === k.char ? null : k))}
      />
      {sel && (
        <div className="well blur-swap" style={{ marginTop: 14 }}>
          <KanaDetail kana={sel} />
        </div>
      )}
    </div>
  );
}

function ParticleCard({ p }: { p: JpParticle }) {
  const prefs = usePreferences();
  const enOn = isLanguageActive(prefs, 'en');

  return (
    <div className="note-card">
      <div className="note-card__head">
        <span className="note-card__big" lang="ja">
          {p.particle}
        </span>
        <span className="note-card__title">{p.roleVi}</span>
        <span className="tag tag--indigo">đọc là {p.reading}</span>
        {enOn && <span className="tag tag--line">tương đương “{p.enEquivalent}”</span>}
      </div>
      <p className="note-card__body">{p.summaryVi}</p>
      <ul className="examples" style={{ marginTop: 10 }}>
        {p.examples.map((e, i) => (
          <li key={i} className="example">
            <div className="example__line">
              <span className="example__lang">NHẬT</span>
              <span className="example__text jp" lang="ja">
                <Ruby segments={e.furigana} fallback={e.jp} />
              </span>
              <Audio text={e.jp} lang="ja" slow />
              <span className="example__sub romaji-aid">{e.romaji}</span>
            </div>
            <div className="example__vi">{e.vi}</div>
            <div className="example__note">
              {enOn && (
                <>
                  <span lang="en">{e.en}</span> ·{' '}
                </>
              )}
              {e.highlightNote}
            </div>
          </li>
        ))}
      </ul>
      <p className="warn-line">
        <TriangleAlert aria-hidden />
        {p.commonMistakeVi}
      </p>
    </div>
  );
}

export function BridgeCard({ b }: { b: SovBridgeExample }) {
  const prefs = usePreferences();
  const enOn = isLanguageActive(prefs, 'en');
  const jaOn = isLanguageActive(prefs, 'ja');
  const bothInactive = !enOn && !jaOn;
  const showEn = enOn || bothInactive;
  const showJa = jaOn || bothInactive;

  const [hot, setHot] = useState<string | null>(null);
  const row = (lang: string, parts: SovBridgeExample['enParts'], jp = false) => (
    <div className="bridge__row">
      <span className="example__lang">{lang}</span>
      {parts.map((p, i) => (
        <span
          key={i}
          className="chunk"
          data-role={p.role}
          data-hot={hot === p.linkId}
          tabIndex={0}
          lang={jp ? 'ja' : undefined}
          onMouseEnter={() => setHot(p.linkId)}
          onMouseLeave={() => setHot(null)}
          onFocus={() => setHot(p.linkId)}
          onBlur={() => setHot(null)}
          onClick={() => setHot((cur) => (cur === p.linkId ? null : p.linkId))}
        >
          <span className={jp ? 'jp' : undefined}>{p.text}</span>
          <small>
            {jp && p.reading ? (
              <>
                <span className="romaji-aid">{p.reading} · </span>
                {p.roleLabelVi}
              </>
            ) : (
              p.roleLabelVi
            )}
          </small>
        </span>
      ))}
    </div>
  );
  return (
    <div className="bridge">
      <div className="pair__title">{b.titleVi}</div>
      <div className="bridge__rows">
        {row('VIỆT', b.viParts)}
        {showEn && row('ANH', b.enParts)}
        {showJa && row('NHẬT', b.jpParts, true)}
      </div>
      <p className="muted" style={{ marginTop: 10, fontSize: '0.8125rem' }}>
        Chạm hoặc di chuột vào một thành phần câu để soi vị trí tương ứng.
      </p>
      <p className="pair__tip">{b.noteVi}</p>
    </div>
  );
}

function SentenceRow({ s }: { s: BilingualSentence }) {
  const prefs = usePreferences();
  const enOn = isLanguageActive(prefs, 'en');
  const jaOn = isLanguageActive(prefs, 'ja');
  const bothInactive = !enOn && !jaOn;
  const showEn = enOn || bothInactive;
  const showJa = jaOn || bothInactive;

  const [showChunks, setShowChunks] = useState(false);
  const [showDictation, setShowDictation] = useState(false);
  const [activeLink, setActiveLink] = useState<number | null>(null);

  const hasChunks =
    (showEn && s.enChunks?.length > 0) || (showJa && s.jpChunks?.length > 0);
  const activeChunkNote = useMemo(() => {
    if (activeLink === null) return null;
    const enMatch = showEn ? s.enChunks.find((c) => c.linkIndex === activeLink) : undefined;
    const jpMatch = showJa ? s.jpChunks.find((c) => c.linkIndex === activeLink) : undefined;
    return enMatch?.note ?? jpMatch?.note ?? null;
  }, [activeLink, s.enChunks, s.jpChunks, showEn, showJa]);

  const primaryLang: StudyLanguageId = showEn ? 'en' : 'ja';
  const primaryText = showEn ? s.en : s.jp;
  const primaryReading = showEn ? s.enIpa : s.jpRomaji;

  return (
    <div className="sentence">
      {showEn && (
        <div className="example__line">
          <span className="example__lang">ANH</span>
          <span className="example__text" lang="en">
            {s.en}
          </span>
          <Audio text={s.en} lang="en" slow />
          <span className="example__sub ipa">{s.enIpa}</span>
        </div>
      )}
      {showJa && (
        <div className="example__line" style={showEn ? { marginTop: 6 } : undefined}>
          <span className="example__lang">NHẬT</span>
          <span className="example__text jp" lang="ja">
            <Ruby segments={s.jpFurigana} fallback={s.jp} />
          </span>
          <Audio text={s.jp} lang="ja" slow />
          <span className="example__sub romaji-aid">{s.jpRomaji}</span>
        </div>
      )}
      <div className="sentence__vi">{s.viNatural}</div>
      <div className="sentence__literal">
        Dịch từng chữ dễ nhầm: <span className="struck">{s.viLiteral}</span>
      </div>
      <p className="sentence__note">{s.grammarNote}</p>
      {s.trapWarning && (
        <p className="trap-note">
          <TriangleAlert aria-hidden />
          {s.trapWarning}
        </p>
      )}

      <div className="example__actions">
        <AddCard
          card={{
            type: showEn && showJa ? 'bilingual' : showJa ? 'jp' : 'en',
            front: primaryText,
            frontReading: primaryReading,
            frontLang: primaryLang,
            backVi: s.viNatural,
            exampleJp: showJa ? s.jp : undefined,
            exampleEn: showEn ? s.en : undefined,
            nuanceNote: s.trapWarning ?? s.grammarNote,
            source: s.categoryLabel,
          }}
        />
        {hasChunks && (
          <button
            type="button"
            className="text-btn"
            aria-expanded={showChunks}
            onClick={() => setShowChunks((v) => !v)}
          >
            <Split aria-hidden />
            {showChunks
              ? 'Ẩn mổ xẻ cụm câu'
              : showEn && showJa
                ? 'Mổ xẻ vế câu Anh ↔ Nhật'
                : 'Mổ xẻ thành phần câu'}
          </button>
        )}
        <button
          type="button"
          className="text-btn"
          aria-expanded={showDictation}
          onClick={() => setShowDictation((v) => !v)}
        >
          <Keyboard aria-hidden />
          {showDictation ? 'Đóng chép chính tả' : 'Nghe & gõ chính tả'}
        </button>
      </div>

      {showChunks && hasChunks && (
        <div className="well blur-swap" style={{ marginTop: 12 }}>
          {showEn && s.enChunks?.length > 0 && (
            <ChunkAlignmentRow
              label="ANH"
              chunks={s.enChunks}
              activeLink={activeLink}
              onHover={setActiveLink}
            />
          )}
          {showJa && s.jpChunks?.length > 0 && (
            <div style={showEn ? { marginTop: 8 } : undefined}>
              <ChunkAlignmentRow
                label="NHẬT"
                chunks={s.jpChunks}
                jp
                activeLink={activeLink}
                onHover={setActiveLink}
              />
            </div>
          )}
          {activeChunkNote ? (
            <p style={{ margin: '10px 0 0', fontSize: '0.8125rem', color: 'var(--ink-2)' }}>
              <strong>Giải thích cấu trúc:</strong> {activeChunkNote}
            </p>
          ) : (
            <p className="muted" style={{ margin: '10px 0 0', fontSize: '0.8125rem' }}>
              Chạm vào một mảnh câu để xem vai trò ngữ pháp chi tiết.
            </p>
          )}
        </div>
      )}

      {showDictation && (
        <div style={{ marginTop: 12 }}>
          <InlineSpellingPad
            target={primaryText}
            lang={primaryLang}
            vi={s.viNatural}
            reading={primaryReading}
          />
        </div>
      )}
    </div>
  );
}

function ChunkAlignmentRow({
  label,
  chunks,
  jp = false,
  activeLink,
  onHover,
}: {
  label: string;
  chunks: SentenceChunk[];
  jp?: boolean;
  activeLink: number | null;
  onHover: (link: number | null) => void;
}) {
  return (
    <div className="bridge__row">
      <span className="example__lang">{label}</span>
      {chunks.map((c, idx) => (
        <span
          key={idx}
          className="chunk"
          data-role={c.role}
          data-hot={activeLink === c.linkIndex}
          tabIndex={0}
          lang={jp ? 'ja' : 'en'}
          onMouseEnter={() => onHover(c.linkIndex)}
          onMouseLeave={() => onHover(null)}
          onFocus={() => onHover(c.linkIndex)}
          onBlur={() => onHover(null)}
          onClick={() => onHover(activeLink === c.linkIndex ? null : c.linkIndex)}
        >
          <span className={jp ? 'jp' : undefined}>{c.text}</span>
          <small>
            {c.viGloss} · {ROLE_LABEL_VI[c.role]}
          </small>
        </span>
      ))}
    </div>
  );
}

function StoryCard({ story }: { story: GradedStory }) {
  const prefs = usePreferences();
  const enOn = isLanguageActive(prefs, 'en');
  const jaOn = isLanguageActive(prefs, 'ja');
  const bothInactive = !enOn && !jaOn;
  const showEn = enOn || bothInactive;
  const showJa = jaOn || bothInactive;

  const [showVi, setShowVi] = useState(false);
  const [evidenceLineId, setEvidenceLineId] = useState<string | null>(null);
  const [selectedGloss, setSelectedGloss] = useState<StoryGlossaryItem | null>(null);
  const [qAnswers, setQAnswers] = useState<Record<string, number>>({});

  const visibleGlossary = useMemo(
    () =>
      story.glossary.filter((g) => (g.lang === 'ja' ? showJa : showEn)),
    [story.glossary, showEn, showJa]
  );

  const findEvidenceLine = (q: StoryQuestion, idx: number): string | null => {
    const answerText = q.options[q.correctIndex]?.toLowerCase() ?? '';
    const explanation = q.explanationVi.toLowerCase();
    for (const line of story.lines) {
      if (
        explanation.includes(line.en.slice(0, 14).toLowerCase()) ||
        explanation.includes(line.jp.slice(0, 5)) ||
        (answerText.length > 5 && line.viNatural.toLowerCase().includes(answerText.slice(0, 10)))
      ) {
        return line.id;
      }
    }
    return story.lines[Math.min(idx, story.lines.length - 1)]?.id ?? null;
  };

  const jumpToEvidence = (lineId: string) => {
    setEvidenceLineId(lineId);
    document
      .getElementById(`story-line-${story.id}-${lineId}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="story">
      <div className="story__titles">
        {showJa && (
          <span className="jp" lang="ja" style={{ fontWeight: 700 }}>
            {story.titleJp}
          </span>
        )}
        {showEn && (
          <span lang="en" style={{ fontWeight: 700 }}>
            {story.titleEn}
          </span>
        )}
        <span className="muted">· {story.titleVi}</span>
      </div>
      <p style={{ marginTop: 8, color: 'var(--ink-2)' }}>{story.summaryVi}</p>
      <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          aria-pressed={showVi}
          onClick={() => setShowVi((v) => !v)}
        >
          {showVi ? 'Ẩn dịch tiếng Việt từng câu' : 'Hiện dịch tiếng Việt từng câu'}
        </button>
        {evidenceLineId && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setEvidenceLineId(null)}
          >
            Tắt tô sáng dẫn chứng
          </button>
        )}
      </div>

      <ol className="story__lines">
        {story.lines.map((l, idx) => (
          <li
            key={l.id}
            id={`story-line-${story.id}-${l.id}`}
            className="story__line"
            data-evidence={evidenceLineId === l.id}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
              <span className="muted num" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                Câu {idx + 1}
              </span>
              {evidenceLineId === l.id && (
                <span className="tag tag--amber">Câu dẫn chứng</span>
              )}
            </div>
            {showJa && (
              <>
                <div className="example__line" style={{ marginTop: 2 }}>
                  <span className="example__text jp" lang="ja">
                    <Ruby segments={l.jpFurigana} fallback={l.jp} />
                  </span>
                  <Audio text={l.jp} lang="ja" slow />
                </div>
                <div className="muted romaji-aid" style={{ fontSize: '0.8125rem' }}>
                  {l.jpRomaji}
                </div>
              </>
            )}
            {showEn && (
              <div className="example__line" style={{ marginTop: showJa ? 4 : 2 }}>
                <span lang="en" style={{ fontWeight: 500 }}>
                  {l.en}
                </span>
                <Audio text={l.en} lang="en" slow />
              </div>
            )}
            {showVi && (
              <div className="right-reading" style={{ marginTop: 6, fontSize: '0.9375rem' }}>
                {l.viNatural}
              </div>
            )}
          </li>
        ))}
      </ol>

      {visibleGlossary.length > 0 && (
        <div className="gloss">
          <h3 className="section-title" style={{ fontSize: '0.95rem' }}>
            Từ & cụm dễ hiểu sai trong hội thoại (chạm để xem chi tiết)
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {visibleGlossary.map((g, i) => (
              <button
                key={i}
                type="button"
                className="chip-btn"
                aria-pressed={selectedGloss?.surface === g.surface}
                onClick={() =>
                  setSelectedGloss((cur) => (cur?.surface === g.surface ? null : g))
                }
              >
                <strong lang={g.lang === 'ja' ? 'ja' : 'en'} className={g.lang === 'ja' ? 'jp' : undefined}>
                  {g.surface}
                </strong>
                <span className="muted">→ {g.contextMeaningVi}</span>
              </button>
            ))}
          </div>
          {selectedGloss && (
            <div className="well blur-swap">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <strong
                  lang={selectedGloss.lang === 'ja' ? 'ja' : 'en'}
                  className={selectedGloss.lang === 'ja' ? 'jp' : undefined}
                  style={{ fontSize: '1.125rem' }}
                >
                  {selectedGloss.surface}
                </strong>
                <span className={selectedGloss.lang === 'ja' ? 'muted romaji-aid' : 'ipa'}>
                  {selectedGloss.reading}
                </span>
                <span className="tag">{selectedGloss.grammarRole}</span>
              </div>
              <p className="right-reading" style={{ margin: '6px 0 4px' }}>
                Nghĩa sát ngữ cảnh: {selectedGloss.contextMeaningVi}
              </p>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--ink-2)' }}>
                {selectedGloss.whyNotLiteral}
              </p>
            </div>
          )}
        </div>
      )}

      {story.questions.length > 0 && (
        <div className="gloss">
          <h3 className="section-title" style={{ fontSize: '1rem' }}>
            Kiểm tra đọc hiểu & định vị dẫn chứng
          </h3>
          {story.questions.map((q, idx) => {
            const chosen = qAnswers[q.id];
            const done = chosen !== undefined;
            const right = chosen === q.correctIndex;
            const evLine = findEvidenceLine(q, idx);
            return (
              <div key={q.id} style={{ paddingTop: idx ? 12 : 4, borderTop: idx ? '1px solid var(--rule)' : undefined }}>
                <p style={{ margin: '0 0 8px', fontWeight: 700 }}>
                  <span className="num muted">{idx + 1}. </span>
                  {q.questionVi}
                </p>
                <div className="options">
                  {q.options.map((opt, oIdx) => {
                    const st = !done
                      ? undefined
                      : oIdx === q.correctIndex
                        ? 'right'
                        : oIdx === chosen
                          ? 'wrong'
                          : undefined;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        className="option"
                        data-state={st}
                        disabled={done}
                        onClick={() => setQAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      >
                        <span className="option__mark" aria-hidden>
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {done && (
                  <div className="question__explain" role="status" style={{ flexWrap: 'wrap', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: 8, flex: '1 1 240px' }}>
                      <Lightbulb aria-hidden style={{ color: right ? 'var(--ok)' : 'var(--red)' }} />
                      <span>
                        <strong style={{ color: right ? 'var(--ok)' : 'var(--red)' }}>
                          {right ? 'Hiểu đúng ý! ' : 'Coi chừng bẫy nghĩa! '}
                        </strong>
                        {q.explanationVi}
                      </span>
                    </div>
                    {evLine && (
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => jumpToEvidence(evLine)}
                      >
                        Định vị dẫn chứng trên bài đọc <ArrowUpRight aria-hidden />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TrapCard({ t }: { t: MisreadingTrap }) {
  const prefs = usePreferences();
  const jaOn = isLanguageActive(prefs, 'ja');

  return (
    <div className="trap">
      <span className="tag tag--red">{t.categoryLabel}</span>
      <div className="trap__sentence">
        <span lang="en">{highlight(t.sentenceEn, t.highlightPhrase)}</span>
        <Audio text={t.sentenceEn} lang="en" slow />
      </div>
      <p className="ipa">{t.sentenceIpa}</p>
      <div className="trap__readings">
        <span className="struck">
          <span className="sr-only">Hiểu sai: </span>
          {t.wrongReadingVi}
        </span>
        <span className="right-reading">
          <span className="sr-only">Nghĩa đúng: </span>
          {t.rightMeaningVi}
        </span>
      </div>
      <p className="trap__why">{t.whyExplanationVi}</p>
      <div className="trap__extra">
        {jaOn && (
          <span>
            Câu tiếng Nhật tương đương:{' '}
            <span lang="ja" className="jp" style={{ fontWeight: 600, color: 'var(--ink)' }}>
              {t.jpEquivalent}
            </span>{' '}
            <span className="muted romaji-aid">({t.jpReading})</span>{' '}
            <Audio text={t.jpEquivalent} lang="ja" slow />
          </span>
        )}
        <span>
          <strong>Mẹo nhớ nhanh:</strong> {t.memoryTipVi}
        </span>
      </div>
      <AddCard
        card={{
          type: 'trap',
          front: t.sentenceEn,
          frontReading: t.sentenceIpa,
          frontLang: 'en',
          backVi: t.rightMeaningVi,
          nuanceNote: t.whyExplanationVi,
          exampleJp: jaOn ? t.jpEquivalent : undefined,
          source: t.categoryLabel,
        }}
      />
    </div>
  );
}

function KanjiCard({ k }: { k: StarterKanji }) {
  const prefs = usePreferences();
  const enOn = isLanguageActive(prefs, 'en');

  return (
    <div className="kanji-card">
      <div>
        <div className="kanji-card__glyph" lang="ja">
          {k.kanji}
        </div>
        <div className="muted num" style={{ textAlign: 'center', fontSize: '0.75rem', marginTop: 4 }}>
          {k.strokeCount} nét
        </div>
      </div>
      <div style={{ display: 'grid', gap: 4, alignContent: 'start' }}>
        <div className="kanji-card__hv">ÂM HÁN VIỆT: {k.hanViet.toUpperCase()}</div>
        <div style={{ fontWeight: 700 }}>
          {k.meaningVi}
          {enOn && (
            <span className="muted" style={{ fontWeight: 500 }}>
              {' '}
              · {k.enMeaning}
            </span>
          )}
        </div>
        <div className="muted" style={{ fontSize: '0.8125rem' }}>
          Âm Kun: {k.kunyomi} · Âm On: {k.onyomi}
        </div>
        <p style={{ margin: '2px 0', fontSize: '0.875rem', color: 'var(--ink-2)' }}>{k.mnemonicVi}</p>
        {k.examples.map((e, i) => (
          <div key={i} style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span lang="ja" className="jp" style={{ fontWeight: 600, fontSize: '1rem' }}>
              <Ruby segments={e.furigana} fallback={e.jp} />
            </span>
            <Audio text={e.jp} lang="ja" />
            <span>{e.vi}</span>
          </div>
        ))}
        <div style={{ marginTop: 4 }}>
          <AddCard
            card={{
              type: 'jp',
              front: k.kanji,
              frontReading: `${k.hanViet} · ${k.kunyomi} / ${k.onyomi}`,
              frontLang: 'ja',
              backVi: k.meaningVi,
              nuanceNote: k.mnemonicVi,
              source: 'Kanji N5',
            }}
          />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- drills */

function BuildDrill({ d }: { d: SentenceBuildDrill }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState<null | boolean>(null);
  const lang = d.lang === 'ja' ? 'ja' : 'en';
  const sep = d.lang === 'ja' ? '' : ' ';
  const answer = picked.map((i) => d.scrambledChunks[i]);

  const check = () => {
    const ok = answer.join('|') === d.correctChunks.join('|');
    setChecked(ok);
    if (ok) speak(d.targetSentence, lang, 0.9);
  };
  const reset = () => {
    setPicked([]);
    setChecked(null);
  };

  return (
    <div className="drill">
      <p className="drill__prompt">{d.promptVi}</p>
      <p className="muted" style={{ fontSize: '0.8125rem', marginTop: 2 }}>
        Chạm từng mảnh theo đúng trật tự khung câu: {d.structurePattern}
      </p>
      <div
        className="drill__answer"
        data-state={checked === null ? undefined : checked ? 'right' : 'wrong'}
        aria-live="polite"
        aria-label="Câu bạn đang ráp"
      >
        {answer.length === 0 && (
          <span className="muted" style={{ fontSize: '0.875rem', paddingLeft: 4 }}>
            Các mảnh bạn chọn sẽ xếp vào đây…
          </span>
        )}
        {picked.map((idx, pos) => (
          <button
            key={`${idx}-${pos}`}
            type="button"
            className={`chip-btn${lang === 'ja' ? ' jp' : ''}`}
            lang={lang}
            aria-label={`Bỏ mảnh ${d.scrambledChunks[idx]}`}
            onClick={() => {
              setPicked((p) => p.filter((_, i) => i !== pos));
              setChecked(null);
            }}
          >
            {d.scrambledChunks[idx]}
          </button>
        ))}
      </div>
      <div className="drill__pool">
        {d.scrambledChunks.map((c, i) => {
          const used = picked.includes(i);
          return (
            <button
              key={i}
              type="button"
              className={`chip-btn${lang === 'ja' ? ' jp' : ''}`}
              lang={lang}
              data-used={used}
              disabled={used}
              onClick={() => {
                setPicked((p) => [...p, i]);
                setChecked(null);
              }}
            >
              {c}
            </button>
          );
        })}
      </div>
      <div className="drill__actions">
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={check}
          disabled={picked.length !== d.scrambledChunks.length}
        >
          Kiểm tra trật tự câu
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={reset}
          disabled={picked.length === 0}
        >
          <RotateCcw aria-hidden /> Xếp lại
        </button>
      </div>
      {checked !== null && (
        <div className="drill__result" role="status">
          <strong style={{ color: checked ? 'var(--ok)' : 'var(--red)' }}>
            {checked ? 'Đúng khung câu!' : 'Chưa đúng trật tự.'}
          </strong>
          {!checked && <span>Gợi ý: {d.hintVi}</span>}
          {checked && (
            <>
              <span lang={lang} className={lang === 'ja' ? 'jp' : undefined} style={{ fontWeight: 600 }}>
                {d.correctChunks.join(sep)}
              </span>
              <span className="muted romaji-aid">{d.targetReading}</span>
              <span>{d.grammarNoteVi}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function ListenDrill({ d }: { d: ListeningSpeakingDrill }) {
  const lang = d.lang === 'ja' ? 'ja' : 'en';
  const options = useMemo(() => {
    const all = [d.viNatural, ...d.distractorsVi];
    let h = 0;
    for (const ch of d.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const shift = h % all.length;
    return all.map((_, i) => all[(i + shift) % all.length]);
  }, [d]);
  const [choice, setChoice] = useState<string | null>(null);
  const [dictateOpen, setDictateOpen] = useState(false);
  const [speech, setSpeech] = useState<{
    state: 'idle' | 'listening' | 'done' | 'error';
    text?: string;
    score?: number;
  }>({ state: 'idle' });

  const say = () => {
    setSpeech({ state: 'listening' });
    startListening(lang, {
      onResult: (t) => setSpeech({ state: 'done', text: t, score: scoreTranscript(d.text, t, lang) }),
      onError: (m) => setSpeech({ state: 'error', text: m }),
      onEnd: () => setSpeech((s) => (s.state === 'listening' ? { state: 'idle' } : s)),
    });
  };

  return (
    <div className="drill">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => speak(d.text, lang, 0.92)}
        >
          <Volume2 aria-hidden /> Nghe tự nhiên
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => speak(d.text, lang, 0.62)}
        >
          Nghe chậm 0.6×
        </button>
        <span className="tag">{d.categoryLabel}</span>
      </div>
      <p className="drill__prompt" style={{ marginTop: 12 }}>
        Câu bạn vừa nghe có nghĩa đúng là gì?
      </p>
      <div className="options">
        {options.map((o, i) => {
          const state = choice === null ? undefined : o === d.viNatural ? 'right' : o === choice ? 'wrong' : undefined;
          return (
            <button
              key={i}
              type="button"
              className="option"
              data-state={state}
              disabled={choice !== null}
              onClick={() => setChoice(o)}
            >
              <span className="option__mark" aria-hidden>
                {String.fromCharCode(65 + i)}
              </span>
              <span>{o}</span>
            </button>
          );
        })}
      </div>
      {choice !== null && (
        <div className="drill__result blur-swap" role="status">
          <span
            lang={lang}
            className={lang === 'ja' ? 'jp' : undefined}
            style={{ fontWeight: 700, fontSize: '1.0625rem' }}
          >
            {d.text}
          </span>
          <span className={lang === 'en' ? 'ipa' : 'muted romaji-aid'}>{d.reading}</span>
          <span>
            <strong>Khẩu hình & nhịp đọc:</strong> {d.pronunciationTipVi}
          </span>
          {d.trapHintVi && <span style={{ color: 'var(--red)' }}>{d.trapHintVi}</span>}
          <div className="drill__actions">
            {isRecognitionSupported() && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={say}
                disabled={speech.state === 'listening'}
              >
                <Mic aria-hidden />
                {speech.state === 'listening' ? 'Đang nghe bạn nói…' : 'Đọc to để chấm phát âm'}
              </button>
            )}
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setDictateOpen((v) => !v)}
            >
              <Keyboard aria-hidden />
              {dictateOpen ? 'Ẩn gõ chính tả' : 'Gõ lại câu này'}
            </button>
          </div>
          {speech.state === 'done' && (
            <span>
              Máy nhận diện: “{speech.text}” · độ khớp âm <strong className="num">{speech.score}%</strong>
            </span>
          )}
          {speech.state === 'error' && <span style={{ color: 'var(--red)' }}>{speech.text}</span>}
          {dictateOpen && (
            <div style={{ marginTop: 8 }}>
              <InlineSpellingPad target={d.text} lang={lang} vi={d.viNatural} reading={d.reading} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

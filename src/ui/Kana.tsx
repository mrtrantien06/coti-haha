import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Check, Eraser, Eye, EyeOff, RotateCcw, Sparkles } from 'lucide-react';
import type { KanaRow } from '../data/japaneseData';
import { toggleKana, useProgress } from '../app/progress';
import { usePreferences } from '../app/preferences';
import { speak } from '../lib/speech';
import { AddCard, Audio } from './primitives';

export interface KanaInfo {
  char: string;
  romaji: string;
  viSound: string;
  mnemonicVi?: string;
  exampleWord: string;
  exampleReading: string;
  exampleVi: string;
  pairChar?: string;
  strokeCount?: number;
}

interface ChartProps {
  rows: { key: string; label: string; cells: (KanaInfo | null)[] }[];
  selected?: string;
  onSelect: (k: KanaInfo) => void;
  columns?: 5 | 3;
}

export function KanaChart({ rows, selected, onSelect, columns = 5 }: ChartProps) {
  const progress = useProgress();
  const known = new Set(progress.knownKana);
  return (
    <div className="kana-chart">
      {rows.map((row) => (
        <div key={row.key} className={`kana-row${columns === 3 ? ' kana-row--3' : ''}`}>
          <span className="kana-row__label">{row.label}</span>
          {row.cells.map((c, i) =>
            c ? (
              <button
                key={c.char}
                type="button"
                className="kana-cell"
                aria-pressed={selected === c.char}
                aria-label={`${c.char}, đọc là ${c.romaji}${known.has(c.char) ? ', đã thuộc' : ''}`}
                onClick={() => onSelect(c)}
              >
                <span className="kana-cell__char" lang="ja">
                  {c.char}
                </span>
                <span className="kana-cell__romaji">{c.romaji}</span>
                {known.has(c.char) && <span className="kana-cell__known" aria-hidden />}
              </button>
            ) : (
              <span key={`empty-${i}`} className="kana-cell kana-cell--empty" aria-hidden />
            )
          )}
        </div>
      ))}
    </div>
  );
}

export const fromKanaRows = (rows: KanaRow[]) =>
  rows.map((r) => ({ key: r.rowKey, label: r.rowLabel, cells: r.cells as (KanaInfo | null)[] }));

export function KanaDetail({ kana, layout = 'row' }: { kana: KanaInfo; layout?: 'row' | 'stack' }) {
  const progress = useProgress();
  const known = progress.knownKana.includes(kana.char);
  return (
    <div
      key={kana.char}
      className={`${layout === 'row' ? 'kana-detail ' : ''}blur-swap`}
      style={layout === 'stack' ? { display: 'grid', gap: 16 } : undefined}
    >
      <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
          <span className="kana-detail__glyph" lang="ja">
            {kana.char}
          </span>
          <div style={{ paddingBottom: 6 }}>
            <div className="kana-detail__romaji">{kana.romaji}</div>
            {kana.pairChar && (
              <div className="muted" style={{ fontSize: '0.875rem' }}>
                Cặp Hiragana/Katakana:{' '}
                <span lang="ja" className="jp" style={{ fontSize: '1.125rem', fontWeight: 600 }}>
                  {kana.pairChar}
                </span>
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Audio text={kana.char} lang="ja" slow size="md" label={`chữ ${kana.char}`} />
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            aria-pressed={known}
            onClick={() => toggleKana(kana.char)}
          >
            <Check aria-hidden />
            {known ? 'Đã thuộc chữ này' : 'Đánh dấu đã thuộc'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        <p style={{ margin: 0 }}>
          <strong>Khẩu hình & âm gần tiếng Việt:</strong> {kana.viSound}
        </p>
        {kana.mnemonicVi && (
          <p style={{ margin: 0 }}>
            <strong>Mẹo nhớ mặt chữ:</strong> {kana.mnemonicVi}
          </p>
        )}
        <div
          className="panel"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
        >
          <div>
            <div lang="ja" className="jp" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {kana.exampleWord}
            </div>
            <div className="muted" style={{ fontSize: '0.875rem' }}>
              <span className="romaji-aid">{kana.exampleReading} · </span>
              {kana.exampleVi}
            </div>
          </div>
          <Audio text={kana.exampleWord} lang="ja" slow label={kana.exampleWord} />
        </div>
        <KanaPad char={kana.char} strokes={kana.strokeCount} />
        <div>
          <AddCard
            card={{
              type: 'jp',
              front: `${kana.char} (${kana.exampleWord})`,
              frontReading: `${kana.romaji} · ${kana.exampleReading}`,
              frontLang: 'ja',
              backVi: `Chữ "${kana.romaji}" — Ví dụ: ${kana.exampleWord} (${kana.exampleVi})`,
              nuanceNote: kana.mnemonicVi,
              source: 'Bảng chữ Kana',
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function KanaPad({ char, strokes }: { char: string; strokes?: number }) {
  const prefs = usePreferences();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const activePointer = useRef<number | null>(null);
  const [ghost, setGhost] = useState(true);
  const [count, setCount] = useState(0);

  const strokeColor = prefs.theme === 'dark' ? '#EDEFF5' : '#151922';

  const fit = () => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const { width, height } = c.getBoundingClientRect();
    if (!width || !height) return;
    c.width = Math.round(width * dpr);
    c.height = Math.round(height * dpr);
    const ctx = c.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = Math.max(6, width / 25);
  };

  useEffect(() => {
    fit();
    setCount(0);
  }, [char, strokeColor]);

  const pos = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const clear = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    setCount(0);
  };

  return (
    <div className="kana-pad">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <strong style={{ fontSize: '0.9375rem' }}>Ô tập viết nét</strong>
        <span className="muted num" style={{ fontSize: '0.8125rem' }}>
          {strokes ? `${count}/${strokes} nét` : `${count} nét`}
        </span>
      </div>
      <div className="kana-pad__stage">
        {ghost && (
          <span className="kana-pad__ghost" lang="ja" aria-hidden>
            {char}
          </span>
        )}
        <canvas
          ref={canvasRef}
          aria-label={`Ô tập viết chữ ${char}. Dùng chuột hoặc ngón tay để viết.`}
          role="img"
          onPointerDown={(e) => {
            // Multi-touch protection (Emil Kowalski gesture rule)
            if (drawing.current) return;
            const ctx = e.currentTarget.getContext('2d')!;
            ctx.strokeStyle = strokeColor;
            e.currentTarget.setPointerCapture(e.pointerId);
            activePointer.current = e.pointerId;
            drawing.current = true;
            const p = pos(e);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + 0.01, p.y + 0.01);
            ctx.stroke();
          }}
          onPointerMove={(e) => {
            if (!drawing.current || activePointer.current !== e.pointerId) return;
            const ctx = e.currentTarget.getContext('2d')!;
            const p = pos(e);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }}
          onPointerUp={(e) => {
            if (activePointer.current !== e.pointerId) return;
            if (drawing.current) setCount((n) => n + 1);
            drawing.current = false;
            activePointer.current = null;
          }}
          onPointerCancel={() => {
            drawing.current = false;
            activePointer.current = null;
          }}
        />
      </div>
      <div className="kana-pad__tools">
        <button type="button" className="btn btn--secondary btn--sm" onClick={clear}>
          <Eraser aria-hidden /> Xoá nét
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          aria-pressed={ghost}
          onClick={() => setGhost((g) => !g)}
        >
          {ghost ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          {ghost ? 'Ẩn chữ mẫu mờ' : 'Hiện chữ mẫu mờ'}
        </button>
      </div>
    </div>
  );
}

/** Quick interactive recognition mini-quiz for beginners learning Kana from zero. */
export function KanaQuickQuiz({ pool, scriptLabel }: { pool: KanaInfo[]; scriptLabel: string }) {
  const [seed, setSeed] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);

  const round = useMemo(() => {
    if (pool.length < 4) return null;
    const targetIdx = (seed * 7 + 3) % pool.length;
    const target = pool[targetIdx];
    const distractors: KanaInfo[] = [];
    let step = 1;
    while (distractors.length < 3 && step < pool.length) {
      const cand = pool[(targetIdx + step * 5) % pool.length];
      if (cand.romaji !== target.romaji && !distractors.some((d) => d.romaji === cand.romaji)) {
        distractors.push(cand);
      }
      step++;
    }
    const raw = [target, ...distractors];
    const shift = seed % raw.length;
    const options = raw.map((_, i) => raw[(i + shift) % raw.length]);
    return { target, options };
  }, [pool, seed]);

  if (!round) return null;

  const pick = (romaji: string) => {
    if (chosen !== null) return;
    setChosen(romaji);
    if (romaji === round.target.romaji) {
      setStreak((s) => s + 1);
      speak(round.target.char, 'ja', 0.92);
    } else {
      setStreak(0);
    }
  };

  return (
    <section className="card" aria-labelledby="kana-quiz-h">
      <div className="card__head" style={{ marginBottom: 8 }}>
        <h2 id="kana-quiz-h" className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles aria-hidden width={17} height={17} style={{ color: 'var(--amber-ink)' }} />
          Phản xạ nhận mặt chữ {scriptLabel}
        </h2>
        <span className="tag tag--ok num">Đúng liên tiếp: {streak}</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20 }}>
        <div
          className="well"
          style={{
            width: 96,
            height: 96,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-kana)',
            fontSize: '3.25rem',
            lineHeight: 1,
          }}
          lang="ja"
        >
          {round.target.char}
        </div>
        <div style={{ flex: '1 1 240px', display: 'grid', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
            {round.options.map((opt) => {
              const state =
                chosen === null
                  ? undefined
                  : opt.romaji === round.target.romaji
                    ? 'right'
                    : opt.romaji === chosen
                      ? 'wrong'
                      : undefined;
              return (
                <button
                  key={opt.romaji}
                  type="button"
                  className="option"
                  style={{ justifyContent: 'center', fontWeight: 700 }}
                  data-state={state}
                  disabled={chosen !== null}
                  onClick={() => pick(opt.romaji)}
                >
                  {opt.romaji}
                </button>
              );
            })}
          </div>
          {chosen !== null && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontSize: '0.875rem' }}>
                <strong style={{ color: chosen === round.target.romaji ? 'var(--ok)' : 'var(--red)' }}>
                  {chosen === round.target.romaji ? 'Chuẩn xác! ' : `Chữ này đọc là "${round.target.romaji}". `}
                </strong>
                {round.target.mnemonicVi}
              </span>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  setChosen(null);
                  setSeed((s) => s + 1);
                }}
              >
                <RotateCcw aria-hidden /> Chữ tiếp theo
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

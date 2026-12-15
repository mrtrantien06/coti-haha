import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookmarkPlus,
  Check,
  ChevronDown,
  Info,
  Languages,
} from 'lucide-react';
import type {
  BilingualSentence,
  NewFlashcardInput,
  RubySegment,
  SentenceChunk,
  SyntaxRole,
} from '../types/learning';
import { AudioButton } from './AudioButton';

export interface SyntaxBridgeProps {
  sentence: BilingualSentence;
  showFurigana?: boolean;
  showRomaji?: boolean;
  showIpa?: boolean;
  onSaveFlashcard?: (card: NewFlashcardInput) => void;
  isSaved?: boolean;
  onTryInTranslator?: (text: string) => void;
}

const ROLE_META: Record<SyntaxRole, { label: string; className: string }> = {
  subject: { label: 'Chủ ngữ (S)', className: 'role-subject' },
  verb: { label: 'Động từ (V)', className: 'role-verb' },
  object: { label: 'Tân ngữ (O)', className: 'role-object' },
  time: { label: 'Thời gian', className: 'role-time' },
  place: { label: 'Địa điểm', className: 'role-place' },
  modifier: { label: 'Bổ ngữ / Sắc thái', className: 'role-modifier' },
  particle: { label: 'Trợ từ', className: 'role-particle' },
  aux: { label: 'Trợ động từ / Lịch sự', className: 'role-aux' },
};

const LEVEL_LABEL: Record<BilingualSentence['level'], string> = {
  zero: 'Mức số 0',
  roots: 'Củng cố gốc',
  daily: 'Đời sống',
};

const KANJI_REGEX = /[\u4E00-\u9FFF\u3400-\u4DBF々]/;
const HIRAGANA_REGEX = /^[\u3040-\u309Fー、。？！]+$/;

/**
 * Splits a Japanese chunk with a hiragana reading so furigana sits cleanly
 * over the Kanji prefix/stem instead of repeating trailing okurigana.
 */
function splitChunkRuby(surface: string, reading?: string): RubySegment[] {
  if (!reading || !KANJI_REGEX.test(surface) || !HIRAGANA_REGEX.test(reading)) {
    return [{ surface }];
  }

  let start = 0;
  while (
    start < surface.length &&
    start < reading.length &&
    surface[start] === reading[start]
  ) {
    start += 1;
  }

  let endSurf = surface.length;
  let endRead = reading.length;
  while (
    endSurf > start &&
    endRead > start &&
    surface[endSurf - 1] === reading[endRead - 1]
  ) {
    endSurf -= 1;
    endRead -= 1;
  }

  const segments: RubySegment[] = [];
  if (start > 0) {
    segments.push({ surface: surface.slice(0, start) });
  }
  const coreSurf = surface.slice(start, endSurf);
  const coreRead = reading.slice(start, endRead);
  if (coreSurf) {
    segments.push(coreRead ? { surface: coreSurf, ruby: coreRead } : { surface: coreSurf });
  }
  if (endSurf < surface.length) {
    segments.push({ surface: surface.slice(endSurf) });
  }
  return segments;
}

interface ActiveSelection {
  side: 'en' | 'jp';
  index: number;
  linkIndex: number;
}

export function SyntaxBridge({
  sentence,
  showFurigana = true,
  showRomaji = true,
  showIpa = true,
  onSaveFlashcard,
  isSaved = false,
  onTryInTranslator,
}: SyntaxBridgeProps) {
  const [hovered, setHovered] = useState<ActiveSelection | null>(null);
  const [pinned, setPinned] = useState<ActiveSelection | null>(null);
  const [showLiteral, setShowLiteral] = useState(false);

  const active = pinned ?? hovered;

  const isChunkMatched = (side: 'en' | 'jp', index: number, chunk: SentenceChunk): boolean => {
    if (!active) return false;
    if (active.linkIndex > 0 && chunk.linkIndex === active.linkIndex) return true;
    return active.side === side && active.index === index;
  };

  const handleTogglePin = (side: 'en' | 'jp', index: number, chunk: SentenceChunk) => {
    if (pinned && pinned.side === side && pinned.index === index) {
      setPinned(null);
      return;
    }
    setPinned({ side, index, linkIndex: chunk.linkIndex });
  };

  const activeEnChunks = active
    ? sentence.enChunks.filter((c, i) => isChunkMatched('en', i, c))
    : [];
  const activeJpChunks = active
    ? sentence.jpChunks.filter((c, i) => isChunkMatched('jp', i, c))
    : [];

  const primaryActiveChunk: SentenceChunk | null = active
    ? active.side === 'en'
      ? (sentence.enChunks[active.index] ?? null)
      : (sentence.jpChunks[active.index] ?? null)
    : null;

  const companionChunk: SentenceChunk | null = active
    ? active.side === 'en'
      ? (activeJpChunks[0] ?? null)
      : (activeEnChunks[0] ?? null)
    : null;

  const handleSave = () => {
    if (!onSaveFlashcard) return;
    onSaveFlashcard({
      type: 'bilingual',
      front: sentence.en,
      frontReading: sentence.enIpa,
      frontLang: 'en',
      backVi: sentence.viNatural,
      backSub: `${sentence.jp} (${sentence.jpRomaji})`,
      nuanceNote: sentence.trapWarning ?? sentence.grammarNote,
      exampleEn: sentence.en,
      exampleJp: sentence.jp,
      source: `Cầu câu · ${sentence.categoryLabel}`,
    });
  };

  return (
    <article className="kb-card p-4 sm:p-5 space-y-4">
      {/* Header row: category + level metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule-subtle)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border border-[var(--indigo-border)]">
            <ArrowLeftRight className="w-3.5 h-3.5" strokeWidth={1.85} />
            {sentence.categoryLabel}
          </span>
          <span className="text-xs font-medium px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] text-[var(--ink-tertiary)] border border-[var(--rule-subtle)]">
            {LEVEL_LABEL[sentence.level]}
          </span>
        </div>

        <span className="text-xs text-[var(--ink-muted)]">
          {pinned ? 'Đang ghim cụm từ — chạm lại để bỏ ghim' : 'Chạm hoặc rê chuột vào cụm từ để nối SVO ↔ SOV'}
        </span>
      </div>

      {/* Row 1: English SVO Chunks */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--indigo-seal)]">
              <span className="w-2 h-2 rounded-full bg-[var(--indigo-seal)]" aria-hidden="true" />
              Tiếng Anh · Trật tự S–V–O
            </span>
          </div>
          <AudioButton
            text={sentence.en}
            lang="en"
            label="Nghe Anh"
            showSlow
            variant="indigo"
            size="sm"
          />
        </div>

        <div className="flex flex-wrap items-stretch gap-2" role="group" aria-label="Các cụm từ tiếng Anh">
          {sentence.enChunks.map((chunk, idx) => {
            const matched = isChunkMatched('en', idx, chunk);
            const dimmed = Boolean(active) && !matched;
            const roleMeta = ROLE_META[chunk.role];

            return (
              <button
                key={`en-${idx}-${chunk.text}`}
                type="button"
                onMouseEnter={() => {
                  if (!pinned) setHovered({ side: 'en', index: idx, linkIndex: chunk.linkIndex });
                }}
                onMouseLeave={() => {
                  if (!pinned) setHovered(null);
                }}
                onFocus={() => {
                  if (!pinned) setHovered({ side: 'en', index: idx, linkIndex: chunk.linkIndex });
                }}
                onBlur={() => {
                  if (!pinned) setHovered(null);
                }}
                onClick={() => handleTogglePin('en', idx, chunk)}
                aria-pressed={pinned?.side === 'en' && pinned.index === idx}
                className={`kb-press group min-h-10 px-3 py-2 rounded-[var(--radius-control)] border text-left cursor-pointer transition-[transform,opacity,background-color,border-color,color] duration-150 ${
                  matched
                    ? `${roleMeta.className} ring-2 ring-[var(--rule-focus)] -translate-y-0.5`
                    : 'bg-[var(--paper-surface)] border-[var(--rule-strong)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]'
                } ${dimmed ? 'opacity-50' : 'opacity-100'}`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="font-editorial text-[17px] leading-snug font-medium">
                    {chunk.text}
                  </span>
                  {chunk.linkIndex > 0 && (
                    <span
                      className={`tabular-nums text-[11px] font-semibold px-1.5 py-0.5 rounded-[var(--radius-pill)] ${
                        matched
                          ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)]'
                          : 'bg-[var(--paper-inset)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {chunk.linkIndex}
                    </span>
                  )}
                </div>
                <div className="text-[11px] leading-tight mt-0.5 text-[var(--ink-tertiary)]">
                  {chunk.viGloss}
                </div>
              </button>
            );
          })}
        </div>

        {showIpa && (
          <p className="font-ipa text-xs text-[var(--ink-tertiary)] pl-0.5 break-words">
            {sentence.enIpa}
          </p>
        )}
      </div>

      {/* Row 2: Japanese SOV Chunks with native <ruby> Furigana */}
      <div className="space-y-2 pt-3 border-t border-[var(--rule-subtle)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--jp-jade)]">
              <span className="w-2 h-2 rounded-full bg-[var(--jp-jade)]" aria-hidden="true" />
              Tiếng Nhật · Trật tự S–O–V
            </span>
          </div>
          <AudioButton
            text={sentence.jp}
            lang="ja"
            label="Nghe Nhật"
            showSlow
            variant="jade"
            size="sm"
          />
        </div>

        <div className="flex flex-wrap items-stretch gap-2" role="group" aria-label="Các cụm từ tiếng Nhật">
          {sentence.jpChunks.map((chunk, idx) => {
            const matched = isChunkMatched('jp', idx, chunk);
            const dimmed = Boolean(active) && !matched;
            const roleMeta = ROLE_META[chunk.role];
            const rubyParts = showFurigana
              ? splitChunkRuby(chunk.text, chunk.reading)
              : [{ surface: chunk.text }];

            return (
              <button
                key={`jp-${idx}-${chunk.text}`}
                type="button"
                onMouseEnter={() => {
                  if (!pinned) setHovered({ side: 'jp', index: idx, linkIndex: chunk.linkIndex });
                }}
                onMouseLeave={() => {
                  if (!pinned) setHovered(null);
                }}
                onFocus={() => {
                  if (!pinned) setHovered({ side: 'jp', index: idx, linkIndex: chunk.linkIndex });
                }}
                onBlur={() => {
                  if (!pinned) setHovered(null);
                }}
                onClick={() => handleTogglePin('jp', idx, chunk)}
                aria-pressed={pinned?.side === 'jp' && pinned.index === idx}
                className={`kb-press group min-h-10 px-3 py-2 rounded-[var(--radius-control)] border text-left cursor-pointer transition-[transform,opacity,background-color,border-color,color] duration-150 ${
                  matched
                    ? `${roleMeta.className} ring-2 ring-[var(--rule-focus)] -translate-y-0.5`
                    : 'bg-[var(--paper-surface)] border-[var(--rule-strong)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]'
                } ${dimmed ? 'opacity-50' : 'opacity-100'}`}
              >
                <div className="flex items-baseline gap-1.5">
                  <span className="font-jp text-[18px] leading-relaxed font-medium">
                    {rubyParts.map((seg, sIdx) =>
                      seg.ruby ? (
                        <ruby key={sIdx}>
                          {seg.surface}
                          <rt>{seg.ruby}</rt>
                        </ruby>
                      ) : (
                        <span key={sIdx}>{seg.surface}</span>
                      )
                    )}
                  </span>
                  {chunk.linkIndex > 0 && (
                    <span
                      className={`tabular-nums text-[11px] font-semibold px-1.5 py-0.5 rounded-[var(--radius-pill)] ${
                        matched
                          ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)]'
                          : 'bg-[var(--paper-inset)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {chunk.linkIndex}
                    </span>
                  )}
                </div>
                <div className="text-[11px] leading-tight mt-0.5 text-[var(--ink-tertiary)]">
                  {chunk.viGloss}
                </div>
              </button>
            );
          })}
        </div>

        {showRomaji && (
          <p className="font-ipa text-xs text-[var(--jp-jade)] pl-0.5 break-words">
            {sentence.jpRomaji}
          </p>
        )}
      </div>

      {/* Live Inline Syntax Inspector (flat editorial divider band — zero nested card borders) */}
      <div className="border-t border-[var(--rule-subtle)] pt-3.5 min-h-[72px] flex flex-col justify-center">
        {primaryActiveChunk ? (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-[var(--radius-pill)] ${ROLE_META[primaryActiveChunk.role].className}`}
              >
                {ROLE_META[primaryActiveChunk.role].label}
              </span>

              <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-[var(--ink-primary)]">
                {activeEnChunks.length > 0 && (
                  <span className="font-editorial text-[var(--indigo-seal)]">
                    {activeEnChunks.map((c) => c.text).join(' · ')}
                  </span>
                )}
                {activeEnChunks.length > 0 && activeJpChunks.length > 0 && (
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" strokeWidth={1.75} />
                )}
                {activeJpChunks.length > 0 && (
                  <span className="font-jp text-[var(--jp-jade)]">
                    {activeJpChunks.map((c) => c.text).join(' ')}
                  </span>
                )}
                <span className="text-[var(--ink-muted)]">·</span>
                <span className="text-[var(--vi-anchor)] font-semibold">
                  {primaryActiveChunk.viGloss}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
              {primaryActiveChunk.note}
              {companionChunk?.note && companionChunk.note !== primaryActiveChunk.note ? (
                <span className="text-[var(--ink-tertiary)]"> — {companionChunk.note}</span>
              ) : null}
              {active && active.linkIndex === 0 ? (
                <span className="text-[var(--ink-tertiary)]">
                  {' '}
                  (Yếu tố ngữ pháp riêng của {active.side === 'jp' ? 'tiếng Nhật' : 'tiếng Anh'} — ngôn ngữ kia không cần từ riêng.)
                </span>
              ) : null}
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[var(--ink-secondary)]">
            <Info className="w-4 h-4 text-[var(--indigo-seal)] shrink-0 mt-0.5" strokeWidth={1.8} />
            <p className="leading-relaxed">
              <strong className="font-semibold text-[var(--ink-primary)]">Cầu cú pháp: </strong>
              {sentence.grammarNote}
            </p>
          </div>
        )}
      </div>

      {/* Prominent Natural Vietnamese Anchor (edge-to-edge tonal band, no nested box) */}
      <div className="-mx-4 sm:-mx-5 px-4 sm:px-5 py-3 border-y border-[var(--vi-border)] bg-[var(--vi-soft)] space-y-1">
        <div className="text-xs font-medium text-[var(--vi-anchor)]">
          Nghĩa tiếng Việt chuẩn sát ngữ cảnh
        </div>
        <p className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] leading-snug">
          {sentence.viNatural}
        </p>
      </div>

      {/* Optional Misreading Trap Warning (flat inline notice, no nested card) */}
      {sentence.trapWarning && (
        <div className="flex items-start gap-2.5 py-1 text-[var(--ink-primary)]">
          <AlertTriangle
            className="w-4 h-4 text-[var(--trap-vermilion)] shrink-0 mt-0.5"
            strokeWidth={1.85}
          />
          <p className="text-xs sm:text-[13px] leading-relaxed">
            <span className="font-semibold text-[var(--trap-vermilion)]">Lưu ý dễ hiểu nhầm: </span>
            {sentence.trapWarning}
          </p>
        </div>
      )}

      {/* Literal vs Natural comparison toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowLiteral((prev) => !prev)}
          aria-expanded={showLiteral}
          className="kb-press inline-flex items-center gap-1.5 min-h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium text-[var(--ink-secondary)] bg-[var(--paper-surface)] border border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] cursor-pointer"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              showLiteral ? 'rotate-180' : ''
            }`}
            strokeWidth={1.85}
          />
          <span>So sánh dịch từng chữ (dễ hiểu sai)</span>
        </button>

        {showLiteral && (
          <div className="kb-enter mt-2.5 pt-3 border-t border-[var(--rule-subtle)] space-y-2.5 text-xs sm:text-[13px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="font-semibold text-[var(--trap-vermilion)]">
                  Dịch máy từng chữ (thô & dễ lệch ý)
                </div>
                <p className="text-[var(--ink-secondary)] leading-relaxed">{sentence.viLiteral}</p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[var(--ok-moss)]">
                  Hiểu đúng theo ngữ cảnh tự nhiên
                </div>
                <p className="text-[var(--ink-primary)] font-medium leading-relaxed">
                  {sentence.viNatural}
                </p>
              </div>
            </div>
            <p className="pt-2 border-t border-[var(--rule-subtle)] text-[var(--ink-tertiary)] leading-relaxed">
              {sentence.grammarNote}
            </p>
          </div>
        )}
      </div>

      {/* Action Footer */}
      {(onSaveFlashcard || onTryInTranslator) && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--rule-subtle)]">
          <div className="flex flex-wrap items-center gap-2">
            {onSaveFlashcard && (
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaved}
                className={`kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer disabled:cursor-default ${
                  isSaved
                    ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                    : 'bg-[var(--indigo-seal)] text-[var(--paper-surface)] border-transparent hover:bg-[var(--indigo-seal-hover)]'
                }`}
              >
                {isSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Đã lưu vào thẻ SRS</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.85} />
                    <span>Lưu thẻ SRS</span>
                  </>
                )}
              </button>
            )}

            {onTryInTranslator && (
              <button
                type="button"
                onClick={() => onTryInTranslator(sentence.en)}
                className="kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5 text-[var(--indigo-seal)]" strokeWidth={1.85} />
                <span>Phân tích trong Dịch sát nghĩa</span>
              </button>
            )}
          </div>

          {onTryInTranslator && (
            <button
              type="button"
              onClick={() => onTryInTranslator(sentence.jp)}
              className="kb-press inline-flex items-center gap-1.5 h-9 px-2.5 rounded-[var(--radius-control)] text-xs font-medium text-[var(--jp-jade)] hover:bg-[var(--jp-soft)] cursor-pointer"
            >
              <span>Phân tích câu Nhật</span>
            </button>
          )}
        </div>
      )}
    </article>
  );
}

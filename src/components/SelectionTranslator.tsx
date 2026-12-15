import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Copy,
  Languages,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import type {
  QuickSelectionTranslation,
  QuickTargetMode,
} from '../lib/translator';
import type { LangCode, NewFlashcardInput } from '../types/learning';

export type SelectionTriggerMode = 'instant' | 'button';

export interface SelectionTranslatorProps {
  enabled: boolean;
  sourceLang: LangCode | 'auto';
  targetMode: QuickTargetMode;
  triggerMode: SelectionTriggerMode;
  onChangeSourceLang: (lang: LangCode | 'auto') => void;
  onChangeTargetMode: (mode: QuickTargetMode) => void;
  onChangeTriggerMode: (mode: SelectionTriggerMode) => void;
  onSaveFlashcard: (card: NewFlashcardInput) => void;
  savedFronts: Set<string>;
  onOpenFullTranslator: (text: string) => void;
}

interface AnchorRect {
  left: number;
  top: number;
  bottom: number;
  centerX: number;
}

const SOURCE_OPTIONS: { value: LangCode | 'auto'; label: string }[] = [
  { value: 'auto', label: 'Tự động' },
  { value: 'en', label: 'Tiếng Anh' },
  { value: 'ja', label: 'Tiếng Nhật' },
  { value: 'vi', label: 'Tiếng Việt' },
];

export const TARGET_MODE_OPTIONS: { value: QuickTargetMode; label: string; shortLabel: string }[] = [
  { value: 'vi', label: 'Tiếng Việt (sát nghĩa)', shortLabel: '→ Tiếng Việt' },
  { value: 'en', label: 'Tiếng Anh', shortLabel: '→ Tiếng Anh' },
  { value: 'ja', label: 'Tiếng Nhật (kèm Romaji)', shortLabel: '→ Tiếng Nhật' },
  { value: 'vi+alt', label: 'Việt + Song ngữ', shortLabel: '→ Việt + Song ngữ' },
  { value: 'en+ja', label: 'Song ngữ Anh + Nhật', shortLabel: '→ Anh + Nhật' },
];

const LANG_NAME: Record<LangCode, string> = {
  en: 'Tiếng Anh',
  ja: 'Tiếng Nhật',
  vi: 'Tiếng Việt',
};

function isEditableOrIgnored(node: Node | null): boolean {
  let el: HTMLElement | null =
    node && node.nodeType === Node.ELEMENT_NODE
      ? (node as HTMLElement)
      : node?.parentElement ?? null;

  while (el) {
    if (el.dataset.selectionTranslator === 'true') return true;
    const tag = el.tagName;
    if (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      tag === 'CANVAS' ||
      el.isContentEditable
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

function extractContextSentence(range: Range, selected: string): string {
  try {
    let container: Node | null = range.commonAncestorContainer;
    while (container && container.nodeType !== Node.ELEMENT_NODE) {
      container = container.parentElement;
    }
    const el = container as HTMLElement | null;
    if (!el) return '';
    const block =
      el.closest('p, li, td, blockquote, article, h1, h2, h3, h4, div') ?? el;
    const full = (block.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!full || full.length <= selected.length) return '';
    if (full.length <= 260) return full;

    const idx = full.toLowerCase().indexOf(selected.toLowerCase());
    if (idx === -1) return full.slice(0, 220);
    const start = Math.max(0, idx - 80);
    const end = Math.min(full.length, idx + selected.length + 100);
    return full.slice(start, end);
  } catch {
    return '';
  }
}

export function SelectionTranslator({
  enabled,
  sourceLang,
  targetMode,
  triggerMode,
  onChangeSourceLang,
  onChangeTargetMode,
  onChangeTriggerMode,
  onSaveFlashcard,
  savedFronts,
  onOpenFullTranslator,
}: SelectionTranslatorProps) {
  const [selectedText, setSelectedText] = useState<string>('');
  const [contextSentence, setContextSentence] = useState<string>('');
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);
  const [phase, setPhase] = useState<'closed' | 'pill' | 'open'>('closed');

  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<QuickSelectionTranslation | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const popoverRef = useRef<HTMLDivElement | null>(null);
  const requestIdRef = useRef<number>(0);

  const closePopover = useCallback(() => {
    setPhase('closed');
    setAnchor(null);
    setSelectedText('');
    setContextSentence('');
    setResult(null);
    setLoading(false);
    setCopied(false);
  }, []);

  const runTranslate = useCallback(
    async (
      text: string,
      src: LangCode | 'auto',
      tgt: QuickTargetMode,
      ctx: string
    ) => {
      const clean = text.trim();
      if (!clean) return;
      const reqId = ++requestIdRef.current;
      setLoading(true);
      setCopied(false);
      try {
        const { quickTranslateSelection } = await import('../lib/translator');
        const res = await quickTranslateSelection(clean, src, tgt, ctx);
        if (requestIdRef.current === reqId) {
          setResult(res);
          setLoading(false);
        }
      } catch {
        if (requestIdRef.current === reqId) {
          setLoading(false);
        }
      }
    },
    []
  );

  // Re-translate live whenever user changes source/target language while popover is open
  useEffect(() => {
    if (phase === 'open' && selectedText) {
      void runTranslate(selectedText, sourceLang, targetMode, contextSentence);
    }
  }, [phase, selectedText, sourceLang, targetMode, contextSentence, runTranslate]);

  // Close immediately when feature disabled
  useEffect(() => {
    if (!enabled && phase !== 'closed') {
      closePopover();
    }
  }, [enabled, phase, closePopover]);

  // Listen for text selection across the document
  useEffect(() => {
    if (!enabled) return;

    const inspectSelection = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        return;
      }

      if (
        isEditableOrIgnored(sel.anchorNode) ||
        isEditableOrIgnored(sel.focusNode)
      ) {
        return;
      }

      const raw = sel.toString().replace(/\s+/g, ' ').trim();
      if (!raw || raw.length < 1) return;
      // Ignore pure punctuation/numbers
      if (!/[a-zA-Z\u00C0-\u1EF9\u3040-\u30FF\u4E00-\u9FFF]/.test(raw)) return;

      const textToTranslate = raw.length > 320 ? raw.slice(0, 320) : raw;
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      const ctx = extractContextSentence(range, textToTranslate);

      setAnchor({
        left: rect.left,
        top: rect.top,
        bottom: rect.bottom,
        centerX: rect.left + rect.width / 2,
      });
      setSelectedText(textToTranslate);
      setContextSentence(ctx);

      if (triggerMode === 'instant') {
        setPhase('open');
      } else {
        setPhase('pill');
      }
    };

    let timer: number | null = null;
    const scheduleInspect = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(inspectSelection, 35);
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (popoverRef.current?.contains(e.target as Node)) return;
      scheduleInspect();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePopover();
        return;
      }
      if (e.shiftKey || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        scheduleInspect();
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (popoverRef.current?.contains(e.target as Node)) return;
      if (phase !== 'closed') {
        closePopover();
      }
    };

    const handleScroll = () => {
      if (phase !== 'closed') {
        closePopover();
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keyup', handleKeyUp);
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      if (timer !== null) window.clearTimeout(timer);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('keyup', handleKeyUp);
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [enabled, triggerMode, phase, closePopover]);

  if (!enabled || phase === 'closed' || !anchor) {
    return null;
  }

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  // Compact floating trigger pill mode
  if (phase === 'pill') {
    const pillWidth = 134;
    const clampedLeft = Math.max(12, Math.min(vw - pillWidth - 12, anchor.centerX - pillWidth / 2));
    const showAbove = anchor.top > 56;
    const topPos = showAbove ? anchor.top - 46 : Math.min(vh - 52, anchor.bottom + 10);

    return (
      <div
        ref={popoverRef}
        data-selection-translator="true"
        style={{
          left: `${clampedLeft}px`,
          top: `${topPos}px`,
          transformOrigin: showAbove ? 'bottom center' : 'top center',
        }}
        className="kb-enter fixed z-50"
      >
        <button
          type="button"
          onClick={() => setPhase('open')}
          className="kb-press h-9 px-3 rounded-[var(--radius-pill)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] shadow-[var(--shadow-popover)] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
        >
          <Languages className="w-3.5 h-3.5" strokeWidth={2} />
          <span>Dịch nhanh</span>
        </button>
      </div>
    );
  }

  // Full origin-aware floating translation popover — dynamically bounded to viewport (never clips top or bottom)
  const popWidth = Math.min(376, vw - 24);
  const clampedLeft = Math.max(12, Math.min(vw - popWidth - 12, anchor.centerX - popWidth / 2));
  const spaceAbove = Math.max(0, anchor.top - 20);
  const spaceBelow = Math.max(0, vh - anchor.bottom - 20);
  const preferAbove = spaceAbove >= 340 || spaceAbove >= spaceBelow;
  const availableHeight = preferAbove ? spaceAbove : spaceBelow;
  const maxPopHeight = Math.max(220, Math.min(440, availableHeight));

  const positionStyle: React.CSSProperties = preferAbove
    ? {
        left: `${clampedLeft}px`,
        bottom: `${Math.max(12, vh - anchor.top + 10)}px`,
        width: `${popWidth}px`,
        maxHeight: `${maxPopHeight}px`,
        transformOrigin: 'bottom center',
      }
    : {
        left: `${clampedLeft}px`,
        top: `${Math.max(12, Math.min(vh - maxPopHeight - 12, anchor.bottom + 10))}px`,
        width: `${popWidth}px`,
        maxHeight: `${maxPopHeight}px`,
        transformOrigin: 'top center',
      };

  const trimmedFront = selectedText.trim();
  const isSaved =
    savedFronts.has(trimmedFront) || savedFronts.has(trimmedFront.toLowerCase());

  const canSwap =
    sourceLang !== 'auto' &&
    (targetMode === 'vi' || targetMode === 'en' || targetMode === 'ja') &&
    sourceLang !== targetMode;

  const handleSwap = () => {
    if (!canSwap) return;
    const prevSource = sourceLang;
    const prevTarget = targetMode as LangCode;
    onChangeSourceLang(prevTarget);
    onChangeTargetMode(prevSource);
  };

  const handleCopy = async () => {
    if (!result?.primaryText) return;
    try {
      await navigator.clipboard.writeText(result.primaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const handleSave = () => {
    if (!result || isSaved) return;
    const frontLang: LangCode = result.sourceLang;
    const cardType: NewFlashcardInput['type'] =
      result.traps.length > 0
        ? 'trap'
        : frontLang === 'ja'
          ? 'jp'
          : frontLang === 'en'
            ? 'en'
            : 'bilingual';

    const backVi =
      result.primaryLang === 'vi'
        ? result.primaryText
        : frontLang === 'vi'
          ? result.sourceText
          : result.primaryText;

    const backSub =
      result.primaryLang !== 'vi'
        ? `${result.primaryText}${result.primaryReading ? ` (${result.primaryReading})` : ''}`
        : result.secondaryText
          ? `${result.secondaryText}${result.secondaryReading ? ` (${result.secondaryReading})` : ''}`
          : undefined;

    onSaveFlashcard({
      type: cardType,
      front: result.sourceText,
      frontReading: result.sourceReading,
      frontLang,
      backVi,
      backSub,
      nuanceNote:
        result.traps[0]?.explanation ||
        result.contextHint ||
        (result.literalVi ? `Lưu ý nghĩa đen: ${result.literalVi}` : undefined),
      exampleEn: frontLang === 'en' ? contextSentence || result.sourceText : undefined,
      exampleJp: frontLang === 'ja' ? contextSentence || result.sourceText : undefined,
      source: 'Dịch bôi đen nhanh',
    });
  };

  const primaryBadgeTone =
    result?.primaryLang === 'vi'
      ? 'text-[var(--vi-anchor)]'
      : result?.primaryLang === 'ja'
        ? 'text-[var(--jp-jade)]'
        : 'text-[var(--indigo-seal)]';

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label="Dịch nhanh văn bản đã bôi đen"
      data-selection-translator="true"
      style={positionStyle}
      className="kb-enter fixed z-50 flex flex-col rounded-[var(--radius-card)] bg-[var(--paper-surface)] shadow-[var(--shadow-popover)] border border-[var(--rule-strong)] text-[var(--ink-primary)] overflow-hidden"
    >
      {/* Top Language Selector Bar */}
      <div className="shrink-0 px-3 py-2 bg-[var(--paper-canvas)] border-b border-[var(--rule-subtle)] flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 min-w-0 flex-1">
          <select
            aria-label="Chọn ngôn ngữ nguồn"
            value={sourceLang}
            onChange={(e) => onChangeSourceLang(e.target.value as LangCode | 'auto')}
            className="h-8 max-w-[104px] px-2 rounded-[6px] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer truncate"
          >
            {SOURCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSwap}
            disabled={!canSwap}
            title={canSwap ? 'Đảo chiều ngôn ngữ' : 'Chiều dịch'}
            aria-label="Đảo chiều ngôn ngữ"
            className="kb-press w-7 h-8 shrink-0 rounded-[6px] inline-flex items-center justify-center text-[var(--ink-tertiary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] disabled:opacity-50 cursor-pointer disabled:cursor-default"
          >
            {canSwap ? (
              <ArrowLeftRight className="w-3.5 h-3.5" strokeWidth={1.85} />
            ) : (
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.85} />
            )}
          </button>

          <select
            aria-label="Chọn ngôn ngữ dịch đích"
            value={targetMode}
            onChange={(e) => onChangeTargetMode(e.target.value as QuickTargetMode)}
            className="h-8 min-w-0 flex-1 px-2 rounded-[6px] border border-[var(--indigo-border)] bg-[var(--indigo-soft)] text-xs font-semibold text-[var(--indigo-seal)] cursor-pointer truncate"
          >
            {TARGET_MODE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={closePopover}
          aria-label="Đóng cửa sổ dịch nhanh"
          className="kb-press w-8 h-8 shrink-0 rounded-[6px] inline-flex items-center justify-center text-[var(--ink-tertiary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.85} />
        </button>
      </div>

      {/* Body */}
      <div className="p-3.5 space-y-3 flex-1 min-h-0 overflow-y-auto">
        {/* Highlighted Source Phrase + Audio */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="text-[11px] font-medium text-[var(--ink-tertiary)]">
              Đang bôi đen · {result ? LANG_NAME[result.sourceLang] : 'Đang nhận diện'}
            </div>
            <p
              className={`text-[15px] font-semibold text-[var(--ink-primary)] leading-snug break-words ${
                result?.sourceLang === 'ja'
                  ? 'font-jp'
                  : result?.sourceLang === 'en'
                    ? 'font-editorial'
                    : ''
              }`}
            >
              {selectedText}
            </p>
            {result?.sourceReading && (
              <p className="font-ipa text-xs text-[var(--ink-tertiary)] break-words">
                {result.sourceReading}
              </p>
            )}
          </div>

          <AudioButton
            text={selectedText}
            lang={result?.sourceLang ?? (sourceLang === 'auto' ? 'en' : sourceLang)}
            showSlow
            size="sm"
            variant={result?.sourceLang === 'ja' ? 'jade' : 'indigo'}
          />
        </div>

        {/* Translation Output */}
        <div className="pt-2.5 border-t border-[var(--rule-subtle)] space-y-2.5">
          {loading ? (
            <div className="py-3 flex items-center gap-2 text-xs text-[var(--ink-tertiary)]">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--indigo-seal)]" />
              <span>Đang dịch sát nghĩa...</span>
            </div>
          ) : result ? (
            <>
              {/* Primary translation */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className={`text-[11px] font-semibold ${primaryBadgeTone}`}>
                    {LANG_NAME[result.primaryLang]}
                    {result.effectiveTarget !== targetMode && (
                      <span className="font-normal text-[var(--ink-tertiary)]">
                        {' '}
                        (tự đổi để tránh trùng ngôn ngữ gốc)
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[15px] font-semibold text-[var(--ink-primary)] leading-snug break-words ${
                      result.primaryLang === 'ja' ? 'font-jp' : ''
                    }`}
                  >
                    {result.primaryText}
                  </p>
                  {result.primaryReading && (
                    <p className="font-ipa text-xs text-[var(--jp-jade)] break-words">
                      {result.primaryReading}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <AudioButton
                    text={result.primaryText}
                    lang={result.primaryLang}
                    size="sm"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    title="Sao chép bản dịch"
                    aria-label="Sao chép bản dịch"
                    className="kb-press w-9 h-9 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] hover:bg-[var(--paper-hover)] inline-flex items-center justify-center text-[var(--ink-secondary)] cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[var(--ok-moss)]" strokeWidth={2} />
                    ) : (
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.85} />
                    )}
                  </button>
                </div>
              </div>

              {/* Secondary companion translation (when dual mode active) */}
              {result.secondaryLang && result.secondaryText && (
                <div className="pt-2 border-t border-[var(--rule-subtle)] flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div
                      className={`text-[11px] font-semibold ${
                        result.secondaryLang === 'ja'
                          ? 'text-[var(--jp-jade)]'
                          : 'text-[var(--indigo-seal)]'
                      }`}
                    >
                      {LANG_NAME[result.secondaryLang]} (song hành)
                    </div>
                    <p
                      className={`text-sm font-medium text-[var(--ink-primary)] leading-snug break-words ${
                        result.secondaryLang === 'ja' ? 'font-jp' : 'font-editorial'
                      }`}
                    >
                      {result.secondaryText}
                    </p>
                    {result.secondaryReading && (
                      <p className="font-ipa text-xs text-[var(--jp-jade)] break-words">
                        {result.secondaryReading}
                      </p>
                    )}
                  </div>
                  <AudioButton
                    text={result.secondaryText}
                    lang={result.secondaryLang}
                    size="sm"
                    variant={result.secondaryLang === 'ja' ? 'jade' : 'indigo'}
                  />
                </div>
              )}

              {/* Literal contrast if relevant */}
              {result.literalVi && (
                <p className="text-xs text-[var(--ink-tertiary)] leading-relaxed">
                  <span className="font-medium text-[var(--trap-vermilion)]">Nghĩa đen từng chữ: </span>
                  {result.literalVi}
                </p>
              )}

              {/* Dictionary POS alternative shades */}
              {result.dictionary.length > 0 && (
                <div className="pt-2 border-t border-[var(--rule-subtle)] space-y-1">
                  {result.dictionary.slice(0, 2).map((group, idx) => (
                    <div key={`${group.pos}-${idx}`} className="text-xs leading-relaxed">
                      <span className="inline-block font-semibold text-[var(--ink-secondary)] mr-1.5">
                        {group.pos}:
                      </span>
                      <span className="text-[var(--ink-tertiary)]">
                        {group.terms.slice(0, 4).join(', ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Context hint or Misreading Trap callout */}
              {(result.traps[0] || result.contextHint) && (
                <div className="rounded-[var(--radius-control)] bg-[var(--trap-soft)] border border-[var(--trap-border)] px-2.5 py-2 flex items-start gap-2 text-xs">
                  <AlertTriangle
                    className="w-3.5 h-3.5 text-[var(--trap-vermilion)] shrink-0 mt-0.5"
                    strokeWidth={1.9}
                  />
                  <div className="space-y-0.5 min-w-0">
                    {result.traps[0] ? (
                      <>
                        <div className="font-semibold text-[var(--trap-vermilion)]">
                          {result.traps[0].title}
                        </div>
                        <p className="text-[var(--ink-secondary)] leading-relaxed">
                          {result.traps[0].explanation}
                        </p>
                      </>
                    ) : (
                      <p className="text-[var(--ink-secondary)] leading-relaxed">
                        {result.contextHint}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>

      {/* Footer CTA Bar: Save to SRS + Deep Analysis + Trigger mode switch */}
      <div className="shrink-0 px-3.5 py-2.5 bg-[var(--paper-canvas)] border-t border-[var(--rule-subtle)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || !result || isSaved}
            className={`kb-press h-9 px-3 rounded-[var(--radius-control)] text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer disabled:cursor-default ${
              isSaved
                ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                : 'bg-[var(--indigo-seal)] text-[var(--paper-surface)] border-transparent hover:bg-[var(--indigo-seal-hover)]'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Đã lưu SRS</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Thêm vào Từ vựng</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              const q = selectedText;
              closePopover();
              onOpenFullTranslator(q);
            }}
            className="kb-press h-9 px-2.5 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] hover:bg-[var(--paper-hover)] text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Phân tích sâu</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.85} />
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            onChangeTriggerMode(triggerMode === 'instant' ? 'button' : 'instant')
          }
          title={
            triggerMode === 'instant'
              ? 'Đang tự dịch ngay khi bôi đen. Bấm để chuyển sang chế độ hiện nút "Dịch nhanh".'
              : 'Đang hiện nút "Dịch nhanh". Bấm để tự dịch ngay khi bôi đen.'
          }
          className="kb-press h-8 px-2 rounded-[6px] text-[11px] font-medium text-[var(--ink-tertiary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 cursor-pointer"
        >
          <Sparkles className="w-3 h-3 text-[var(--jp-jade)]" strokeWidth={1.85} />
          <span>{triggerMode === 'instant' ? 'Tự dịch' : 'Hiện nút'}</span>
        </button>
      </div>
    </div>
  );
}

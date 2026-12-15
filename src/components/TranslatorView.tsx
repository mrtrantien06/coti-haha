import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CornerDownLeft,
  Languages,
  Layers,
  Loader2,
  Mic,
  MicOff,
  Trash2,
  X,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import { isRecognitionSupported, startListening } from '../lib/speech';
import {
  SAMPLE_TRANSLATION_PHRASES,
  clearTranslationHistory,
  detectLanguage,
  loadTranslationHistory,
  removeTranslationHistoryItem,
  translateWithNuance,
  type RichTranslationResult,
  type TranslationHistoryItem,
} from '../lib/translator';
import type { LangCode, NewFlashcardInput, RubySegment, TranslationToken } from '../types/learning';

export interface TranslatorViewProps {
  initialQuery?: string;
  onSaveFlashcard: (card: NewFlashcardInput) => void;
  savedFronts: Set<string>;
}

type SourceMode = LangCode | 'auto';

const MAX_INPUT_CHARS = 500;

const SOURCE_OPTIONS: Array<{ value: SourceMode; label: string; shortLabel: string }> = [
  { value: 'auto', label: 'Tự động', shortLabel: 'Tự động' },
  { value: 'en', label: 'Tiếng Anh', shortLabel: 'Anh' },
  { value: 'ja', label: 'Tiếng Nhật', shortLabel: 'Nhật' },
  { value: 'vi', label: 'Tiếng Việt', shortLabel: 'Việt' },
];

const LANG_LABEL: Record<LangCode, string> = {
  en: 'Tiếng Anh',
  ja: 'Tiếng Nhật',
  vi: 'Tiếng Việt',
};

const LANG_SHORT: Record<LangCode, string> = {
  en: 'EN',
  ja: 'JP',
  vi: 'VI',
};

function renderRubySegments(segments: RubySegment[]) {
  return segments.map((seg, index) =>
    seg.ruby ? (
      <ruby key={`${seg.surface}-${index}`}>
        {seg.surface}
        <rp>(</rp>
        <rt>{seg.ruby}</rt>
        <rp>)</rp>
      </ruby>
    ) : (
      <span key={`${seg.surface}-${index}`}>{seg.surface}</span>
    )
  );
}

function getLangPillTone(lang: LangCode): string {
  if (lang === 'en') {
    return 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]';
  }
  if (lang === 'ja') {
    return 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]';
  }
  return 'bg-[var(--vi-soft)] text-[var(--vi-anchor)] border-[var(--vi-border)]';
}

function getLangDotTone(lang: LangCode): string {
  if (lang === 'en') return 'bg-[var(--indigo-seal)]';
  if (lang === 'ja') return 'bg-[var(--jp-jade)]';
  return 'bg-[var(--vi-anchor)]';
}

function isFrontSaved(savedFronts: Set<string>, front: string): boolean {
  const trimmed = front.trim();
  if (!trimmed) return false;
  return savedFronts.has(trimmed) || savedFronts.has(trimmed.toLowerCase());
}

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} ngày trước`;
}

export function TranslatorView({
  initialQuery,
  onSaveFlashcard,
  savedFronts,
}: TranslatorViewProps) {
  const [sourceMode, setSourceMode] = useState<SourceMode>('auto');
  const [inputText, setInputText] = useState<string>(initialQuery ?? '');
  const [result, setResult] = useState<RichTranslationResult | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showLiteral, setShowLiteral] = useState(false);
  const [selectedTokenIndex, setSelectedTokenIndex] = useState<number | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [history, setHistory] = useState<TranslationHistoryItem[]>(() => loadTranslationHistory());
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const stopListeningRef = useRef<(() => void) | null>(null);
  const requestIdRef = useRef(0);
  const lastInitialQueryRef = useRef<string>('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const micSupported = useMemo(() => isRecognitionSupported(), []);

  const detectedLiveLang: LangCode = useMemo(() => {
    if (sourceMode !== 'auto') return sourceMode;
    return detectLanguage(inputText);
  }, [sourceMode, inputText]);

  const runTranslation = useCallback(async (rawText: string, mode: SourceMode) => {
    const clean = rawText.trim();
    if (!clean) {
      setErrorMessage('Hãy nhập hoặc dán một câu tiếng Anh, tiếng Nhật hoặc tiếng Việt trước khi dịch.');
      textareaRef.current?.focus();
      return;
    }

    const currentReqId = ++requestIdRef.current;
    setIsTranslating(true);
    setErrorMessage(null);
    setShowLiteral(false);

    try {
      const translated = await translateWithNuance(clean, mode);
      if (currentReqId !== requestIdRef.current) return;

      setResult(translated);
      setHistory(loadTranslationHistory());

      // Auto-select the most informative token (one with nuance note, or first token)
      if (translated.tokens.length > 0) {
        const nuanceIdx = translated.tokens.findIndex((t) => Boolean(t.nuance));
        setSelectedTokenIndex(nuanceIdx >= 0 ? nuanceIdx : 0);
      } else {
        setSelectedTokenIndex(null);
      }
    } catch {
      if (currentReqId !== requestIdRef.current) return;
      setErrorMessage(
        'Có sự cố khi xử lý bản dịch. Bạn hãy thử bấm "Dịch & phân tích" lại hoặc chọn một câu mẫu bên trên.'
      );
    } finally {
      if (currentReqId === requestIdRef.current) {
        setIsTranslating(false);
      }
    }
  }, []);

  useEffect(() => {
    const incoming = initialQuery?.trim() ?? '';
    if (incoming && incoming !== lastInitialQueryRef.current) {
      lastInitialQueryRef.current = incoming;
      setInputText(incoming);
      setSourceMode('auto');
      void runTranslation(incoming, 'auto');
    }
  }, [initialQuery, runTranslation]);

  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
    };
  }, []);

  const handleSelectSample = (text: string, lang: LangCode) => {
    setInputText(text);
    setSourceMode(lang);
    setErrorMessage(null);
    void runTranslation(text, lang);
  };

  const handleInspectCompanion = (text: string, lang: LangCode) => {
    if (!text.trim()) return;
    setInputText(text);
    setSourceMode(lang);
    void runTranslation(text, lang);
  };

  const handleLoadHistoryItem = (item: TranslationHistoryItem) => {
    setInputText(item.result.sourceText);
    setSourceMode(item.result.sourceLang);
    setResult(item.result);
    setErrorMessage(null);
    setShowLiteral(false);
    const nuanceIdx = item.result.tokens.findIndex((t) => Boolean(t.nuance));
    setSelectedTokenIndex(item.result.tokens.length > 0 ? (nuanceIdx >= 0 ? nuanceIdx : 0) : null);
  };

  const handleRemoveHistoryItem = (id: string) => {
    setHistory(removeTranslationHistoryItem(id));
  };

  const handleClearAllHistory = () => {
    clearTranslationHistory();
    setHistory([]);
  };

  const handleClearInput = () => {
    setInputText('');
    setErrorMessage(null);
    setMicError(null);
    textareaRef.current?.focus();
  };

  const handleCopy = async (text: string, fieldKey: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldKey);
      setTimeout(() => {
        setCopiedField((prev) => (prev === fieldKey ? null : prev));
      }, 1600);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      stopListeningRef.current?.();
      stopListeningRef.current = null;
      setIsListening(false);
      return;
    }

    setMicError(null);
    const listenLang: LangCode = sourceMode === 'auto' ? detectedLiveLang : sourceMode;
    setIsListening(true);
    stopListeningRef.current = startListening(listenLang, {
      onResult: (transcript) => {
        const cleaned = transcript.trim();
        if (cleaned) {
          setInputText(cleaned.slice(0, MAX_INPUT_CHARS));
          void runTranslation(cleaned, sourceMode);
        }
      },
      onError: (msg) => {
        setMicError(msg);
      },
      onEnd: () => {
        setIsListening(false);
        stopListeningRef.current = null;
      },
    });
  };

  const handleSaveMainCard = (targetOverride?: 'en' | 'ja') => {
    if (!result) return;

    if (result.sourceLang === 'vi') {
      if (targetOverride === 'ja' && result.secondAltText) {
        onSaveFlashcard({
          type: result.traps.length > 0 ? 'trap' : 'jp',
          front: result.secondAltText,
          frontReading: result.secondAltReading,
          frontLang: 'ja',
          backVi: result.sourceText,
          backSub: result.altText || undefined,
          nuanceNote: result.traps[0]?.explanation ?? result.grammarNotes[0],
          exampleEn: result.altText || undefined,
          exampleJp: result.secondAltText,
          source: 'Dịch sát nghĩa',
        });
        return;
      }

      if (result.altText) {
        onSaveFlashcard({
          type: result.traps.length > 0 ? 'trap' : 'bilingual',
          front: result.altText,
          frontReading: result.altReading,
          frontLang: 'en',
          backVi: result.sourceText,
          backSub: result.secondAltText
            ? result.secondAltReading
              ? `${result.secondAltText} (${result.secondAltReading})`
              : result.secondAltText
            : undefined,
          nuanceNote: result.traps[0]?.explanation ?? result.grammarNotes[0],
          exampleEn: result.altText,
          exampleJp: result.secondAltText,
          source: 'Dịch sát nghĩa',
        });
      }
      return;
    }

    const backSub = result.altText
      ? result.altReading
        ? `${result.altText} (${result.altReading})`
        : result.altText
      : undefined;

    onSaveFlashcard({
      type: result.traps.length > 0 ? 'trap' : result.sourceLang === 'ja' ? 'jp' : 'bilingual',
      front: result.sourceText,
      frontReading: result.sourceReading,
      frontLang: result.sourceLang,
      backVi: result.viNatural,
      backSub,
      nuanceNote: result.traps[0]?.explanation ?? result.grammarNotes[0],
      exampleEn: result.sourceLang === 'en' ? result.sourceText : result.altText || undefined,
      exampleJp: result.sourceLang === 'ja' ? result.sourceText : result.altText || undefined,
      source: 'Dịch sát nghĩa',
    });
  };

  const handleSaveTokenCard = (token: TranslationToken) => {
    if (!result) return;
    const tokenLang: LangCode = result.sourceLang === 'vi' ? 'en' : result.sourceLang;
    onSaveFlashcard({
      type: token.nuance ? 'trap' : tokenLang === 'ja' ? 'jp' : 'en',
      front: token.surface,
      frontReading: token.reading,
      frontLang: tokenLang,
      backVi: token.glossVi,
      nuanceNote: token.nuance ?? `Trích từ câu: "${result.sourceText}"`,
      exampleEn: result.sourceLang === 'en' ? result.sourceText : result.altLang === 'en' ? result.altText : undefined,
      exampleJp: result.sourceLang === 'ja' ? result.sourceText : result.altLang === 'ja' ? result.altText : result.secondAltText,
      source: 'Tách cụm từ',
    });
  };

  const activeToken: TranslationToken | null =
    result && selectedTokenIndex !== null ? (result.tokens[selectedTokenIndex] ?? null) : null;

  const mainCardFront =
    result?.sourceLang === 'vi' ? result.altText : result?.sourceText ?? '';
  const mainCardSaved = isFrontSaved(savedFronts, mainCardFront);
  const secondCardSaved = result?.secondAltText
    ? isFrontSaved(savedFronts, result.secondAltText)
    : false;

  const providerBadge =
    result?.provider === 'hybrid'
      ? {
          label: 'Phân tích lai · Sát ngữ cảnh',
          tone: 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]',
        }
      : result?.provider === 'online-proxy'
        ? {
            label: 'Dịch trực tuyến + Soi cấu trúc',
            tone: 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]',
          }
        : {
            label: 'Từ điển & bẫy ngoại tuyến',
            tone: 'bg-[var(--vi-soft)] text-[var(--vi-anchor)] border-[var(--vi-border)]',
          };

  return (
    <div className="space-y-6 min-w-0">
      {/* Page Title */}
      <header className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-[28px] font-semibold text-[var(--ink-primary)] tracking-[-0.025em]">
            Dịch sát nghĩa 3 chiều
          </h1>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-tertiary)] bg-[var(--paper-surface)] border border-[var(--rule-subtle)] rounded-full px-3 py-1">
            <Languages className="w-3.5 h-3.5 text-[var(--indigo-seal)]" strokeWidth={1.85} />
            <span>Anh ↔ Nhật ↔ Tiếng Việt chuẩn ngữ cảnh</span>
          </div>
        </div>
        <p className="text-sm text-[var(--ink-secondary)] max-w-[68ch]">
          Dán bất kỳ câu tiếng Anh, tiếng Nhật hoặc tiếng Việt nào để xem nghĩa tự nhiên, soi bẫy dịch đen, tách trợ từ và lưu ngay vào bộ thẻ ôn SRS.
        </p>
      </header>

      {/* Main Input Workbench */}
      <section className="kb-card p-4 sm:p-5 space-y-4">
        {/* Toolbar: Segmented Control + Live Detect + Utilities */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <div
              role="radiogroup"
              aria-label="Chọn ngôn ngữ nguồn"
              className="inline-grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-[10px] bg-[var(--paper-inset)] border border-[var(--rule-subtle)] w-full sm:w-auto"
            >
              {SOURCE_OPTIONS.map((opt) => {
                const active = sourceMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSourceMode(opt.value)}
                    className={`kb-press min-h-[36px] px-2.5 sm:px-3.5 rounded-[7px] text-xs sm:text-[13px] font-medium cursor-pointer select-none whitespace-nowrap ${
                      active
                        ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(17,24,39,0.08)]'
                        : 'text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span className="sm:hidden">{opt.shortLabel}</span>
                    <span className="hidden sm:inline">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {sourceMode === 'auto' && inputText.trim().length > 0 && (
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${getLangPillTone(
                  detectedLiveLang
                )}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${getLangDotTone(detectedLiveLang)}`} />
                Nhận diện: {LANG_LABEL[detectedLiveLang]}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {micSupported && (
              <button
                type="button"
                onClick={handleToggleMic}
                aria-label={isListening ? 'Dừng nhận diện giọng nói' : 'Nhập câu bằng giọng nói'}
                className={`kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] border text-xs font-medium cursor-pointer ${
                  isListening
                    ? 'bg-[var(--trap-soft)] text-[var(--trap-vermilion)] border-[var(--trap-border)]'
                    : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-3.5 h-3.5" strokeWidth={1.85} />
                    <span>Đang nghe...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" strokeWidth={1.85} />
                    <span className="hidden sm:inline">Nói để dịch</span>
                  </>
                )}
              </button>
            )}

            {inputText.length > 0 && (
              <button
                type="button"
                onClick={handleClearInput}
                aria-label="Xóa nội dung đang nhập"
                className="kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.85} />
                <span>Xóa</span>
              </button>
            )}
          </div>
        </div>

        {/* Recessed Textarea Workbench */}
        <div className="kb-inset p-3.5 sm:p-4 focus-within:border-[var(--rule-focus)] transition-[border-color] duration-150">
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={(e) => {
              const next = e.target.value.slice(0, MAX_INPUT_CHARS);
              setInputText(next);
              if (errorMessage) setErrorMessage(null);
            }}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                void runTranslation(inputText, sourceMode);
              }
            }}
            rows={3}
            placeholder="Nhập câu tiếng Anh (ví dụ: I can hardly hear you), tiếng Nhật (袋は大丈夫です), hoặc tiếng Việt để đối chiếu cả Anh lẫn Nhật..."
            aria-label="Nhập văn bản cần dịch và phân tích ngữ cảnh"
            className={`w-full resize-y min-h-[84px] max-h-[240px] bg-transparent border-0 outline-none text-[15px] sm:text-base leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] ${
              detectedLiveLang === 'ja' ? 'font-jp' : ''
            }`}
          />

          <div className="mt-3 pt-3 border-t border-[var(--rule-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-tertiary)]">
              <span className="tabular-nums font-medium">
                {inputText.length} / {MAX_INPUT_CHARS} ký tự
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[var(--ink-muted)]">
                <CornerDownLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Ctrl + Enter để dịch ngay</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => void runTranslation(inputText, sourceMode)}
              disabled={isTranslating}
              className="kb-press inline-flex items-center justify-center gap-2 h-10 px-4 sm:px-5 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] hover:bg-[var(--indigo-seal-hover)] text-[var(--paper-surface)] text-sm font-medium cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ml-auto"
            >
              {isTranslating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
                  <span>Đang phân tích...</span>
                </>
              ) : (
                <>
                  <ArrowLeftRight className="w-4 h-4" strokeWidth={1.85} />
                  <span>Dịch & phân tích</span>
                </>
              )}
            </button>
          </div>
        </div>

        {(errorMessage || micError) && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-[10px] bg-[var(--trap-soft)] border border-[var(--trap-border)] text-xs sm:text-sm text-[var(--trap-vermilion)]"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.85} />
            <span>{errorMessage ?? micError}</span>
          </div>
        )}

        {/* Quick-Test Curated Samples */}
        <div className="pt-3 border-t border-[var(--rule-subtle)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--ink-secondary)]">
              Thử nhanh 10 câu dễ hiểu nhầm (Anh · Nhật · Việt)
            </span>
            <span className="text-xs text-[var(--ink-muted)] hidden sm:inline">
              Bấm để dịch và soi bẫy ngay
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_TRANSLATION_PHRASES.map((sample) => {
              const isCurrent =
                result?.sourceText.trim().toLowerCase() === sample.text.trim().toLowerCase();
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleSelectSample(sample.text, sample.lang)}
                  title={`${sample.text} — ${sample.hintVi}`}
                  className={`kb-press inline-flex items-center gap-2 min-h-[36px] px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer text-left max-w-full ${
                    isCurrent
                      ? 'bg-[var(--indigo-soft)] border-[var(--indigo-border)] text-[var(--indigo-seal)]'
                      : 'bg-[var(--paper-surface)] border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getLangDotTone(sample.lang)}`} />
                  <span className="text-[11px] font-semibold text-[var(--ink-muted)] shrink-0">
                    {LANG_SHORT[sample.lang]}
                  </span>
                  <span className="truncate max-w-[200px] sm:max-w-[240px]">{sample.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Asymmetric 2-column Study Desk: Primary Result + Recent History Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        {/* Primary Result Column */}
        <div className="min-w-0 space-y-5">
          {!result && !isTranslating && (
            <div className="kb-card p-6 sm:p-8 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-[10px] bg-[var(--vi-soft)] border border-[var(--vi-border)] flex items-center justify-center shrink-0 text-[var(--vi-anchor)]">
                  <BookOpen className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                    Sẵn sàng giải nghĩa câu bạn đang gặp khó
                  </h2>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                    Thay vì chỉ trả về một dòng dịch máy khô cứng, KotoBridge luôn đối chiếu nghĩa Tiếng Việt sát ngữ cảnh, cảnh báo cụm từ dễ dịch đen sai nghĩa, hiển thị câu tương đương ở ngôn ngữ còn lại và tách từng cụm từ để bạn nhớ lâu.
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--rule-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[var(--ink-secondary)]">
                <div className="kb-inset p-3 space-y-1">
                  <p className="font-semibold text-[var(--indigo-seal)]">Tiếng Anh → Việt + Nhật</p>
                  <p>Soi bẫy Phrasal Verb, thì quá khứ, bị động và từ đa nghĩa.</p>
                </div>
                <div className="kb-inset p-3 space-y-1">
                  <p className="font-semibold text-[var(--jp-jade)]">Tiếng Nhật → Việt + Anh</p>
                  <p>Tách trợ từ は/が/を/に/で, Romaji và sắc thái lịch sự bản xứ.</p>
                </div>
                <div className="kb-inset p-3 space-y-1">
                  <p className="font-semibold text-[var(--vi-anchor)]">Tiếng Việt → Anh & Nhật</p>
                  <p>Nhận đồng thời cả hai bản dịch tự nhiên kèm phát âm chuẩn.</p>
                </div>
              </div>
            </div>
          )}

          {isTranslating && !result && (
            <div className="kb-card p-8 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--indigo-seal)]" strokeWidth={1.85} />
              <p className="text-sm font-medium text-[var(--ink-secondary)]">
                Đang đối chiếu 3 chiều Anh · Nhật · Việt và kiểm tra bẫy ngữ cảnh...
              </p>
            </div>
          )}

          {result && (
            <article className="kb-card kb-enter p-4 sm:p-6 space-y-5 min-w-0">
              {/* Source Sentence Bar + Actions */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--rule-subtle)]">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-medium ${getLangPillTone(
                        result.sourceLang
                      )}`}
                    >
                      Câu gốc · {LANG_LABEL[result.sourceLang]}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-medium ${providerBadge.tone}`}
                    >
                      {providerBadge.label}
                    </span>
                  </div>

                  <p
                    className={`text-lg sm:text-xl font-medium text-[var(--ink-primary)] break-words ${
                      result.sourceFurigana ? 'pt-1.5 leading-loose' : 'leading-relaxed'
                    } ${
                      result.sourceLang === 'en'
                        ? 'font-editorial'
                        : result.sourceLang === 'ja'
                          ? 'font-jp'
                          : ''
                    }`}
                  >
                    {result.sourceFurigana
                      ? renderRubySegments(result.sourceFurigana)
                      : result.sourceText}
                  </p>

                  {result.sourceReading && (
                    <p className="font-ipa text-xs sm:text-[13px] text-[var(--ink-tertiary)] break-words">
                      {result.sourceReading}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <AudioButton
                    text={result.sourceText}
                    lang={result.sourceLang}
                    showSlow
                    variant={
                      result.sourceLang === 'en'
                        ? 'indigo'
                        : result.sourceLang === 'ja'
                          ? 'jade'
                          : 'default'
                    }
                  />

                  {result.sourceLang !== 'vi' && (
                    <button
                      type="button"
                      onClick={() => handleSaveMainCard()}
                      disabled={mainCardSaved}
                      className={`kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] border text-xs font-medium cursor-pointer disabled:cursor-default ${
                        mainCardSaved
                          ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                          : 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
                      }`}
                    >
                      {mainCardSaved ? (
                        <>
                          <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={1.85} />
                          <span>Đã lưu thẻ SRS</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.85} />
                          <span>Lưu vào thẻ ôn SRS</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* FOCAL PANEL: Contextual Vietnamese Anchor (for EN / JA inputs) */}
              {result.sourceLang !== 'vi' && (
                <div className="rounded-[12px] bg-[var(--vi-soft)] border border-[var(--vi-border)] p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--vi-anchor)]">
                      Nghĩa Tiếng Việt chuẩn sát ngữ cảnh
                    </span>
                    <div className="flex items-center gap-1.5">
                      <AudioButton text={result.viNatural} lang="vi" size="sm" />
                      <button
                        type="button"
                        onClick={() => void handleCopy(result.viNatural, 'vi')}
                        aria-label="Sao chép bản dịch tiếng Việt"
                        className="kb-press inline-flex items-center gap-1 h-9 px-2.5 rounded-[var(--radius-control)] border border-[var(--vi-border)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                      >
                        {copiedField === 'vi' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[var(--ok-moss)]" strokeWidth={2} />
                            <span>Đã chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span className="hidden sm:inline">Sao chép</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="text-lg sm:text-[21px] font-semibold text-[var(--ink-primary)] leading-snug break-words">
                    {result.viNatural}
                  </p>

                  {result.viLiteral && (
                    <div className="pt-2.5 border-t border-[var(--vi-border)]">
                      <button
                        type="button"
                        onClick={() => setShowLiteral((prev) => !prev)}
                        aria-expanded={showLiteral}
                        className="kb-press inline-flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-[var(--vi-anchor)] hover:underline cursor-pointer"
                      >
                        {showLiteral ? (
                          <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.85} />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.85} />
                        )}
                        <span>So sánh dịch từng chữ (Literal)</span>
                      </button>

                      {showLiteral && (
                        <div className="mt-2 p-3 rounded-[8px] bg-[var(--paper-surface)] border border-[var(--vi-border)] text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                          <span className="font-semibold text-[var(--trap-vermilion)]">
                            Dịch từng chữ dễ lệch nghĩa:{' '}
                          </span>
                          <span>{result.viLiteral}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* COMPANION LANGUAGE OUTPUT PANEL */}
              {result.sourceLang === 'vi' ? (
                /* Vietnamese source -> Dual EN & JP focal outputs */
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                      Bản dịch song ngữ Anh & Nhật tự nhiên
                    </h2>
                    {result.viLiteral && (
                      <button
                        type="button"
                        onClick={() => setShowLiteral((prev) => !prev)}
                        className="kb-press inline-flex items-center gap-1 min-h-[36px] text-xs font-medium text-[var(--vi-anchor)] hover:underline cursor-pointer"
                      >
                        {showLiteral ? (
                          <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.85} />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.85} />
                        )}
                        <span>Lưu ý diễn đạt</span>
                      </button>
                    )}
                  </div>

                  {showLiteral && result.viLiteral && (
                    <div className="p-3 rounded-[10px] bg-[var(--vi-soft)] border border-[var(--vi-border)] text-xs sm:text-[13px] text-[var(--ink-secondary)]">
                      {result.viLiteral}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Companion English */}
                    <div className="rounded-[12px] bg-[var(--indigo-soft)] border border-[var(--indigo-border)] p-4 flex flex-col justify-between gap-3 min-w-0">
                      <div className="space-y-2 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--indigo-seal)]">
                            Tiếng Anh tương đương
                          </span>
                          {result.altText && (
                            <button
                              type="button"
                              onClick={() => void handleCopy(result.altText, 'alt-en')}
                              aria-label="Sao chép câu tiếng Anh"
                              className="kb-press inline-flex items-center justify-center gap-1 h-9 px-2.5 rounded-[var(--radius-control)] bg-[var(--paper-surface)] border border-[var(--indigo-border)] text-xs text-[var(--ink-secondary)] cursor-pointer"
                            >
                              {copiedField === 'alt-en' ? (
                                <Check className="w-3.5 h-3.5 text-[var(--ok-moss)]" strokeWidth={2} />
                              ) : (
                                <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                              )}
                            </button>
                          )}
                        </div>

                        <p className="font-editorial text-lg font-medium text-[var(--ink-primary)] break-words leading-snug">
                          {result.altText || 'Chưa có bản dịch tiếng Anh (ngoại tuyến).'}
                        </p>
                        {result.altReading && (
                          <p className="font-ipa text-xs text-[var(--ink-tertiary)] break-words">
                            {result.altReading}
                          </p>
                        )}
                      </div>

                      {result.altText && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--indigo-border)]">
                          <AudioButton text={result.altText} lang="en" showSlow variant="indigo" />
                          <button
                            type="button"
                            onClick={() => handleSaveMainCard('en')}
                            disabled={mainCardSaved}
                            className={`kb-press inline-flex items-center gap-1.5 h-9 px-2.5 rounded-[var(--radius-control)] border text-xs font-medium cursor-pointer disabled:cursor-default ${
                              mainCardSaved
                                ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                                : 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--indigo-border)] hover:bg-[var(--paper-hover)]'
                            }`}
                          >
                            {mainCardSaved ? (
                              <>
                                <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={1.85} />
                                <span>Đã lưu SRS</span>
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.85} />
                                <span>Lưu SRS</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInspectCompanion(result.altText, 'en')}
                            className="kb-press inline-flex items-center gap-1 h-9 px-2.5 rounded-[var(--radius-control)] text-xs font-medium text-[var(--indigo-seal)] hover:bg-[var(--paper-surface)] cursor-pointer ml-auto"
                          >
                            <span>Soi ngữ pháp</span>
                            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.85} />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Companion Japanese */}
                    <div className="rounded-[12px] bg-[var(--jp-soft)] border border-[var(--jp-border)] p-4 flex flex-col justify-between gap-3 min-w-0">
                      <div className="space-y-2 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--jp-jade)]">
                            Tiếng Nhật tương đương
                          </span>
                          {result.secondAltText && (
                            <button
                              type="button"
                              onClick={() => void handleCopy(result.secondAltText ?? '', 'alt-ja')}
                              aria-label="Sao chép câu tiếng Nhật"
                              className="kb-press inline-flex items-center justify-center gap-1 h-9 px-2.5 rounded-[var(--radius-control)] bg-[var(--paper-surface)] border border-[var(--jp-border)] text-xs text-[var(--ink-secondary)] cursor-pointer"
                            >
                              {copiedField === 'alt-ja' ? (
                                <Check className="w-3.5 h-3.5 text-[var(--ok-moss)]" strokeWidth={2} />
                              ) : (
                                <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                              )}
                            </button>
                          )}
                        </div>

                        <p className="font-jp text-lg font-medium text-[var(--ink-primary)] break-words leading-snug">
                          {result.secondAltText || 'Chưa có bản dịch tiếng Nhật (ngoại tuyến).'}
                        </p>
                        {result.secondAltReading && (
                          <p className="font-ipa text-xs text-[var(--ink-tertiary)] break-words">
                            {result.secondAltReading}
                          </p>
                        )}
                      </div>

                      {result.secondAltText && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--jp-border)]">
                          <AudioButton text={result.secondAltText} lang="ja" showSlow variant="jade" />
                          <button
                            type="button"
                            onClick={() => handleSaveMainCard('ja')}
                            disabled={secondCardSaved}
                            className={`kb-press inline-flex items-center gap-1.5 h-9 px-2.5 rounded-[var(--radius-control)] border text-xs font-medium cursor-pointer disabled:cursor-default ${
                              secondCardSaved
                                ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                                : 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--jp-border)] hover:bg-[var(--paper-hover)]'
                            }`}
                          >
                            {secondCardSaved ? (
                              <>
                                <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={1.85} />
                                <span>Đã lưu SRS</span>
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.85} />
                                <span>Lưu SRS</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInspectCompanion(result.secondAltText ?? '', 'ja')}
                            className="kb-press inline-flex items-center gap-1 h-9 px-2.5 rounded-[var(--radius-control)] text-xs font-medium text-[var(--jp-jade)] hover:bg-[var(--paper-surface)] cursor-pointer ml-auto"
                          >
                            <span>Tách trợ từ</span>
                            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.85} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Single Companion Language Panel (JA if EN, EN if JA) */
                result.altText && (
                  <div
                    className={`rounded-[12px] border p-4 space-y-2.5 ${
                      result.altLang === 'ja'
                        ? 'bg-[var(--jp-soft)] border-[var(--jp-border)]'
                        : 'bg-[var(--indigo-soft)] border-[var(--indigo-border)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          result.altLang === 'ja' ? 'text-[var(--jp-jade)]' : 'text-[var(--indigo-seal)]'
                        }`}
                      >
                        {result.altLang === 'ja'
                          ? 'Câu tương đương bằng Tiếng Nhật'
                          : 'Câu tương đương bằng Tiếng Anh'}
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        <AudioButton
                          text={result.altText}
                          lang={result.altLang}
                          showSlow
                          variant={result.altLang === 'ja' ? 'jade' : 'indigo'}
                        />
                        <button
                          type="button"
                          onClick={() => handleInspectCompanion(result.altText, result.altLang)}
                          className={`kb-press inline-flex items-center gap-1 h-9 px-2.5 rounded-[var(--radius-control)] bg-[var(--paper-surface)] border text-xs font-medium cursor-pointer ${
                            result.altLang === 'ja'
                              ? 'border-[var(--jp-border)] text-[var(--jp-jade)]'
                              : 'border-[var(--indigo-border)] text-[var(--indigo-seal)]'
                          }`}
                        >
                          <span>Phân tích câu này</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.85} />
                        </button>
                      </div>
                    </div>

                    <p
                      className={`text-base sm:text-lg font-medium text-[var(--ink-primary)] break-words ${
                        result.altLang === 'ja' ? 'font-jp' : 'font-editorial'
                      }`}
                    >
                      {result.altText}
                    </p>
                    {result.altReading && (
                      <p className="font-ipa text-xs sm:text-[13px] text-[var(--ink-tertiary)] break-words">
                        {result.altReading}
                      </p>
                    )}
                  </div>
                )
              )}

              {/* Misreading trap callout with full subtle vermilion border */}
              {result.traps.length > 0 && (
                <section
                  aria-label="Cảnh báo dễ hiểu nhầm"
                  className="rounded-[12px] bg-[var(--trap-soft)] border border-[var(--trap-border)] p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex items-center gap-2 text-[var(--trap-vermilion)]">
                    <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.9} />
                    <h2 className="text-sm font-semibold">
                      Cảnh báo dễ hiểu nhầm
                      {result.traps.length > 1 ? ` (${result.traps.length} điểm cần chú ý)` : ''}
                    </h2>
                  </div>

                  <div className="space-y-3">
                    {result.traps.map((trap, idx) => (
                      <div
                        key={`${trap.title}-${idx}`}
                        className={`space-y-2.5 ${
                          idx > 0 ? 'pt-3 border-t border-[var(--trap-border)]' : ''
                        }`}
                      >
                        <p className="text-sm font-semibold text-[var(--ink-primary)]">
                          {trap.title}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-[13px]">
                          <div className="p-2.5 rounded-[8px] bg-[var(--paper-surface)] border border-[var(--trap-border)] space-y-0.5">
                            <span className="font-semibold text-[var(--trap-vermilion)] block">
                              Hay hiểu nhầm:
                            </span>
                            <span className="text-[var(--ink-secondary)]">{trap.wrongIdea}</span>
                          </div>
                          <div className="p-2.5 rounded-[8px] bg-[var(--paper-surface)] border border-[var(--ok-border)] space-y-0.5">
                            <span className="font-semibold text-[var(--ok-moss)] block">
                              Nghĩa đúng trong ngữ cảnh:
                            </span>
                            <span className="text-[var(--ink-primary)]">{trap.rightMeaning}</span>
                          </div>
                        </div>

                        <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                          {trap.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* GRAMMAR & STRUCTURE NOTES */}
              {result.grammarNotes.length > 0 && (
                <section className="pt-4 border-t border-[var(--rule-subtle)] space-y-2.5">
                  <div className="flex items-center gap-2 text-[var(--ink-primary)]">
                    <Layers className="w-4 h-4 text-[var(--indigo-seal)]" strokeWidth={1.85} />
                    <h2 className="text-sm font-semibold">Khung ngữ pháp & cấu trúc câu</h2>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                    {result.grammarNotes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--indigo-seal)] mt-2 shrink-0" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* TOKEN BREAKDOWN & DICTIONARY POS ALTERNATIVES */}
              {(result.tokens.length > 0 || result.dictionary.length > 0) && (
                <section className="pt-4 border-t border-[var(--rule-subtle)] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                      Phân tích từng cụm từ & Từ loại
                    </h2>
                    {result.tokens.length > 0 && (
                      <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                        Bấm vào từng cụm ({result.tokens.length}) để xem nghĩa & lưu thẻ
                      </span>
                    )}
                  </div>

                  {/* Clickable Tokens */}
                  {result.tokens.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {result.tokens.map((tok, idx) => {
                          const isSelected = selectedTokenIndex === idx;
                          const hasNuance = Boolean(tok.nuance);
                          return (
                            <button
                              key={`${tok.surface}-${idx}`}
                              type="button"
                              onClick={() => setSelectedTokenIndex(idx)}
                              aria-pressed={isSelected}
                              className={`kb-press inline-flex flex-col items-start min-h-[40px] px-3 py-1.5 rounded-[10px] border text-left cursor-pointer ${
                                isSelected
                                  ? 'bg-[var(--indigo-soft)] border-[var(--indigo-seal)] text-[var(--ink-primary)]'
                                  : hasNuance
                                    ? 'bg-[var(--vi-soft)] border-[var(--vi-border)] text-[var(--ink-primary)] hover:border-[var(--vi-anchor)]'
                                    : 'bg-[var(--paper-surface)] border-[var(--rule-strong)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]'
                              }`}
                            >
                              <span
                                className={`text-sm font-semibold leading-tight ${
                                  result.sourceLang === 'ja' ? 'font-jp' : ''
                                }`}
                              >
                                {tok.surface}
                              </span>
                              <span className="text-[11px] text-[var(--ink-tertiary)] leading-tight mt-0.5">
                                {tok.role ?? tok.glossVi}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Inline Token Detail Inspector */}
                      {activeToken && (
                        <div className="kb-inset p-3.5 sm:p-4 space-y-2.5">
                          <div className="flex flex-wrap items-start justify-between gap-2.5">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`text-base font-semibold text-[var(--ink-primary)] ${
                                    result.sourceLang === 'ja' ? 'font-jp' : ''
                                  }`}
                                >
                                  {activeToken.surface}
                                </span>
                                {activeToken.role && (
                                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--paper-surface)] border border-[var(--rule-strong)] text-[var(--ink-secondary)]">
                                    {activeToken.role}
                                  </span>
                                )}
                              </div>
                              {activeToken.reading && (
                                <p className="font-ipa text-xs text-[var(--ink-tertiary)]">
                                  {activeToken.reading}
                                </p>
                              )}
                            </div>

                            {result.sourceLang !== 'vi' && (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <AudioButton
                                  text={activeToken.surface}
                                  lang={result.sourceLang}
                                  size="sm"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveTokenCard(activeToken)}
                                  disabled={isFrontSaved(savedFronts, activeToken.surface)}
                                  className={`kb-press inline-flex items-center gap-1.5 h-9 px-2.5 rounded-[var(--radius-control)] border text-xs font-medium cursor-pointer disabled:cursor-default ${
                                    isFrontSaved(savedFronts, activeToken.surface)
                                      ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                                      : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]'
                                  }`}
                                >
                                  {isFrontSaved(savedFronts, activeToken.surface) ? (
                                    <>
                                      <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={1.85} />
                                      <span>Đã lưu</span>
                                    </>
                                  ) : (
                                    <>
                                      <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.85} />
                                      <span>Lưu cụm</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>

                          <p className="text-sm text-[var(--ink-primary)]">
                            <span className="text-[var(--ink-tertiary)] font-medium">Nghĩa sát cảnh: </span>
                            <span className="font-medium">{activeToken.glossVi}</span>
                          </p>

                          {activeToken.nuance && (
                            <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed pt-2 border-t border-[var(--rule-subtle)]">
                              {activeToken.nuance}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Dictionary POS Alternatives */}
                  {result.dictionary.length > 0 && (
                    <div className="space-y-2.5 pt-2">
                      <p className="text-xs font-semibold text-[var(--ink-secondary)]">
                        Các sắc thái nghĩa khác theo từ loại & ngữ cảnh
                      </p>
                      <div className="divide-y divide-[var(--rule-subtle)] rounded-[10px] border border-[var(--rule-subtle)] bg-[var(--paper-surface)] overflow-hidden">
                        {result.dictionary.map((group, idx) => (
                          <div
                            key={`${group.pos}-${idx}`}
                            className="p-3 flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-4 text-xs sm:text-[13px]"
                          >
                            <span className="font-semibold text-[var(--indigo-seal)] sm:w-28 shrink-0">
                              {group.pos}
                            </span>
                            <div className="min-w-0 space-y-1 flex-1">
                              <p className="text-[var(--ink-primary)] leading-relaxed">
                                {group.terms.join(' · ')}
                              </p>
                              {group.backTranslations && group.backTranslations.length > 0 && (
                                <p className="text-xs text-[var(--ink-tertiary)]">
                                  Ví dụ / Đối chiếu: {group.backTranslations.join(' · ')}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}
            </article>
          )}
        </div>

        {/* Recent History Rail */}
        <aside className="kb-card p-4 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Clock className="w-4 h-4 text-[var(--ink-tertiary)] shrink-0" strokeWidth={1.85} />
              <h2 className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                Lịch sử dịch gần đây
              </h2>
              <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
                ({history.length})
              </span>
            </div>

            {history.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllHistory}
                className="kb-press inline-flex items-center gap-1 min-h-[36px] px-2 rounded-[var(--radius-control)] text-xs font-medium text-[var(--ink-tertiary)] hover:text-[var(--trap-vermilion)] hover:bg-[var(--trap-soft)] cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Xóa hết</span>
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed py-3">
              12 câu dịch gần nhất của bạn sẽ được lưu tại đây để mở lại chỉ với một lần bấm.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--rule-subtle)] -mx-1">
              {history.map((item) => {
                const isActive =
                  result?.sourceText === item.result.sourceText &&
                  result?.sourceLang === item.result.sourceLang;
                const previewSub =
                  item.result.sourceLang === 'vi'
                    ? item.result.altText || item.result.secondAltText || ''
                    : item.result.viNatural;

                return (
                  <li key={item.id} className="group flex items-stretch gap-1 py-1">
                    <button
                      type="button"
                      onClick={() => handleLoadHistoryItem(item)}
                      className={`kb-press flex-1 min-w-0 text-left px-2.5 py-2 rounded-[8px] cursor-pointer space-y-1 ${
                        isActive
                          ? 'bg-[var(--indigo-soft)]'
                          : 'hover:bg-[var(--paper-hover)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-tertiary)]">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${getLangDotTone(
                              item.result.sourceLang
                            )}`}
                          />
                          <span>{LANG_SHORT[item.result.sourceLang]}</span>
                          {item.result.traps.length > 0 && (
                            <span className="text-[var(--trap-vermilion)] font-medium">
                              · {item.result.traps.length} bẫy
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] text-[var(--ink-muted)] tabular-nums shrink-0">
                          {formatRelativeTime(item.timestamp)}
                        </span>
                      </div>

                      <p
                        className={`text-xs font-medium text-[var(--ink-primary)] line-clamp-1 break-words ${
                          item.result.sourceLang === 'ja' ? 'font-jp' : ''
                        }`}
                      >
                        {item.result.sourceText}
                      </p>
                      {previewSub && (
                        <p className="text-xs text-[var(--ink-tertiary)] line-clamp-1">
                          {previewSub}
                        </p>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveHistoryItem(item.id)}
                      aria-label={`Xóa "${item.result.sourceText}" khỏi lịch sử`}
                      className="kb-press self-center h-9 w-8 inline-flex items-center justify-center rounded-[var(--radius-control)] text-[var(--ink-muted)] hover:text-[var(--trap-vermilion)] hover:bg-[var(--trap-soft)] cursor-pointer shrink-0 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity duration-150"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.85} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}

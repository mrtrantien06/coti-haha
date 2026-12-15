import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  Keyboard,
  Layers,
  List,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatIntervalLabel, getDueCards } from '../lib/srs';
import type { LangCode, NewFlashcardInput, SrsCard } from '../types/learning';
import { AudioButton } from './AudioButton';

export interface FlashcardsViewProps {
  cards: SrsCard[];
  onReviewCard: (cardId: string, quality: 0 | 2 | 3 | 5) => void;
  onAddCard: (input: NewFlashcardInput) => void;
  onDeleteCard: (cardId: string) => void;
  onImportCards: (cards: SrsCard[]) => void;
}

type DeckFilter = 'due' | 'all' | 'en' | 'jp' | 'trap';
type ViewMode = 'review' | 'browse';

const TYPE_BADGE: Record<SrsCard['type'], { label: string; className: string }> = {
  en: {
    label: 'Tiếng Anh',
    className: 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]',
  },
  jp: {
    label: 'Tiếng Nhật',
    className: 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]',
  },
  bilingual: {
    label: 'Song ngữ Anh · Nhật',
    className: 'bg-[var(--vi-soft)] text-[var(--vi-anchor)] border-[var(--vi-border)]',
  },
  trap: {
    label: 'Bẫy hiểu sai',
    className: 'bg-[var(--trap-soft)] text-[var(--trap-vermilion)] border-[var(--trap-border)]',
  },
};

function matchesDeck(card: SrsCard, filter: DeckFilter, now: number): boolean {
  if (filter === 'all') return true;
  if (filter === 'due') return card.nextReview <= now;
  if (filter === 'en') return card.type === 'en' || card.frontLang === 'en';
  if (filter === 'jp') return card.type === 'jp' || card.frontLang === 'ja';
  if (filter === 'trap') return card.type === 'trap';
  return true;
}

function formatNextDueStatus(card: SrsCard, now: number): string {
  if (card.nextReview <= now) return 'Đến hạn ngay';
  const diffMs = card.nextReview - now;
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 60) return `Còn ${Math.max(1, diffMin)} phút`;
  const diffHours = Math.round(diffMs / 3600000);
  if (diffHours < 24) return `Còn ${diffHours} giờ`;
  const diffDays = Math.round(diffMs / (24 * 3600000));
  return `Sau ${diffDays} ngày`;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function FlashcardsView({
  cards,
  onReviewCard,
  onAddCard,
  onDeleteCard,
  onImportCards,
}: FlashcardsViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('review');
  const [deckFilter, setDeckFilter] = useState<DeckFilter>('due');
  const [isRevealed, setIsRevealed] = useState(false);
  const [sessionReviewedCount, setSessionReviewedCount] = useState(0);
  const [sessionDoneIds, setSessionDoneIds] = useState<Set<string>>(new Set());

  // Add Card inline form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newType, setNewType] = useState<SrsCard['type']>('en');
  const [newFrontLang, setNewFrontLang] = useState<LangCode>('en');
  const [newFront, setNewFront] = useState('');
  const [newReading, setNewReading] = useState('');
  const [newBackVi, setNewBackVi] = useState('');
  const [newBackSub, setNewBackSub] = useState('');
  const [newNuance, setNewNuance] = useState('');

  // Browse & Backup state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusBanner, setStatusBanner] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const now = Date.now();
  const dueCount = useMemo(() => getDueCards(cards, now).length, [cards, now]);

  const deckCounts = useMemo(
    () => ({
      due: cards.filter((c) => c.nextReview <= now).length,
      all: cards.length,
      en: cards.filter((c) => matchesDeck(c, 'en', now)).length,
      jp: cards.filter((c) => matchesDeck(c, 'jp', now)).length,
      trap: cards.filter((c) => matchesDeck(c, 'trap', now)).length,
    }),
    [cards, now]
  );

  // Ordered review queue for current deck
  const reviewQueue = useMemo(() => {
    const filtered = cards.filter((c) => matchesDeck(c, deckFilter, now));
    if (deckFilter === 'due') {
      return [...filtered].sort((a, b) => a.nextReview - b.nextReview);
    }
    const remaining = filtered.filter((c) => !sessionDoneIds.has(c.id));
    return remaining.sort((a, b) => {
      const aDue = a.nextReview <= now ? 0 : 1;
      const bDue = b.nextReview <= now ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      return a.nextReview - b.nextReview;
    });
  }, [cards, deckFilter, now, sessionDoneIds]);

  const currentCard: SrsCard | null = reviewQueue[0] ?? null;

  const handleRate = useCallback(
    (quality: 0 | 2 | 3 | 5) => {
      if (!currentCard) return;
      onReviewCard(currentCard.id, quality);
      setIsRevealed(false);
      setSessionReviewedCount((c) => c + 1);
      if (deckFilter !== 'due') {
        setSessionDoneIds((prev) => {
          const next = new Set(prev);
          next.add(currentCard.id);
          return next;
        });
      }
    },
    [currentCard, deckFilter, onReviewCard]
  );

  // Instant keyboard shortcuts: Space to reveal, 1/2/3/4 to rate (ZERO animation delay)
  useEffect(() => {
    if (viewMode !== 'review' || showAddForm || !currentCard) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableElement(e.target)) return;

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (!isRevealed) {
          setIsRevealed(true);
        }
        return;
      }

      if (!isRevealed) return;
      if (e.key === '1') {
        e.preventDefault();
        handleRate(0);
      } else if (e.key === '2') {
        e.preventDefault();
        handleRate(2);
      } else if (e.key === '3') {
        e.preventDefault();
        handleRate(3);
      } else if (e.key === '4') {
        e.preventDefault();
        handleRate(5);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, showAddForm, currentCard, isRevealed, handleRate]);

  // Reset reveal state if deck filter switches
  const handleSelectDeck = (nextDeck: DeckFilter) => {
    setDeckFilter(nextDeck);
    setIsRevealed(false);
  };

  // Filtered browse cards
  const browseCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cards
      .filter((c) => matchesDeck(c, deckFilter, now))
      .filter((c) => {
        if (!q) return true;
        return (
          c.front.toLowerCase().includes(q) ||
          c.backVi.toLowerCase().includes(q) ||
          (c.backSub?.toLowerCase().includes(q) ?? false) ||
          (c.frontReading?.toLowerCase().includes(q) ?? false) ||
          (c.nuanceNote?.toLowerCase().includes(q) ?? false) ||
          (c.source?.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [cards, deckFilter, now, searchQuery]);

  // Add new card submit
  const handleSubmitNewCard = (e: FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBackVi.trim()) return;

    onAddCard({
      type: newType,
      front: newFront.trim(),
      frontReading: newReading.trim() || undefined,
      frontLang: newFrontLang,
      backVi: newBackVi.trim(),
      backSub: newBackSub.trim() || undefined,
      nuanceNote: newNuance.trim() || undefined,
      source: 'Tự thêm thủ công',
    });

    setNewFront('');
    setNewReading('');
    setNewBackVi('');
    setNewBackSub('');
    setNewNuance('');
    setShowAddForm(false);
    setStatusBanner({ tone: 'ok', text: 'Đã thêm thẻ mới vào bộ ôn SM-2.' });
  };

  // Export JSON backup
  const handleExportJson = () => {
    try {
      const payload = JSON.stringify(cards, null, 2);
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `kotobridge-flashcards-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusBanner({
        tone: 'ok',
        text: `Đã xuất sao lưu ${cards.length} thẻ ra tệp JSON.`,
      });
    } catch {
      setStatusBanner({
        tone: 'error',
        text: 'Không thể xuất tệp sao lưu trên trình duyệt này.',
      });
    }
  };

  // Import JSON backup
  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          setStatusBanner({
            tone: 'error',
            text: 'Tệp JSON không đúng định dạng danh sách thẻ của KotoBridge.',
          });
          return;
        }

        const validTypes = new Set<SrsCard['type']>(['en', 'jp', 'bilingual', 'trap']);
        const validLangs = new Set<LangCode>(['en', 'ja', 'vi']);
        const sanitized: SrsCard[] = [];

        for (const raw of parsed) {
          if (!raw || typeof raw !== 'object') continue;
          const obj = raw as Record<string, unknown>;
          const front = typeof obj.front === 'string' ? obj.front.trim() : '';
          const backVi = typeof obj.backVi === 'string' ? obj.backVi.trim() : '';
          if (!front || !backVi) continue;

          sanitized.push({
            id:
              typeof obj.id === 'string' && obj.id.trim()
                ? obj.id
                : `imp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            type: validTypes.has(obj.type as SrsCard['type'])
              ? (obj.type as SrsCard['type'])
              : 'bilingual',
            front,
            frontReading: typeof obj.frontReading === 'string' ? obj.frontReading : undefined,
            frontLang: validLangs.has(obj.frontLang as LangCode)
              ? (obj.frontLang as LangCode)
              : 'en',
            backVi,
            backSub: typeof obj.backSub === 'string' ? obj.backSub : undefined,
            nuanceNote: typeof obj.nuanceNote === 'string' ? obj.nuanceNote : undefined,
            exampleEn: typeof obj.exampleEn === 'string' ? obj.exampleEn : undefined,
            exampleJp: typeof obj.exampleJp === 'string' ? obj.exampleJp : undefined,
            source: typeof obj.source === 'string' ? obj.source : 'Nhập từ sao lưu',
            easeFactor:
              typeof obj.easeFactor === 'number' && obj.easeFactor >= 1.3 ? obj.easeFactor : 2.5,
            interval: typeof obj.interval === 'number' && obj.interval >= 0 ? obj.interval : 0,
            repetitions:
              typeof obj.repetitions === 'number' && obj.repetitions >= 0 ? obj.repetitions : 0,
            nextReview: typeof obj.nextReview === 'number' ? obj.nextReview : 0,
            createdAt: typeof obj.createdAt === 'number' ? obj.createdAt : Date.now(),
          });
        }

        if (sanitized.length === 0) {
          setStatusBanner({
            tone: 'error',
            text: 'Không tìm thấy thẻ hợp lệ nào trong tệp JSON bạn chọn.',
          });
          return;
        }

        onImportCards(sanitized);
        setSessionDoneIds(new Set());
        setIsRevealed(false);
        setStatusBanner({
          tone: 'ok',
          text: `Đã khôi phục thành công ${sanitized.length} thẻ từ tệp sao lưu.`,
        });
      } catch {
        setStatusBanner({
          tone: 'error',
          text: 'Tệp JSON bị lỗi cú pháp — hãy chọn đúng tệp đã xuất từ KotoBridge.',
        });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-[28px] font-bold text-[var(--ink-primary)] tracking-tight">
            Thẻ Ôn Tập Ngắt Quãng (SM-2)
          </h1>
          <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)]">
            Ôn đúng lúc sắp quên — thuật toán tự giãn khoảng lặp cho từng câu, từ vựng và bẫy đọc hiểu bạn đã lưu.
          </p>
        </div>

        {/* Summary & Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="kb-press inline-flex items-center gap-1.5 h-10 px-3.5 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium hover:bg-[var(--indigo-seal-hover)] cursor-pointer"
          >
            {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showAddForm ? 'Đóng khung thêm' : 'Thêm thẻ mới'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="kb-press inline-flex items-center gap-1.5 h-10 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs sm:text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Xuất JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="kb-press inline-flex items-center gap-1.5 h-10 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs sm:text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Nhập JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </header>

      {/* Status feedback banner */}
      {statusBanner && (
        <div
          className={`rounded-[var(--radius-control)] border px-4 py-3 flex items-center justify-between gap-3 text-sm ${
            statusBanner.tone === 'ok'
              ? 'bg-[var(--ok-soft)] border-[var(--ok-border)] text-[var(--ink-primary)]'
              : 'bg-[var(--trap-soft)] border-[var(--trap-border)] text-[var(--ink-primary)]'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusBanner.tone === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-[var(--ok-moss)] shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[var(--trap-vermilion)] shrink-0" />
            )}
            <span>{statusBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            aria-label="Ẩn thông báo"
            className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--radius-control)] text-[var(--ink-tertiary)] hover:bg-[var(--paper-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Inline "Thêm thẻ mới" Panel */}
      {showAddForm && (
        <form onSubmit={handleSubmitNewCard} className="kb-enter kb-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--rule-subtle)]">
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Tạo thẻ ôn tập mới
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              Phím tắt ôn tập tạm nghỉ khi bạn đang nhập liệu
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">Phân loại thẻ</span>
              <select
                value={newType}
                onChange={(e) => {
                  const val = e.target.value as SrsCard['type'];
                  setNewType(val);
                  if (val === 'jp') setNewFrontLang('ja');
                  else if (val === 'en') setNewFrontLang('en');
                }}
                className="kb-inset w-full h-10 px-3 text-sm text-[var(--ink-primary)]"
              >
                <option value="en">Tiếng Anh</option>
                <option value="jp">Tiếng Nhật</option>
                <option value="bilingual">Song ngữ Anh · Nhật</option>
                <option value="trap">Bẫy đọc hiểu dễ sai</option>
              </select>
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                Giọng đọc âm mặt trước
              </span>
              <select
                value={newFrontLang}
                onChange={(e) => setNewFrontLang(e.target.value as LangCode)}
                className="kb-inset w-full h-10 px-3 text-sm text-[var(--ink-primary)]"
              >
                <option value="en">Tiếng Anh (en-US)</option>
                <option value="ja">Tiếng Nhật (ja-JP)</option>
                <option value="vi">Tiếng Việt (vi-VN)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                Mặt trước (Từ / Câu cần nhớ) *
              </span>
              <input
                type="text"
                required
                value={newFront}
                onChange={(e) => setNewFront(e.target.value)}
                placeholder="Ví dụ: I am used to waking up early."
                className="kb-inset w-full h-10 px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                Phiên âm IPA / Furigana · Romaji (tùy chọn)
              </span>
              <input
                type="text"
                value={newReading}
                onChange={(e) => setNewReading(e.target.value)}
                placeholder="Ví dụ: /aɪ æm juːst tuː.../ hoặc だいじょうぶです"
                className="kb-inset w-full h-10 px-3 text-sm font-ipa text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                Nghĩa tiếng Việt chuẩn sát ngữ cảnh *
              </span>
              <input
                type="text"
                required
                value={newBackVi}
                onChange={(e) => setNewBackVi(e.target.value)}
                placeholder="Ví dụ: Tôi đã quen với việc dậy sớm rồi."
                className="kb-inset w-full h-10 px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                Câu đối chiếu ngôn ngữ kia (tùy chọn)
              </span>
              <input
                type="text"
                value={newBackSub}
                onChange={(e) => setNewBackSub(e.target.value)}
                placeholder="Ví dụ: 早起きに慣れています (Hayaoki ni narete imasu)"
                className="kb-inset w-full h-10 px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-[var(--ink-secondary)]">
              Ghi chú sắc thái / Cảnh báo bẫy hiểu sai (tùy chọn)
            </span>
            <textarea
              rows={2}
              value={newNuance}
              onChange={(e) => setNewNuance(e.target.value)}
              placeholder="Ghi lại lý do dễ hiểu nhầm hoặc mẹo nhớ nhanh..."
              className="kb-inset w-full p-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] resize-y"
            />
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="kb-press h-10 px-4 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-sm font-medium text-[var(--ink-secondary)] cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={!newFront.trim() || !newBackVi.trim()}
              className="kb-press inline-flex items-center gap-1.5 h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium hover:bg-[var(--indigo-seal-hover)] disabled:opacity-45 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Lưu vào bộ thẻ</span>
            </button>
          </div>
        </form>
      )}

      {/* Deck Filter + View Mode Bar */}
      <div className="kb-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc bộ thẻ">
          {(
            [
              { id: 'due', label: 'Đến hạn', count: deckCounts.due },
              { id: 'all', label: 'Tất cả', count: deckCounts.all },
              { id: 'en', label: 'Tiếng Anh', count: deckCounts.en },
              { id: 'jp', label: 'Tiếng Nhật', count: deckCounts.jp },
              { id: 'trap', label: 'Bẫy hiểu sai', count: deckCounts.trap },
            ] as const
          ).map((item) => {
            const active = deckFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectDeck(item.id)}
                aria-pressed={active}
                className={`kb-press inline-flex items-center gap-1.5 min-h-9 px-3 rounded-[var(--radius-pill)] text-xs sm:text-[13px] font-medium border cursor-pointer ${
                  active
                    ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                    : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
                }`}
              >
                <span>{item.label}</span>
                <span className="tabular-nums text-[11px] opacity-80">({item.count})</span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-[var(--radius-control)] border border-[var(--rule-strong)] p-0.5 bg-[var(--paper-inset)]">
          <button
            type="button"
            onClick={() => setViewMode('review')}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-[6px] text-xs font-medium cursor-pointer ${
              viewMode === 'review'
                ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-tertiary)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Ôn tập</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('browse')}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-[6px] text-xs font-medium cursor-pointer ${
              viewMode === 'browse'
                ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-tertiary)]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Kho thẻ ({cards.length})</span>
          </button>
        </div>
      </div>

      {/* ================================================================ */}
      {/* VIEW 1: SM-2 REVIEW SESSION (ZERO DELAY KEYBOARD ACTIONS)        */}
      {/* ================================================================ */}
      {viewMode === 'review' && (
        <section className="space-y-4">
          {currentCard ? (
            <div className="kb-card p-5 sm:p-7 space-y-6">
              {/* Top Meta Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule-subtle)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-[var(--radius-pill)] border ${TYPE_BADGE[currentCard.type].className}`}
                  >
                    {TYPE_BADGE[currentCard.type].label}
                  </span>
                  {currentCard.source && (
                    <span className="text-xs text-[var(--ink-tertiary)]">{currentCard.source}</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-tertiary)] tabular-nums">
                  <span>
                    Còn trong phiên: <strong className="text-[var(--ink-primary)]">{reviewQueue.length}</strong>
                  </span>
                  <span>
                    Đã ôn: <strong className="text-[var(--ok-moss)]">{sessionReviewedCount}</strong>
                  </span>
                  <span>
                    Hệ số nhớ: <strong className="text-[var(--ink-primary)]">{currentCard.easeFactor.toFixed(2)}</strong>
                  </span>
                </div>
              </div>

              {/* Card Front */}
              <div className="py-4 sm:py-6 text-center space-y-3">
                <p
                  className={`text-2xl sm:text-[30px] font-semibold text-[var(--ink-primary)] leading-snug max-w-2xl mx-auto ${
                    currentCard.frontLang === 'ja' ? 'font-jp' : 'font-editorial'
                  }`}
                >
                  {currentCard.front}
                </p>

                {currentCard.frontReading && (
                  <p className="font-ipa text-xs sm:text-sm text-[var(--ink-tertiary)] max-w-xl mx-auto break-words">
                    {currentCard.frontReading}
                  </p>
                )}

                <div className="pt-2 flex justify-center">
                  <AudioButton
                    text={currentCard.front}
                    lang={currentCard.frontLang}
                    label="Nghe phát âm"
                    showSlow
                    size="md"
                    variant={currentCard.frontLang === 'ja' ? 'jade' : 'indigo'}
                  />
                </div>
              </div>

              {/* Reveal Trigger OR Instant Revealed Back (NO animation delay on reveal!) */}
              {!isRevealed ? (
                <div className="pt-4 border-t border-[var(--rule-subtle)] flex flex-col items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsRevealed(true)}
                    className="kb-press w-full sm:w-auto min-w-[240px] h-11 px-6 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-semibold hover:bg-[var(--indigo-seal-hover)] cursor-pointer"
                  >
                    Hiện đáp án & Giải thích sắc thái
                  </button>
                  <div className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                    <Keyboard className="w-3.5 h-3.5" />
                    <span>Nhấn phím Space để lật thẻ ngay lập tức</span>
                  </div>
                </div>
              ) : (
                <div className="pt-5 border-t border-[var(--rule-subtle)] space-y-5">
                  {/* Natural Vietnamese Meaning */}
                  <div className="rounded-[var(--radius-control)] border border-[var(--vi-border)] bg-[var(--vi-soft)] p-4 space-y-1.5">
                    <div className="text-xs font-medium text-[var(--vi-anchor)]">
                      Nghĩa tiếng Việt chuẩn sát ngữ cảnh
                    </div>
                    <p className="text-lg font-semibold text-[var(--ink-primary)] leading-snug">
                      {currentCard.backVi}
                    </p>
                    {currentCard.backSub && (
                      <p className="text-sm text-[var(--ink-secondary)] font-jp pt-0.5">
                        {currentCard.backSub}
                      </p>
                    )}
                  </div>

                  {/* Nuance / Trap Note */}
                  {currentCard.nuanceNote && (
                    <div
                      className={`rounded-[var(--radius-control)] border p-3.5 flex items-start gap-2.5 text-xs sm:text-[13px] ${
                        currentCard.type === 'trap'
                          ? 'bg-[var(--trap-soft)] border-[var(--trap-border)] text-[var(--ink-primary)]'
                          : 'kb-inset text-[var(--ink-secondary)]'
                      }`}
                    >
                      {currentCard.type === 'trap' ? (
                        <AlertTriangle className="w-4 h-4 text-[var(--trap-vermilion)] shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-[var(--indigo-seal)] shrink-0 mt-0.5" />
                      )}
                      <p className="leading-relaxed">{currentCard.nuanceNote}</p>
                    </div>
                  )}

                  {/* Bilingual Example Sentences */}
                  {(currentCard.exampleEn || currentCard.exampleJp) && (
                    <div className="kb-inset p-3.5 space-y-2 text-xs sm:text-[13px]">
                      <div className="font-medium text-[var(--ink-tertiary)]">Ví dụ trong ngữ cảnh</div>
                      {currentCard.exampleEn && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-editorial text-[15px] text-[var(--ink-primary)]">
                            {currentCard.exampleEn}
                          </span>
                          <AudioButton text={currentCard.exampleEn} lang="en" variant="indigo" size="sm" />
                        </div>
                      )}
                      {currentCard.exampleJp && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-jp text-[15px] text-[var(--ink-primary)]">
                            {currentCard.exampleJp}
                          </span>
                          <AudioButton text={currentCard.exampleJp} lang="ja" variant="jade" size="sm" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* SM-2 Rating Buttons (1 / 2 / 3 / 4) */}
                  <div className="space-y-2.5 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-tertiary)]">
                      <span>Bạn nhớ thẻ này ở mức nào?</span>
                      <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                        <Keyboard className="w-3.5 h-3.5" />
                        Phím tắt: 1 · 2 · 3 · 4
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {(
                        [
                          {
                            keyHint: '1',
                            label: 'Quên',
                            quality: 0 as const,
                            tone: 'bg-[var(--trap-soft)] border-[var(--trap-border)] text-[var(--trap-vermilion)] hover:brightness-95',
                          },
                          {
                            keyHint: '2',
                            label: 'Khó',
                            quality: 2 as const,
                            tone: 'bg-[var(--vi-soft)] border-[var(--vi-border)] text-[var(--vi-anchor)] hover:brightness-95',
                          },
                          {
                            keyHint: '3',
                            label: 'Tốt',
                            quality: 3 as const,
                            tone: 'bg-[var(--indigo-soft)] border-[var(--indigo-border)] text-[var(--indigo-seal)] hover:brightness-95',
                          },
                          {
                            keyHint: '4',
                            label: 'Dễ',
                            quality: 5 as const,
                            tone: 'bg-[var(--ok-soft)] border-[var(--ok-border)] text-[var(--ok-moss)] hover:brightness-95',
                          },
                        ] as const
                      ).map((btn) => (
                        <button
                          key={btn.keyHint}
                          type="button"
                          onClick={() => handleRate(btn.quality)}
                          className={`kb-press min-h-[56px] px-3 py-2.5 rounded-[var(--radius-control)] border flex flex-col items-center justify-center gap-0.5 cursor-pointer ${btn.tone}`}
                        >
                          <div className="flex items-center gap-1.5 text-sm font-semibold">
                            <kbd className="tabular-nums text-[11px] font-ipa px-1.5 py-0.5 rounded bg-[var(--paper-surface)] border border-[var(--rule-subtle)] text-[var(--ink-secondary)]">
                              {btn.keyHint}
                            </kbd>
                            <span>{btn.label}</span>
                          </div>
                          <span className="tabular-nums text-xs opacity-85">
                            {formatIntervalLabel(currentCard, btn.quality)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Empty / Completed Deck State */
            <div className="kb-card p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[var(--ok-soft)] border border-[var(--ok-border)] text-[var(--ok-moss)] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" strokeWidth={1.85} />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                  {deckFilter === 'due'
                    ? 'Tuyệt vời! Bạn đã ôn hết toàn bộ thẻ đến hạn.'
                    : 'Bạn đã đi hết lượt ôn của bộ thẻ này.'}
                </h2>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {sessionReviewedCount > 0
                    ? `Trong phiên này bạn đã ôn ${sessionReviewedCount} lượt thẻ. Bạn có thể chuyển sang ôn trước toàn bộ kho thẻ hoặc thêm thẻ mới từ Xưởng Song ngữ và Công cụ Dịch.`
                    : `Hiện có ${cards.length} thẻ trong kho (${dueCount} thẻ đến hạn). Chọn "Tất cả" để ôn chủ động ngay bây giờ hoặc thêm thẻ mới.`}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {deckFilter === 'due' && cards.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSessionDoneIds(new Set());
                      setDeckFilter('all');
                      setIsRevealed(false);
                    }}
                    className="kb-press h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium hover:bg-[var(--indigo-seal-hover)] cursor-pointer"
                  >
                    Ôn trước toàn bộ {cards.length} thẻ
                  </button>
                )}

                {deckFilter !== 'due' && sessionDoneIds.size > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSessionDoneIds(new Set());
                      setIsRevealed(false);
                    }}
                    className="kb-press inline-flex items-center gap-1.5 h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium hover:bg-[var(--indigo-seal-hover)] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Ôn lại lượt mới</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="kb-press inline-flex items-center gap-1.5 h-10 px-4 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tạo thẻ mới</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ================================================================ */}
      {/* VIEW 2: BROWSE, SEARCH & MANAGE ALL CARDS                        */}
      {/* ================================================================ */}
      {viewMode === 'browse' && (
        <section className="kb-enter space-y-4">
          <div className="kb-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo câu tiếng Anh, tiếng Nhật, nghĩa tiếng Việt hoặc ghi chú..."
                className="kb-inset w-full h-10 pl-9 pr-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>
            <span className="text-xs text-[var(--ink-tertiary)] tabular-nums shrink-0">
              Hiển thị <strong className="text-[var(--ink-primary)]">{browseCards.length}</strong> / {cards.length} thẻ
            </span>
          </div>

          {browseCards.length === 0 ? (
            <div className="kb-card p-8 text-center space-y-2">
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                Không tìm thấy thẻ nào khớp với bộ lọc hiện tại.
              </p>
              <p className="text-xs text-[var(--ink-tertiary)]">
                Thử xóa từ khóa tìm kiếm hoặc chuyển bộ lọc sang "Tất cả".
              </p>
            </div>
          ) : (
            <div className="kb-card divide-y divide-[var(--rule-subtle)]">
              {browseCards.map((card) => {
                const isDue = card.nextReview <= now;
                return (
                  <div
                    key={card.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-[var(--radius-pill)] border ${TYPE_BADGE[card.type].className}`}
                        >
                          {TYPE_BADGE[card.type].label}
                        </span>
                        <span
                          className={`tabular-nums text-[11px] font-medium px-2 py-0.5 rounded-[var(--radius-pill)] ${
                            isDue
                              ? 'bg-[var(--trap-soft)] text-[var(--trap-vermilion)]'
                              : 'bg-[var(--paper-inset)] text-[var(--ink-tertiary)]'
                          }`}
                        >
                          {formatNextDueStatus(card, now)}
                        </span>
                        <span className="tabular-nums text-[11px] text-[var(--ink-muted)]">
                          Lặp: {card.repetitions} · Chu kỳ: {card.interval} ngày
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <p
                          className={`text-base font-semibold text-[var(--ink-primary)] break-words ${
                            card.frontLang === 'ja' ? 'font-jp' : 'font-editorial'
                          }`}
                        >
                          {card.front}
                        </p>
                        {card.frontReading && (
                          <p className="font-ipa text-xs text-[var(--ink-tertiary)] break-words">
                            {card.frontReading}
                          </p>
                        )}
                      </div>

                      <p className="text-sm font-medium text-[var(--vi-anchor)]">{card.backVi}</p>
                      {card.backSub && (
                        <p className="text-xs text-[var(--ink-secondary)] font-jp">{card.backSub}</p>
                      )}
                      {card.nuanceNote && (
                        <p className="text-xs text-[var(--ink-tertiary)] leading-relaxed">
                          {card.nuanceNote}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <AudioButton
                        text={card.front}
                        lang={card.frontLang}
                        showSlow
                        size="sm"
                        variant={card.frontLang === 'ja' ? 'jade' : 'indigo'}
                      />
                      <button
                        type="button"
                        onClick={() => onDeleteCard(card.id)}
                        title="Xóa thẻ này"
                        aria-label={`Xóa thẻ ${card.front}`}
                        className="kb-press h-9 w-9 inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-[var(--ink-tertiary)] hover:text-[var(--trap-vermilion)] hover:border-[var(--trap-border)] hover:bg-[var(--trap-soft)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

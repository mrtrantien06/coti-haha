import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkPlus,
  BookOpen,
  Check,
  Clock,
  Flame,
  Languages,
  Layers,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { BILINGUAL_SENTENCES, FEATURED_DAILY_TRAPS } from '../data/bilingualData';
import { getDueCards } from '../lib/srs';
import type { LearnerProgress, NavSection, NewFlashcardInput, SrsCard } from '../types/learning';
import { AudioButton } from './AudioButton';
import { SyntaxBridge } from './SyntaxBridge';

export interface DashboardViewProps {
  progress: LearnerProgress;
  cards: SrsCard[];
  onNavigate: (section: NavSection) => void;
  onQuickTranslate: (query: string) => void;
  onSaveFlashcard: (card: NewFlashcardInput) => void;
  savedFronts: Set<string>;
}

const QUICK_SAMPLE_QUERIES = [
  'I am used to waking up early.',
  '袋は大丈夫です',
  'I can hardly hear you.',
];

const PREVIEW_SENTENCE_IDS = ['daily-1', 'greet-3', 'daily-2', 'travel-1', 'food-1'];

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Chào buổi sáng';
  if (hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

function getDayIndex(): number {
  const now = new Date();
  return Math.floor(now.getTime() / (24 * 60 * 60 * 1000));
}

export function DashboardView({
  progress,
  cards,
  onNavigate,
  onQuickTranslate,
  onSaveFlashcard,
  savedFronts,
}: DashboardViewProps) {
  const [quickQuery, setQuickQuery] = useState('');
  const daySeed = useMemo(() => getDayIndex(), []);
  const [trapOffset, setTrapOffset] = useState(0);
  const [bridgeOffset, setBridgeOffset] = useState(0);

  const dueCards = useMemo(() => getDueCards(cards), [cards]);
  const dueCount = dueCards.length;
  const masteredSrsCount = useMemo(
    () => cards.filter((c) => c.repetitions >= 2).length,
    [cards]
  );

  const activeTrap =
    FEATURED_DAILY_TRAPS[(daySeed + trapOffset) % FEATURED_DAILY_TRAPS.length];

  const previewPool = useMemo(() => {
    const picked = PREVIEW_SENTENCE_IDS.map((id) =>
      BILINGUAL_SENTENCES.find((s) => s.id === id)
    ).filter((s): s is NonNullable<typeof s> => Boolean(s));
    return picked.length > 0 ? picked : BILINGUAL_SENTENCES;
  }, []);

  const previewSentence = previewPool[(daySeed + bridgeOffset) % previewPool.length];

  const enLessonPct = Math.min(100, Math.round((progress.completedEnLessons.length / 6) * 100));
  const enTrapPct = Math.min(100, Math.round((progress.completedTraps.length / 20) * 100));
  const jpKanaPct = Math.min(100, Math.round((progress.masteredKana.length / 92) * 100));
  const jpLessonPct = Math.min(100, Math.round((progress.completedJpLessons.length / 5) * 100));

  const handleSubmitQuickTranslate = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = quickQuery.trim();
    if (!cleaned) {
      onNavigate('translator');
      return;
    }
    onQuickTranslate(cleaned);
  };

  return (
    <div className="space-y-8">
      {/* ================================================================ */}
      {/* 1. WELCOMING HEADER & RECESSED QUICK TRANSLATE BAR               */}
      {/* ================================================================ */}
      <section className="kb-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-[28px] font-bold text-[var(--ink-primary)] tracking-tight">
              {getTimeGreeting()} — bàn học song ngữ hôm nay
            </h1>
            <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
              Dựng lại khung xương Tiếng Anh thật chắc và chạm bước đầu tiên vào Tiếng Nhật từ con số 0, luôn bám sát nghĩa Tiếng Việt chuẩn ngữ cảnh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-pill)] bg-[var(--vi-soft)] border border-[var(--vi-border)] text-xs font-semibold text-[var(--vi-anchor)] tabular-nums">
              <Flame className="w-3.5 h-3.5" strokeWidth={1.9} />
              <span>Chuỗi {progress.streakDays} ngày</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('flashcards')}
              className="kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-pill)] bg-[var(--indigo-soft)] border border-[var(--indigo-border)] text-xs font-semibold text-[var(--indigo-seal)] tabular-nums cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" strokeWidth={1.85} />
              <span>{dueCount} thẻ đến hạn</span>
            </button>
          </div>
        </div>

        {/* Recessed Quick Translate Bar */}
        <form onSubmit={handleSubmitQuickTranslate} className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1 min-w-0">
              <Languages
                className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.85}
              />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Gõ câu tiếng Anh, tiếng Nhật hoặc tiếng Việt để dịch sát nghĩa ngay..."
                aria-label="Dịch nhanh sát nghĩa Anh Nhật Việt"
                className="kb-inset w-full h-11 pl-10 pr-3.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>
            <button
              type="submit"
              className="kb-press inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium hover:bg-[var(--indigo-seal-hover)] cursor-pointer shrink-0"
            >
              <span>Dịch sát nghĩa</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.85} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--ink-muted)]">Thử nhanh:</span>
            {QUICK_SAMPLE_QUERIES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => onQuickTranslate(sample)}
                className="kb-press min-h-8 px-2.5 py-1 rounded-[var(--radius-pill)] border border-[var(--rule-subtle)] bg-[var(--paper-surface)] text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>
        </form>
      </section>

      {/* ================================================================ */}
      {/* 2. LỘ TRÌNH HÔM NAY (15 PHÚT) — 3 CONCRETE ORDERED STEPS         */}
      {/* ================================================================ */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[var(--ink-primary)]">
              Lộ trình hôm nay (15 phút)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-tertiary)]">
              Ba việc nhỏ vừa sức để học đều mỗi ngày mà không bị quá tải hai ngôn ngữ cùng lúc.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-tertiary)] tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            <span>3 bước · ~5 phút / bước</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Step 1: Japanese Zero */}
          <button
            type="button"
            onClick={() => onNavigate('japanese')}
            className="kb-card kb-lift kb-press p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--jp-soft)] text-[var(--jp-jade)] border border-[var(--jp-border)]">
                  Bước 1 · 5 phút
                </span>
                <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                  {progress.masteredKana.length}/46 Hiragana
                </span>
              </div>
              <h3 className="text-[15px] font-semibold text-[var(--ink-primary)] leading-snug">
                {progress.masteredKana.length === 0
                  ? 'Học 5 chữ Hiragana đầu tiên'
                  : 'Luyện tiếp 5 chữ Kana mới'}
              </h3>
              <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                Nghe phát âm chuẩn, ghi nhớ bằng mẹo hình ảnh và tập viết ngay trên khung ô vuông.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--jp-jade)] pt-1">
              <span>Vào Tiếng Nhật số 0</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          {/* Step 2: English Roots */}
          <button
            type="button"
            onClick={() => onNavigate('english')}
            className="kb-card kb-lift kb-press p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border border-[var(--indigo-border)]">
                  Bước 2 · 5 phút
                </span>
                <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                  {progress.completedEnLessons.length}/6 bài gốc
                </span>
              </div>
              <h3 className="text-[15px] font-semibold text-[var(--ink-primary)] leading-snug">
                1 bài Gốc Tiếng Anh & Bẫy đọc hiểu
              </h3>
              <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                Gỡ một lỗ hổng ngữ pháp S–V–O và chốt 1 cấu trúc dễ dịch nhầm thành phản xạ đúng.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--indigo-seal)] pt-1">
              <span>Vào Gốc Tiếng Anh</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>

          {/* Step 3: SM-2 Flashcards */}
          <button
            type="button"
            onClick={() => onNavigate('flashcards')}
            className="kb-card kb-lift kb-press p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--vi-soft)] text-[var(--vi-anchor)] border border-[var(--vi-border)]">
                  Bước 3 · 5 phút
                </span>
                <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                  {dueCount} thẻ chờ ôn
                </span>
              </div>
              <h3 className="text-[15px] font-semibold text-[var(--ink-primary)] leading-snug">
                {dueCount > 0
                  ? `Ôn ${dueCount} thẻ SRS đến hạn hôm nay`
                  : 'Đã ôn sạch thẻ đến hạn — ôn nhẹ kho thẻ'}
              </h3>
              <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                Lật thẻ bằng phím Space và tự chấm 1–4 để giữ từ vựng và sắc thái luôn tươi mới.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--vi-anchor)] pt-1">
              <span>Mở Thẻ ôn SM-2</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 3. ASYMMETRIC 2-COLUMN EDITORIAL WORKSPACE                       */}
      {/* ================================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (5 cols): Dual-track progress ledger */}
        <aside className="lg:col-span-5 kb-card p-5 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--rule-subtle)]">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              Tiến độ hai lộ trình
            </h2>
            <span className="text-xs text-[var(--ink-muted)] tabular-nums">
              {progress.totalReviews} lượt ôn tích lũy
            </span>
          </div>

          {/* Track 1: English Roots */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--indigo-seal)]" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                  Gốc Tiếng Anh (Khôi phục nền)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('english')}
                className="kb-press min-h-[36px] px-2.5 rounded-[var(--radius-control)] text-xs font-medium text-[var(--indigo-seal)] hover:bg-[var(--indigo-soft)] cursor-pointer"
              >
                Mở học
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--ink-secondary)]">Khung xương Ngữ pháp</span>
                  <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                    {progress.completedEnLessons.length} / 6 bài
                  </span>
                </div>
                <div className="h-2 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] overflow-hidden">
                  <div
                    className="h-full rounded-[var(--radius-pill)] bg-[var(--indigo-seal)] transition-[width] duration-200"
                    style={{ width: `${enLessonPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--ink-secondary)]">Phòng khám Đọc hiểu sai</span>
                  <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                    {progress.completedTraps.length} / 20 bẫy
                  </span>
                </div>
                <div className="h-2 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] overflow-hidden">
                  <div
                    className="h-full rounded-[var(--radius-pill)] bg-[var(--trap-vermilion)] transition-[width] duration-200"
                    style={{ width: `${enTrapPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Track 2: Japanese From Zero */}
          <div className="space-y-3 pt-4 border-t border-[var(--rule-subtle)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--jp-jade)]" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                  Tiếng Nhật từ số 0
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('japanese')}
                className="kb-press min-h-[36px] px-2.5 rounded-[var(--radius-control)] text-xs font-medium text-[var(--jp-jade)] hover:bg-[var(--jp-soft)] cursor-pointer"
              >
                Mở học
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--ink-secondary)]">
                    Chữ Kana đã thuộc (mốc đầu 46 Hiragana)
                  </span>
                  <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                    {progress.masteredKana.length} / 92
                  </span>
                </div>
                <div className="h-2 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] overflow-hidden">
                  <div
                    className="h-full rounded-[var(--radius-pill)] bg-[var(--jp-jade)] transition-[width] duration-200"
                    style={{ width: `${jpKanaPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--ink-secondary)]">Ngữ pháp SOV & Nhịp âm</span>
                  <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                    {progress.completedJpLessons.length} / 5 bài
                  </span>
                </div>
                <div className="h-2 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] overflow-hidden">
                  <div
                    className="h-full rounded-[var(--radius-pill)] bg-[var(--jp-jade)] transition-[width] duration-200"
                    style={{ width: `${jpLessonPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Track 3: SRS Memory Ledger */}
          <div className="space-y-3 pt-4 border-t border-[var(--rule-subtle)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--vi-anchor)]" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                  Trí nhớ dài hạn (SM-2)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('flashcards')}
                className="kb-press min-h-[36px] px-2.5 rounded-[var(--radius-control)] text-xs font-medium text-[var(--vi-anchor)] hover:bg-[var(--vi-soft)] cursor-pointer"
              >
                Ôn ngay
              </button>
            </div>

            <div className="border-y border-[var(--rule-subtle)] py-3 grid grid-cols-3 gap-2 text-center">
              <div className="space-y-0.5">
                <div className="tabular-nums text-lg font-bold text-[var(--ink-primary)]">
                  {cards.length}
                </div>
                <div className="text-xs text-[var(--ink-tertiary)]">Tổng thẻ</div>
              </div>
              <div className="space-y-0.5 border-x border-[var(--rule-subtle)]">
                <div className="tabular-nums text-lg font-bold text-[var(--trap-vermilion)]">
                  {dueCount}
                </div>
                <div className="text-xs text-[var(--ink-tertiary)]">Đến hạn</div>
              </div>
              <div className="space-y-0.5">
                <div className="tabular-nums text-lg font-bold text-[var(--ok-moss)]">
                  {masteredSrsCount}
                </div>
                <div className="text-xs text-[var(--ink-tertiary)]">Nhớ vững</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('bridge')}
                className="kb-press flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[var(--indigo-seal)]" />
                <span>Xưởng 4 Kỹ năng</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('translator')}
                className="kb-press flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5 text-[var(--jp-jade)]" />
                <span>Công cụ Dịch sát nghĩa</span>
              </button>
            </div>
          </div>
        </aside>

        {/* RIGHT COLUMN (7 cols): Daily Misreading Trap — balanced height with progress ledger */}
        <div className="lg:col-span-7">
          {/* Featured Daily Trap Card */}
          <article className="kb-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule-subtle)]">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--trap-soft)] text-[var(--trap-vermilion)] border border-[var(--trap-border)]">
                  <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.85} />
                  <span>Bẫy đọc hiểu hôm nay</span>
                </span>
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  {activeTrap.title}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setTrapOffset((o) => o + 1)}
                className="kb-press inline-flex items-center gap-1.5 h-9 px-2.5 rounded-[var(--radius-control)] text-xs font-medium text-[var(--ink-tertiary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Xem bẫy khác</span>
              </button>
            </div>

            {/* Trap Target Sentence + Audio */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <p
                    className={`text-xl font-semibold text-[var(--ink-primary)] leading-snug ${
                      activeTrap.lang === 'en' ? 'font-editorial' : 'font-jp'
                    }`}
                  >
                    {activeTrap.sentence}
                  </p>
                  <p className="font-ipa text-xs text-[var(--ink-tertiary)] break-words">
                    {activeTrap.reading}
                  </p>
                </div>
                <AudioButton
                  text={activeTrap.sentence}
                  lang={activeTrap.lang}
                  label="Nghe câu"
                  showSlow
                  variant={activeTrap.lang === 'en' ? 'indigo' : 'jade'}
                />
              </div>
            </div>

            {/* Contrast strip: Wrong Literal vs Right Contextual (clean divider, no nested card box) */}
            <div className="border-y border-[var(--rule-subtle)] py-3.5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-[13px]">
              <div className="space-y-1">
                <div className="font-semibold text-[var(--trap-vermilion)]">
                  Hay dịch nhầm theo mặt chữ
                </div>
                <p className="text-[var(--ink-secondary)] line-through decoration-[var(--trap-vermilion)]/60">
                  {activeTrap.wrongIdeaVi}
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[var(--ok-moss)]">
                  Nghĩa đúng sát ngữ cảnh
                </div>
                <p className="text-[var(--ink-primary)] font-semibold">
                  {activeTrap.rightMeaningVi}
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
              {activeTrap.explanationVi}
            </p>

            {/* Companion Language Row */}
            <div className="pt-3 border-t border-[var(--rule-subtle)] flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-medium text-[var(--ink-tertiary)]">
                  Câu tương đương bằng {activeTrap.companionLang === 'ja' ? 'Tiếng Nhật' : 'Tiếng Anh'}
                </div>
                <div
                  className={`text-sm font-medium text-[var(--ink-primary)] mt-0.5 ${
                    activeTrap.companionLang === 'ja' ? 'font-jp' : 'font-editorial'
                  }`}
                >
                  {activeTrap.companionText}
                </div>
                <div className="font-ipa text-xs text-[var(--ink-tertiary)]">
                  {activeTrap.companionReading}
                </div>
              </div>
              <AudioButton
                text={activeTrap.companionText}
                lang={activeTrap.companionLang}
                variant={activeTrap.companionLang === 'ja' ? 'jade' : 'indigo'}
                size="sm"
              />
            </div>

            {/* Trap Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--rule-subtle)]">
              <button
                type="button"
                onClick={() =>
                  onSaveFlashcard({
                    type: 'trap',
                    front: activeTrap.sentence,
                    frontReading: activeTrap.reading,
                    frontLang: activeTrap.lang,
                    backVi: activeTrap.rightMeaningVi,
                    backSub: `${activeTrap.companionText} (${activeTrap.companionReading})`,
                    nuanceNote: activeTrap.explanationVi,
                    source: 'Bẫy đọc hiểu hôm nay',
                  })
                }
                disabled={savedFronts.has(activeTrap.sentence)}
                className={`kb-press inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer disabled:cursor-default ${
                  savedFronts.has(activeTrap.sentence)
                    ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                    : 'bg-[var(--indigo-seal)] text-[var(--paper-surface)] border-transparent hover:bg-[var(--indigo-seal-hover)]'
                }`}
              >
                {savedFronts.has(activeTrap.sentence) ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Đã lưu vào thẻ ôn</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Lưu vào thẻ ôn</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onQuickTranslate(activeTrap.sentence)}
                className="kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5 text-[var(--indigo-seal)]" />
                <span>Mổ xẻ trong Dịch sát nghĩa</span>
              </button>
            </div>
          </article>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 4. FULL-WIDTH LIVE INTERACTIVE SYNTAX BRIDGE PREVIEW             */}
      {/* ================================================================ */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--indigo-seal)]" strokeWidth={1.85} />
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              Cầu cú pháp Anh ↔ Nhật trực quan
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBridgeOffset((o) => o + 1)}
              className="kb-press inline-flex items-center gap-1 h-9 px-2.5 rounded-[var(--radius-control)] text-xs font-medium text-[var(--ink-tertiary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Đổi câu</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('bridge')}
              className="kb-press inline-flex items-center gap-1 h-9 px-3 rounded-[var(--radius-control)] text-xs font-semibold text-[var(--indigo-seal)] hover:bg-[var(--indigo-soft)] cursor-pointer"
            >
              <span>Xem đủ 18 cầu câu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <SyntaxBridge
          sentence={previewSentence}
          showFurigana
          showRomaji
          showIpa
          onSaveFlashcard={onSaveFlashcard}
          isSaved={savedFronts.has(previewSentence.en)}
          onTryInTranslator={onQuickTranslate}
        />
      </section>
    </div>
  );
}

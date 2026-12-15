import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Headphones,
  Languages,
  Lightbulb,
  Mic,
  RotateCcw,
  Search,
  Turtle,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  ALL_IPA_SOUNDS,
  ENGLISH_GRAMMAR_LESSONS,
  IPA_CONSONANTS,
  IPA_DIPHTHONGS,
  IPA_VOWELS,
  MINIMAL_PAIRS,
  MISREADING_TRAP_CATEGORIES,
  MISREADING_TRAPS,
  type EnglishGrammarLesson,
  type GrammarFormulaPart,
  type IpaCategory,
  type IpaSound,
  type MisreadingTrap,
  type MisreadingTrapCategory,
} from '../data/englishData';
import { speak } from '../lib/speech';
import type { NewFlashcardInput } from '../types/learning';
import { AudioButton } from './AudioButton';

export interface EnglishRootsViewProps {
  completedLessons: string[];
  completedTraps: string[];
  onToggleLessonComplete: (lessonId: string) => void;
  onToggleTrapComplete: (trapId: string) => void;
  onSaveFlashcard: (card: NewFlashcardInput) => void;
  savedFronts: Set<string>;
  onTryInTranslator: (text: string) => void;
}

type RootsTab = 'ipa' | 'grammar' | 'traps';
type MinimalPairSide = 'left' | 'right';

function generateQuizTargets(count: number): MinimalPairSide[] {
  const half = Math.floor(count / 2);
  const sides: MinimalPairSide[] = [
    ...Array<MinimalPairSide>(half).fill('left'),
    ...Array<MinimalPairSide>(count - half).fill('right'),
  ];
  for (let i = sides.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [sides[i], sides[j]] = [sides[j], sides[i]];
  }
  return sides;
}

const ROLE_CLASS_MAP: Record<GrammarFormulaPart['role'], string> = {
  subject: 'role-subject',
  verb: 'role-verb',
  object: 'role-object',
  aux: 'role-aux',
  modifier: 'role-modifier',
  time: 'role-time',
};

function renderHighlightedSentence(sentence: string, highlightPhrase: string) {
  const needles = highlightPhrase
    .split(/\/|\.{3}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  if (!needles.length) return sentence;

  const escaped = needles.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = sentence.split(regex);

  return parts.map((part, idx) => {
    const isMatch = needles.some((n) => n.toLowerCase() === part.toLowerCase());
    if (!isMatch) return <span key={idx}>{part}</span>;
    return (
      <mark
        key={idx}
        className="bg-[var(--indigo-soft)] text-[var(--indigo-seal)] rounded-[5px] px-1 py-0.5 font-medium"
      >
        {part}
      </mark>
    );
  });
}

export function EnglishRootsView({
  completedLessons,
  completedTraps,
  onToggleLessonComplete,
  onToggleTrapComplete,
  onSaveFlashcard,
  savedFronts,
  onTryInTranslator,
}: EnglishRootsViewProps) {
  const [activeTab, setActiveTab] = useState<RootsTab>('ipa');

  const completedLessonSet = useMemo(() => new Set(completedLessons), [completedLessons]);
  const completedTrapSet = useMemo(() => new Set(completedTraps), [completedTraps]);

  const tabs: { id: RootsTab; label: string; countLabel: string; icon: typeof Volume2 }[] = [
    { id: 'ipa', label: '44 Âm IPA & Phát âm', countLabel: '44 âm', icon: Volume2 },
    {
      id: 'grammar',
      label: 'Khung xương Ngữ pháp',
      countLabel: `${completedLessons.length}/${ENGLISH_GRAMMAR_LESSONS.length}`,
      icon: BookOpen,
    },
    {
      id: 'traps',
      label: 'Phòng khám Đọc hiểu sai',
      countLabel: `${completedTraps.length}/${MISREADING_TRAPS.length}`,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-[var(--ink-primary)]">
            Gốc Tiếng Anh
          </h1>
          <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
            Dựng lại nền tảng chắc từ gốc: chuẩn hóa 44 âm IPA, nắm khung câu cốt lõi và chữa dứt
            điểm 20 bẫy khiến người Việt đọc hiểu sai nghĩa tiếng Anh.
          </p>
        </div>

        {/* Quiet progress readouts (no SaaS hero-metric boxes) */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[var(--paper-surface)] border border-[var(--rule-subtle)] px-3 py-1.5 tabular-nums">
            <BookOpen className="w-3.5 h-3.5 text-[var(--indigo-seal)]" strokeWidth={1.85} />
            <span>
              Ngữ pháp:{' '}
              <strong className="font-semibold text-[var(--ink-primary)]">
                {completedLessons.length}/{ENGLISH_GRAMMAR_LESSONS.length}
              </strong>
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] bg-[var(--paper-surface)] border border-[var(--rule-subtle)] px-3 py-1.5 tabular-nums">
            <AlertTriangle className="w-3.5 h-3.5 text-[var(--trap-vermilion)]" strokeWidth={1.85} />
            <span>
              Bẫy đọc hiểu:{' '}
              <strong className="font-semibold text-[var(--ink-primary)]">
                {completedTraps.length}/{MISREADING_TRAPS.length}
              </strong>
            </span>
          </span>
        </div>
      </header>

      {/* 3 Clean Top Tabs */}
      <nav
        role="tablist"
        aria-label="Các mục học Gốc Tiếng Anh"
        className="kb-inset p-1.5 grid grid-cols-1 sm:grid-cols-3 gap-1.5"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`kb-press min-h-[42px] px-3.5 py-2 rounded-[var(--radius-control)] flex items-center justify-between sm:justify-center gap-2 text-sm font-medium cursor-pointer select-none ${
                isActive
                  ? 'bg-[var(--paper-surface)] text-[var(--indigo-seal)] shadow-[var(--shadow-card)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.85} />
                <span className="truncate">{tab.label}</span>
              </span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-[var(--radius-pill)] tabular-nums shrink-0 ${
                  isActive
                    ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)]'
                    : 'bg-[var(--paper-surface)] text-[var(--ink-tertiary)]'
                }`}
              >
                {tab.countLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Active Tab Panel */}
      <div className="kb-enter" key={activeTab}>
        {activeTab === 'ipa' && (
          <IpaStudioTab
            savedFronts={savedFronts}
            onSaveFlashcard={onSaveFlashcard}
            onTryInTranslator={onTryInTranslator}
          />
        )}

        {activeTab === 'grammar' && (
          <GrammarSkeletonTab
            completedLessonSet={completedLessonSet}
            onToggleLessonComplete={onToggleLessonComplete}
            savedFronts={savedFronts}
            onSaveFlashcard={onSaveFlashcard}
            onTryInTranslator={onTryInTranslator}
          />
        )}

        {activeTab === 'traps' && (
          <MisreadingClinicTab
            completedTrapSet={completedTrapSet}
            onToggleTrapComplete={onToggleTrapComplete}
            savedFronts={savedFronts}
            onSaveFlashcard={onSaveFlashcard}
            onTryInTranslator={onTryInTranslator}
          />
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * TAB 1: 44 IPA SOUNDS + SOUND INSPECTOR + MINIMAL PAIRS LISTENING QUIZ
 * ============================================================================ */

interface IpaStudioTabProps {
  savedFronts: Set<string>;
  onSaveFlashcard: (card: NewFlashcardInput) => void;
  onTryInTranslator: (text: string) => void;
}

function IpaStudioTab({
  savedFronts,
  onSaveFlashcard,
  onTryInTranslator,
}: IpaStudioTabProps) {
  const [selectedSound, setSelectedSound] = useState<IpaSound>(
    () => ALL_IPA_SOUNDS.find((s) => s.id === 'ipa-theta') ?? IPA_VOWELS[0]
  );
  const [categoryFilter, setCategoryFilter] = useState<'all' | IpaCategory>('all');
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const handleSelectSound = (sound: IpaSound) => {
    setSelectedSound(sound);
    setSpeakingWord(sound.sampleWord);
    speak(sound.sampleWord, 'en', 0.9, () => setSpeakingWord(null));
  };

  const handlePlayWord = (word: string, rate = 0.92) => {
    setSpeakingWord(word);
    speak(word, 'en', rate, () => setSpeakingWord(null));
  };

  const isSelectedSaved = savedFronts.has(selectedSound.sampleWord);

  const handleSaveSelectedIpa = () => {
    onSaveFlashcard({
      type: 'en',
      front: selectedSound.sampleWord,
      frontReading: `${selectedSound.symbol} · ${selectedSound.sampleIpa}`,
      frontLang: 'en',
      backVi: selectedSound.sampleVi,
      backSub: `Âm ${selectedSound.symbol} (${selectedSound.groupLabelVi})`,
      nuanceNote: `${selectedSound.mouthTipVi} Lỗi hay gặp: ${selectedSound.commonMistakeVi}`,
      exampleEn: `${selectedSound.sampleWord} (${selectedSound.extraWords.map((w) => w.word).join(', ')})`,
      source: 'Gốc Tiếng Anh · 44 Âm IPA',
    });
  };

  const sections: {
    id: IpaCategory;
    title: string;
    subtitle: string;
    items: IpaSound[];
  }[] = [
    {
      id: 'vowel',
      title: 'Nguyên âm đơn (12 âm)',
      subtitle: 'Dấu hai chấm (ː) báo hiệu âm dài — kéo dài đúng nhịp để không lẫn cặp ship/sheep.',
      items: IPA_VOWELS,
    },
    {
      id: 'diphthong',
      title: 'Nguyên âm đôi (8 âm)',
      subtitle: 'Lướt mượt khẩu hình từ âm đầu sang âm sau trong cùng một hơi thở.',
      items: IPA_DIPHTHONGS,
    },
    {
      id: 'consonant',
      title: 'Phụ âm (24 âm)',
      subtitle: 'Chấm xanh là phụ âm hữu thanh (rung cổ họng); viền mảnh là vô thanh (chỉ thổi hơi).',
      items: IPA_CONSONANTS,
    },
  ];

  const visibleSections =
    categoryFilter === 'all' ? sections : sections.filter((s) => s.id === categoryFilter);

  return (
    <div className="space-y-6">
      {/* Main IPA Board + Sticky Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.95fr)] gap-5 items-start">
        {/* Left: 44-Sound Interactive Board */}
        <section className="kb-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[var(--rule-subtle)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                Bảng phiên âm quốc tế 44 âm IPA
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-tertiary)] mt-0.5">
                Chạm vào từng âm để nghe mẫu ngay lập tức và xem hướng dẫn đặt lưỡi – môi chi tiết.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Tất cả (44)' },
                  { id: 'vowel', label: 'Đơn (12)' },
                  { id: 'diphthong', label: 'Đôi (8)' },
                  { id: 'consonant', label: 'Phụ âm (24)' },
                ] as const
              ).map((chip) => {
                const active = categoryFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setCategoryFilter(chip.id)}
                    className={`kb-press min-h-[34px] px-2.5 py-1 rounded-[var(--radius-pill)] text-xs font-medium border cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                        : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-[var(--rule-subtle)]">
            {visibleSections.map((section) => (
              <div key={section.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                  <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                    {section.title}
                  </h3>
                  <p className="text-xs text-[var(--ink-tertiary)]">{section.subtitle}</p>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {section.items.map((sound) => {
                    const isSelected = selectedSound.id === sound.id;
                    return (
                      <button
                        key={sound.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectSound(sound)}
                        className={`kb-press relative min-h-[64px] px-1.5 py-2 rounded-[var(--radius-control)] border flex flex-col items-center justify-center gap-0.5 text-center cursor-pointer select-none ${
                          isSelected
                            ? 'bg-[var(--indigo-soft)] border-[var(--indigo-seal)] text-[var(--indigo-seal)] ring-1 ring-[var(--indigo-border)]'
                            : 'bg-[var(--paper-canvas)] border-[var(--rule-subtle)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] hover:border-[var(--rule-strong)]'
                        }`}
                      >
                        {sound.category === 'consonant' && sound.voiced !== undefined && (
                          <span
                            title={
                              sound.voiced
                                ? 'Phụ âm hữu thanh (rung cổ họng)'
                                : 'Phụ âm vô thanh (không rung cổ họng)'
                            }
                            className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                              sound.voiced
                                ? 'bg-[var(--jp-jade)]'
                                : 'border border-[var(--ink-muted)] bg-transparent'
                            }`}
                          />
                        )}
                        <span className="font-ipa text-[16px] sm:text-[17px] font-semibold leading-tight">
                          {sound.symbol}
                        </span>
                        <span
                          className={`text-[11px] truncate max-w-full ${
                            isSelected ? 'text-[var(--indigo-seal)]' : 'text-[var(--ink-tertiary)]'
                          }`}
                        >
                          {sound.sampleWord}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Mobile quick jump to Inspector */}
          <div className="lg:hidden px-4 py-3 border-t border-[var(--rule-subtle)] bg-[var(--paper-canvas)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-ipa text-sm font-semibold px-2 py-0.5 rounded-[6px] bg-[var(--indigo-soft)] text-[var(--indigo-seal)]">
                {selectedSound.symbol}
              </span>
              <span className="text-sm font-medium text-[var(--ink-primary)] truncate">
                {selectedSound.sampleWord} — {selectedSound.sampleVi}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="kb-press min-h-[36px] px-3 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-xs font-medium shrink-0 cursor-pointer"
            >
              Xem khẩu hình
            </button>
          </div>
        </section>

        {/* Right: Sound Inspector Panel */}
        <aside
          ref={inspectorRef}
          aria-label="Chi tiết âm IPA đang chọn"
          className="kb-card p-5 space-y-5 lg:sticky lg:top-6"
        >
          {/* Inspector Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-16 h-16 shrink-0 rounded-[12px] bg-[var(--indigo-soft)] border border-[var(--indigo-border)] flex items-center justify-center">
                <span className="font-ipa text-2xl font-bold text-[var(--indigo-seal)]">
                  {selectedSound.symbol}
                </span>
              </div>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-tertiary)]">
                  {selectedSound.groupLabelVi}
                  {selectedSound.category === 'consonant' && selectedSound.voiced !== undefined && (
                    <span
                      className={`inline-block w-1.5 h-1.5 rounded-full ${
                        selectedSound.voiced
                          ? 'bg-[var(--jp-jade)]'
                          : 'border border-[var(--ink-muted)]'
                      }`}
                    />
                  )}
                </span>
                <div className="flex items-baseline gap-2 flex-wrap mt-0.5">
                  <h3 className="font-editorial text-2xl font-semibold text-[var(--ink-primary)] leading-tight">
                    {selectedSound.sampleWord}
                  </h3>
                  <span className="font-ipa text-sm text-[var(--indigo-seal)]">
                    {selectedSound.sampleIpa}
                  </span>
                </div>
                <p className="text-sm font-medium text-[var(--vi-anchor)] mt-0.5">
                  {selectedSound.sampleVi}
                </p>
              </div>
            </div>
          </div>

          {/* Audio + Save Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <AudioButton
              text={selectedSound.sampleWord}
              lang="en"
              label="Nghe từ mẫu"
              showSlow
              size="md"
              variant="indigo"
            />
            <button
              type="button"
              onClick={handleSaveSelectedIpa}
              disabled={isSelectedSaved}
              className={`kb-press h-10 px-3 rounded-[var(--radius-control)] border text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-default ${
                isSelectedSaved
                  ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                  : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {isSelectedSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4" strokeWidth={1.85} />
                  <span>Đã lưu SRS</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4" strokeWidth={1.85} />
                  <span>Lưu thẻ SRS</span>
                </>
              )}
            </button>
          </div>

          {/* Mouth Coaching */}
          <div className="kb-inset p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
              <Mic className="w-3.5 h-3.5 text-[var(--indigo-seal)]" strokeWidth={1.85} />
              <span>Cách đặt lưỡi, môi & luồng hơi</span>
            </div>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {selectedSound.mouthTipVi}
            </p>
          </div>

          {/* Common Vietnamese Learner Mistake (full semantic border) */}
          <div className="rounded-[var(--radius-control)] bg-[var(--trap-soft)] border border-[var(--trap-border)] p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--trap-vermilion)]">
              <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.85} />
              <span>Lỗi người Việt hay mắc</span>
            </div>
            <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
              {selectedSound.commonMistakeVi}
            </p>
          </div>

          {/* 3 Practice Extra Words */}
          <div className="space-y-2 pt-1 border-t border-[var(--rule-subtle)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                3 từ luyện thêm (chạm để nghe)
              </span>
              <button
                type="button"
                onClick={() =>
                  handlePlayWord(
                    `${selectedSound.sampleWord}, ${selectedSound.extraWords.map((w) => w.word).join(', ')}`,
                    0.78
                  )
                }
                className="kb-press text-xs font-medium text-[var(--indigo-seal)] hover:underline cursor-pointer py-1"
              >
                Nghe cả 4 từ
              </button>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {selectedSound.extraWords.map((extra) => {
                const isSpeaking = speakingWord === extra.word;
                return (
                  <button
                    key={extra.word}
                    type="button"
                    onClick={() => handlePlayWord(extra.word, 0.88)}
                    className={`kb-press min-h-[44px] px-3 py-2 rounded-[var(--radius-control)] border flex items-center justify-between gap-2 text-left cursor-pointer ${
                      isSpeaking
                        ? 'bg-[var(--indigo-soft)] border-[var(--indigo-seal)]'
                        : 'bg-[var(--paper-canvas)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
                    }`}
                  >
                    <span className="flex items-baseline gap-2 min-w-0 flex-wrap">
                      <span className="font-medium text-sm text-[var(--ink-primary)]">
                        {extra.word}
                      </span>
                      <span className="font-ipa text-xs text-[var(--indigo-seal)]">
                        {extra.ipa}
                      </span>
                      <span className="text-xs text-[var(--ink-tertiary)]">{extra.vi}</span>
                    </span>
                    <Volume2
                      className={`w-4 h-4 shrink-0 ${
                        isSpeaking ? 'text-[var(--indigo-seal)]' : 'text-[var(--ink-muted)]'
                      }`}
                      strokeWidth={1.8}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shortcut to Translator */}
          <div className="pt-1 border-t border-[var(--rule-subtle)] flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--ink-tertiary)]">
              Muốn xem nghĩa & câu ví dụ đầy đủ?
            </span>
            <button
              type="button"
              onClick={() => onTryInTranslator(selectedSound.sampleWord)}
              className="kb-press min-h-[36px] px-2.5 rounded-[var(--radius-control)] text-xs font-medium text-[var(--indigo-seal)] hover:bg-[var(--indigo-soft)] inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>Mở trong Dịch</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.85} />
            </button>
          </div>
        </aside>
      </div>

      {/* Minimal Pairs Interactive Listening Quiz + Reference Table */}
      <MinimalPairsDrill />
    </div>
  );
}

function MinimalPairsDrill() {
  const [mode, setMode] = useState<'quiz' | 'browse'>('quiz');
  const [targets, setTargets] = useState<MinimalPairSide[]>(() =>
    generateQuizTargets(MINIMAL_PAIRS.length)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedSide, setSelectedSide] = useState<MinimalPairSide | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [playingMode, setPlayingMode] = useState<'normal' | 'slow' | null>(null);

  const currentPair = MINIMAL_PAIRS[currentIndex];
  const targetSide = targets[currentIndex] ?? 'left';
  const targetWord = currentPair[targetSide].word;

  const playTarget = useCallback(
    (speed: 'normal' | 'slow') => {
      setPlayingMode(speed);
      speak(targetWord, 'en', speed === 'slow' ? 0.65 : 0.94, () => setPlayingMode(null));
    },
    [targetWord]
  );

  const handleChoose = useCallback(
    (side: MinimalPairSide) => {
      if (selectedSide !== null || isFinished) return;
      setSelectedSide(side);
      setAnsweredCount((c) => c + 1);
      if (side === targetSide) {
        setCorrectCount((c) => c + 1);
        setStreak((s) => s + 1);
      } else {
        setStreak(0);
      }
    },
    [isFinished, selectedSide, targetSide]
  );

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= MINIMAL_PAIRS.length) {
      setIsFinished(true);
      return;
    }
    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    setSelectedSide(null);
    const nextWord = MINIMAL_PAIRS[nextIdx][targets[nextIdx] ?? 'left'].word;
    speak(nextWord, 'en', 0.94);
  }, [currentIndex, targets]);

  const handleRestart = useCallback(() => {
    const freshTargets = generateQuizTargets(MINIMAL_PAIRS.length);
    setTargets(freshTargets);
    setCurrentIndex(0);
    setSelectedSide(null);
    setCorrectCount(0);
    setAnsweredCount(0);
    setStreak(0);
    setIsFinished(false);
  }, []);

  // Zero-delay keyboard shortcuts for Minimal Pairs Quiz (ignoring input/textarea focus)
  useEffect(() => {
    if (mode !== 'quiz') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '1' && !isFinished && selectedSide === null) {
        e.preventDefault();
        handleChoose('left');
      } else if (e.key === '2' && !isFinished && selectedSide === null) {
        e.preventDefault();
        handleChoose('right');
      } else if ((e.key === 'r' || e.key === 'R') && !isFinished) {
        e.preventDefault();
        playTarget('normal');
      } else if ((e.key === 's' || e.key === 'S') && !isFinished) {
        e.preventDefault();
        playTarget('slow');
      } else if (e.key === 'Enter' && selectedSide !== null && !isFinished) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleChoose, handleNext, isFinished, mode, playTarget, selectedSide]);

  return (
    <section className="kb-card overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-[var(--rule-subtle)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Headphones className="w-4 h-4 text-[var(--indigo-seal)]" strokeWidth={1.85} />
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Luyện tai phân biệt 10 cặp âm dễ nhầm (Minimal Pairs)
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--ink-tertiary)]">
            Những cặp từ người Việt thường nghe và nói lẫn vào nhau nhất: ship/sheep, live/leave,
            think/sink, light/right...
          </p>
        </div>

        <div className="kb-inset p-1 inline-flex items-center gap-1 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setMode('quiz')}
            className={`kb-press min-h-[34px] px-3 rounded-[6px] text-xs font-medium cursor-pointer ${
              mode === 'quiz'
                ? 'bg-[var(--paper-surface)] text-[var(--indigo-seal)] shadow-[var(--shadow-card)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            Trắc nghiệm nghe
          </button>
          <button
            type="button"
            onClick={() => setMode('browse')}
            className={`kb-press min-h-[34px] px-3 rounded-[6px] text-xs font-medium cursor-pointer ${
              mode === 'browse'
                ? 'bg-[var(--paper-surface)] text-[var(--indigo-seal)] shadow-[var(--shadow-card)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            Xem cả 10 cặp
          </button>
        </div>
      </div>

      {mode === 'quiz' ? (
        <div className="p-4 sm:p-6">
          {isFinished ? (
            <div className="max-w-lg mx-auto text-center py-4 space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[var(--ok-soft)] border border-[var(--ok-border)] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-[var(--ok-moss)]" strokeWidth={1.85} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
                  Hoàn thành vòng luyện tai 10 cặp âm
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] tabular-nums">
                  Bạn nghe đúng{' '}
                  <strong className="text-[var(--ok-moss)] font-semibold">
                    {correctCount}/{MINIMAL_PAIRS.length}
                  </strong>{' '}
                  cặp từ ({Math.round((correctCount / MINIMAL_PAIRS.length) * 100)}%).
                </p>
                <p className="text-xs text-[var(--ink-tertiary)] pt-1">
                  {correctCount >= 8
                    ? 'Tai nghe của bạn phân biệt âm khá nhạy rồi — thử chuyển sang luyện đọc to theo từng cặp ở tab "Xem cả 10 cặp".'
                    : 'Đừng lo nếu còn nhầm cặp /ɪ/–/iː/ hoặc /θ/–/s/! Hãy nghe lại tốc độ 0.65x rồi làm thêm một vòng để tai quen dần.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="kb-press h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium inline-flex items-center gap-2 hover:bg-[var(--indigo-seal-hover)] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={1.85} />
                  <span>Luyện lại vòng mới</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('browse')}
                  className="kb-press h-10 px-4 rounded-[var(--radius-control)] bg-[var(--paper-surface)] border border-[var(--rule-strong)] text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] cursor-pointer"
                >
                  Xem bảng đối chiếu 10 cặp
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5 max-w-2xl mx-auto">
              {/* Progress Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)] tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    Cặp {currentIndex + 1} / {MINIMAL_PAIRS.length}
                  </span>
                  <span className="font-ipa px-2 py-0.5 rounded-[6px] bg-[var(--indigo-soft)] text-[var(--indigo-seal)]">
                    {currentPair.soundContrast}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span>
                    Đúng:{' '}
                    <strong className="text-[var(--ok-moss)]">
                      {correctCount}/{answeredCount}
                    </strong>
                  </span>
                  {streak >= 2 && (
                    <span className="text-[var(--vi-anchor)] font-medium">
                      Chuỗi {streak} đúng liên tiếp
                    </span>
                  )}
                </div>
              </div>

              {/* Thin progress track */}
              <div className="h-1.5 w-full rounded-full bg-[var(--paper-inset)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--indigo-seal)] transition-[width] duration-200 ease-out"
                  style={{ width: `${((currentIndex + (selectedSide ? 1 : 0)) / MINIMAL_PAIRS.length) * 100}%` }}
                />
              </div>

              {/* Audio Play Prompt */}
              <div className="kb-inset p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    Bấm nghe rồi chọn đúng từ bạn vừa nghe thấy
                  </p>
                  <p className="text-xs text-[var(--ink-tertiary)] mt-0.5">
                    {currentPair.titleVi} · Phím tắt: R (nghe), S (chậm), 1/2 (chọn)
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => playTarget('normal')}
                    className={`kb-press h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium inline-flex items-center gap-2 hover:bg-[var(--indigo-seal-hover)] cursor-pointer ${
                      playingMode === 'normal' ? 'ring-2 ring-[var(--rule-focus)]' : ''
                    }`}
                  >
                    <Volume2 className="w-4 h-4" strokeWidth={1.85} />
                    <span>Nghe âm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => playTarget('slow')}
                    className={`kb-press h-10 px-3 rounded-[var(--radius-control)] bg-[var(--paper-surface)] border border-[var(--rule-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] inline-flex items-center gap-1.5 cursor-pointer ${
                      playingMode === 'slow' ? 'ring-2 ring-[var(--rule-focus)]' : ''
                    }`}
                  >
                    <Turtle className="w-4 h-4" strokeWidth={1.75} />
                    <span className="tabular-nums">0.65x</span>
                  </button>
                </div>
              </div>

              {/* 2 Choice Buttons */}
              <div className="grid grid-cols-2 gap-3">
                {(['left', 'right'] as const).map((side, idx) => {
                  const option = currentPair[side];
                  const isChosen = selectedSide === side;
                  const isCorrectChoice = targetSide === side;
                  const revealed = selectedSide !== null;

                  let stateClasses =
                    'bg-[var(--paper-surface)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] hover:border-[var(--indigo-seal)] text-[var(--ink-primary)]';
                  if (revealed) {
                    if (isCorrectChoice) {
                      stateClasses =
                        'bg-[var(--ok-soft)] border-[var(--ok-moss)] text-[var(--ink-primary)]';
                    } else if (isChosen && !isCorrectChoice) {
                      stateClasses =
                        'bg-[var(--trap-soft)] border-[var(--trap-vermilion)] text-[var(--ink-primary)]';
                    } else {
                      stateClasses =
                        'bg-[var(--paper-canvas)] border-[var(--rule-subtle)] text-[var(--ink-tertiary)]';
                    }
                  }

                  return (
                    <button
                      key={side}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleChoose(side)}
                      className={`kb-press min-h-[92px] p-4 rounded-[var(--radius-card)] border text-left flex flex-col justify-between gap-2 cursor-pointer disabled:cursor-default ${stateClasses}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] text-[var(--ink-tertiary)] tabular-nums">
                          Phím {idx + 1}
                        </span>
                        {revealed && isCorrectChoice && (
                          <CheckCircle2
                            className="w-4 h-4 text-[var(--ok-moss)]"
                            strokeWidth={2}
                          />
                        )}
                        {revealed && isChosen && !isCorrectChoice && (
                          <XCircle
                            className="w-4 h-4 text-[var(--trap-vermilion)]"
                            strokeWidth={2}
                          />
                        )}
                      </div>

                      <div>
                        <div className="font-editorial text-2xl font-semibold leading-tight">
                          {option.word}
                        </div>
                        {revealed ? (
                          <div className="mt-1 space-y-0.5">
                            <div className="font-ipa text-xs text-[var(--indigo-seal)]">
                              {option.ipa}
                            </div>
                            <div className="text-xs text-[var(--ink-secondary)]">{option.vi}</div>
                          </div>
                        ) : (
                          <div className="text-xs text-[var(--ink-muted)] mt-1">
                            Chọn nếu nghe thấy từ này
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Post-answer IPA Contrast & Next */}
              {selectedSide !== null && (
                <div className="kb-enter rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-canvas)] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      {selectedSide === targetSide ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[var(--ok-moss)]" strokeWidth={2} />
                          <span className="text-[var(--ok-moss)]">
                            Chính xác! Đáp án là “{currentPair[targetSide].word}” (
                            {currentPair[targetSide].ipa}).
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-[var(--trap-vermilion)]" strokeWidth={2} />
                          <span className="text-[var(--trap-vermilion)]">
                            Chưa đúng — âm vừa đọc là “{currentPair[targetSide].word}” (
                            {currentPair[targetSide].ipa}).
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {currentPair.tipVi}
                  </p>

                  {/* Replay both side by side */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--rule-subtle)]">
                    <div className="flex flex-wrap items-center gap-2">
                      <AudioButton
                        text={currentPair.left.word}
                        lang="en"
                        label={`${currentPair.left.word} ${currentPair.left.ipa}`}
                      />
                      <AudioButton
                        text={currentPair.right.word}
                        lang="en"
                        label={`${currentPair.right.word} ${currentPair.right.ipa}`}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleNext}
                      className="kb-press h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[var(--indigo-seal-hover)] cursor-pointer"
                    >
                      <span>
                        {currentIndex + 1 >= MINIMAL_PAIRS.length ? 'Xem kết quả' : 'Cặp tiếp theo'}
                      </span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.85} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Browse all 10 minimal pairs cleanly */
        <div className="divide-y divide-[var(--rule-subtle)]">
          {MINIMAL_PAIRS.map((pair) => (
            <div key={pair.id} className="p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-ipa text-xs font-semibold px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border border-[var(--indigo-border)]">
                    {pair.soundContrast}
                  </span>
                  <span className="text-sm font-medium text-[var(--ink-primary)]">
                    {pair.titleVi}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[pair.left, pair.right].map((item) => (
                  <div
                    key={item.word}
                    className="kb-inset p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-editorial text-xl font-semibold text-[var(--ink-primary)]">
                            {item.word}
                          </span>
                          <span className="font-ipa text-xs text-[var(--indigo-seal)]">
                            {item.ipa}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[var(--vi-anchor)] mt-0.5">
                          {item.vi}
                        </p>
                      </div>
                      <AudioButton text={item.word} lang="en" showSlow size="sm" />
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {item.exampleEn}{' '}
                      <span className="text-[var(--ink-tertiary)]">— {item.exampleVi}</span>
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[var(--ink-tertiary)] leading-relaxed">{pair.tipVi}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ============================================================================
 * TAB 2: 6 FOUNDATIONAL ENGLISH GRAMMAR LESSONS
 * ============================================================================ */

interface GrammarSkeletonTabProps {
  completedLessonSet: Set<string>;
  onToggleLessonComplete: (lessonId: string) => void;
  savedFronts: Set<string>;
  onSaveFlashcard: (card: NewFlashcardInput) => void;
  onTryInTranslator: (text: string) => void;
}

function GrammarSkeletonTab({
  completedLessonSet,
  onToggleLessonComplete,
  savedFronts,
  onSaveFlashcard,
  onTryInTranslator,
}: GrammarSkeletonTabProps) {
  const [selectedLessonId, setSelectedLessonId] = useState<string>(ENGLISH_GRAMMAR_LESSONS[0].id);
  // Store quiz selections keyed by questionId so switching lessons keeps answers intact
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const lessonIndex = Math.max(
    0,
    ENGLISH_GRAMMAR_LESSONS.findIndex((l) => l.id === selectedLessonId)
  );
  const lesson: EnglishGrammarLesson = ENGLISH_GRAMMAR_LESSONS[lessonIndex];
  const isCompleted = completedLessonSet.has(lesson.id);

  const quizStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of lesson.questions) {
      if (selectedAnswers[q.id] !== undefined) {
        answered += 1;
        if (selectedAnswers[q.id] === q.correctIndex) correct += 1;
      }
    }
    return { answered, correct, total: lesson.questions.length };
  }, [lesson.questions, selectedAnswers]);

  const handleResetQuiz = () => {
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      for (const q of lesson.questions) {
        delete next[q.id];
      }
      return next;
    });
  };

  const completionPct = Math.round(
    (completedLessonSet.size / ENGLISH_GRAMMAR_LESSONS.length) * 100
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-5 items-start">
      {/* Left: Ordered 6-Lesson Curriculum Selector */}
      <aside className="kb-card p-3.5 space-y-3 lg:sticky lg:top-6">
        <div className="px-1.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink-primary)]">
              Lộ trình 6 bài nền tảng
            </span>
            <span className="tabular-nums font-medium text-[var(--ok-moss)]">
              {completedLessonSet.size}/{ENGLISH_GRAMMAR_LESSONS.length}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--paper-inset)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--ok-moss)] transition-[width] duration-200 ease-out"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <nav aria-label="Danh sách 6 bài ngữ pháp" className="space-y-1">
          {ENGLISH_GRAMMAR_LESSONS.map((item) => {
            const active = item.id === lesson.id;
            const done = completedLessonSet.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedLessonId(item.id)}
                className={`kb-press w-full min-h-[48px] px-3 py-2.5 rounded-[var(--radius-control)] border text-left flex items-start gap-2.5 cursor-pointer ${
                  active
                    ? 'bg-[var(--indigo-soft)] border-[var(--indigo-border)] text-[var(--indigo-seal)]'
                    : 'bg-transparent border-transparent text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--ok-moss)]" strokeWidth={2} />
                  ) : (
                    <span
                      className={`w-4 h-4 rounded-full text-[11px] font-semibold inline-flex items-center justify-center tabular-nums border ${
                        active
                          ? 'border-[var(--indigo-seal)] text-[var(--indigo-seal)]'
                          : 'border-[var(--rule-strong)] text-[var(--ink-tertiary)]'
                      }`}
                    >
                      {item.step}
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium leading-snug">{item.shortTitle}</span>
                  <span
                    className={`block text-[11px] mt-0.5 tabular-nums ${
                      active ? 'text-[var(--indigo-seal)]/80' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    Bài {item.step} · khoảng {item.durationMin} phút
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Right: Spacious Lesson Reading & Interactive Check */}
      <article className="kb-card overflow-hidden">
        {/* Lesson Title & Goal */}
        <div className="p-5 sm:p-7 border-b border-[var(--rule-subtle)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--indigo-soft)] text-[var(--indigo-seal)] tabular-nums">
              Bài {lesson.step} / {ENGLISH_GRAMMAR_LESSONS.length} · ~{lesson.durationMin} phút đọc &
              luyện
            </span>

            <button
              type="button"
              onClick={() => onToggleLessonComplete(lesson.id)}
              className={`kb-press h-9 px-3 rounded-[var(--radius-control)] border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                isCompleted
                  ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                  : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Đã hoàn thành</span>
                </>
              ) : (
                <>
                  <Circle className="w-3.5 h-3.5" strokeWidth={1.85} />
                  <span>Đánh dấu hoàn thành</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-2 max-w-[68ch]">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink-primary)] leading-snug">
              {lesson.title}
            </h2>
            <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
              {lesson.goalVi}
            </p>
          </div>

          {/* Why Vietnamese learners struggle */}
          <div className="rounded-[var(--radius-control)] bg-[var(--vi-soft)] border border-[var(--vi-border)] p-4 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--vi-anchor)]">
              <Lightbulb className="w-4 h-4 shrink-0" strokeWidth={1.85} />
              <span>Vì sao người Việt hay bị vướng ở phần này?</span>
            </div>
            <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
              {lesson.whyLearnersStruggleVi}
            </p>
          </div>
        </div>

        {/* Visual Formula Workbench */}
        <div className="p-5 sm:p-7 border-b border-[var(--rule-subtle)] space-y-4">
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">
            {lesson.visualFormulaTitle}
          </h3>

          <div className="kb-inset p-4 space-y-4">
            <div className="flex flex-wrap items-stretch gap-2">
              {lesson.visualFormulaParts.map((part, idx) => (
                <div key={part.label} className="flex items-center gap-2 flex-1 min-w-[140px]">
                  <div
                    className={`w-full h-full rounded-[var(--radius-control)] px-3 py-2.5 space-y-0.5 ${ROLE_CLASS_MAP[part.role]}`}
                  >
                    <div className="text-xs font-semibold">{part.label}</div>
                    <div className="text-xs opacity-90 leading-snug">{part.detail}</div>
                  </div>
                  {idx < lesson.visualFormulaParts.length - 1 && (
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0 hidden sm:block"
                      strokeWidth={1.8}
                    />
                  )}
                </div>
              ))}
            </div>

            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {lesson.visualFormulaNoteVi}
            </p>

            {lesson.mentalModelItems && lesson.mentalModelItems.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2 border-t border-[var(--rule-subtle)]">
                {lesson.mentalModelItems.map((model) => (
                  <div
                    key={model.badge}
                    className="rounded-[var(--radius-control)] bg-[var(--paper-surface)] border border-[var(--rule-subtle)] p-3 space-y-1"
                  >
                    <span className="inline-block text-[11px] font-semibold text-[var(--indigo-seal)]">
                      {model.badge}
                    </span>
                    <div className="text-xs sm:text-sm font-semibold text-[var(--ink-primary)]">
                      {model.title}
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                      {model.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* EN <-> JP <-> VI Comparison Table (responsive stack on mobile, crisp grid on md+) */}
        <div className="p-5 sm:p-7 border-b border-[var(--rule-subtle)] space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-[var(--ink-primary)]">
              Đối chiếu Anh ↔ Nhật ↔ Tiếng Việt sát nghĩa
            </h3>
            <span className="text-xs text-[var(--ink-tertiary)]">
              Nghe cả tiếng Anh (có 0.65x) và câu tương đương tiếng Nhật
            </span>
          </div>

          <div className="rounded-[var(--radius-control)] border border-[var(--rule-subtle)] overflow-hidden divide-y divide-[var(--rule-subtle)]">
            {lesson.comparisonRows.map((row) => {
              const rowSaved = savedFronts.has(row.en);
              return (
                <div
                  key={row.en}
                  className="p-4 bg-[var(--paper-surface)] hover:bg-[var(--paper-canvas)]/60 transition-colors duration-150 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] text-[var(--ink-secondary)]">
                      {row.tag}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <AudioButton text={row.en} lang="en" showSlow size="sm" variant="indigo" />
                      <button
                        type="button"
                        disabled={rowSaved}
                        onClick={() =>
                          onSaveFlashcard({
                            type: 'bilingual',
                            front: row.en,
                            frontReading: row.ipa,
                            frontLang: 'en',
                            backVi: row.viAccurate,
                            backSub: `${row.jp} (${row.jpReading})`,
                            nuanceNote: row.viLiteralContrast,
                            exampleEn: row.en,
                            exampleJp: row.jp,
                            source: `Ngữ pháp · Bài ${lesson.step}`,
                          })
                        }
                        title={rowSaved ? 'Đã lưu vào thẻ ôn SRS' : 'Lưu câu này vào thẻ SRS'}
                        className={`kb-press h-9 px-2.5 rounded-[var(--radius-control)] border text-xs font-medium inline-flex items-center gap-1 cursor-pointer disabled:cursor-default ${
                          rowSaved
                            ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                            : 'bg-[var(--paper-surface)] text-[var(--ink-tertiary)] border-[var(--rule-strong)] hover:text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]'
                        }`}
                      >
                        {rowSaved ? (
                          <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={1.85} />
                        ) : (
                          <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.85} />
                        )}
                        <span className="hidden sm:inline">{rowSaved ? 'Đã lưu' : 'Lưu SRS'}</span>
                      </button>
                    </div>
                  </div>

                  {/* 3-way parallel columns */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* English */}
                    <div className="space-y-1">
                      <p className="font-editorial text-[17px] font-medium text-[var(--ink-primary)] leading-snug">
                        {row.en}
                      </p>
                      <p className="font-ipa text-xs text-[var(--indigo-seal)] break-words">
                        {row.ipa}
                      </p>
                    </div>

                    {/* Japanese parallel */}
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-jp text-sm font-medium text-[var(--jp-jade)] leading-relaxed">
                          {row.jp}
                        </p>
                        <AudioButton text={row.jp} lang="ja" size="sm" variant="jade" />
                      </div>
                      <p className="font-ipa text-[11px] text-[var(--ink-tertiary)]">
                        {row.jpReading}
                      </p>
                    </div>

                    {/* Vietnamese accurate + literal contrast */}
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[var(--ink-primary)] leading-snug">
                        {row.viAccurate}
                      </p>
                      <p className="text-xs text-[var(--ink-tertiary)] leading-relaxed">
                        {row.viLiteralContrast}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Rules */}
        <div className="p-5 sm:p-7 border-b border-[var(--rule-subtle)] space-y-3">
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">
            Quy tắc vàng cần nắm chắc
          </h3>
          <ul className="space-y-2.5 max-w-[70ch]">
            {lesson.keyRules.map((rule) => (
              <li key={rule} className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)]">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[var(--ok-soft)] border border-[var(--ok-border)] text-[var(--ok-moss)] inline-flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" strokeWidth={2.4} />
                </span>
                <span className="leading-relaxed">{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Interactive 3-Question Mini-Quiz */}
        <div className="p-5 sm:p-7 border-b border-[var(--rule-subtle)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                Kiểm tra nhanh (3 câu trắc nghiệm)
              </h3>
              <p className="text-xs text-[var(--ink-tertiary)] mt-0.5">
                Chọn đáp án để xem giải thích tiếng Việt ngay lập tức.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs tabular-nums">
              {quizStats.answered > 0 && (
                <>
                  <span className="px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] text-[var(--ink-primary)] font-medium">
                    Đúng {quizStats.correct}/{quizStats.total}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="kb-press min-h-[34px] px-2.5 rounded-[var(--radius-control)] border border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>Làm lại</span>
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="space-y-5">
            {lesson.questions.map((q, qIdx) => {
              const picked = selectedAnswers[q.id];
              const isAnswered = picked !== undefined;
              const isRight = picked === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="kb-inset p-4 space-y-3"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      Câu {qIdx + 1}: {q.promptVi}
                    </p>
                    {q.sentenceWithBlank && (
                      <p className="font-editorial text-base text-[var(--indigo-seal)]">
                        {q.sentenceWithBlank}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isThisPicked = picked === optIdx;
                      const isThisCorrect = optIdx === q.correctIndex;

                      let btnStyle =
                        'bg-[var(--paper-surface)] border-[var(--rule-strong)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] hover:border-[var(--indigo-seal)]';
                      if (isAnswered) {
                        if (isThisCorrect) {
                          btnStyle =
                            'bg-[var(--ok-soft)] border-[var(--ok-moss)] text-[var(--ink-primary)] font-medium';
                        } else if (isThisPicked) {
                          btnStyle =
                            'bg-[var(--trap-soft)] border-[var(--trap-vermilion)] text-[var(--ink-primary)]';
                        } else {
                          btnStyle =
                            'bg-[var(--paper-surface)]/70 border-[var(--rule-subtle)] text-[var(--ink-muted)]';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`kb-press min-h-[42px] px-3.5 py-2 rounded-[var(--radius-control)] border text-left text-sm flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && isThisCorrect && (
                            <CheckCircle2
                              className="w-4 h-4 text-[var(--ok-moss)] shrink-0"
                              strokeWidth={2}
                            />
                          )}
                          {isAnswered && isThisPicked && !isThisCorrect && (
                            <XCircle
                              className="w-4 h-4 text-[var(--trap-vermilion)] shrink-0"
                              strokeWidth={2}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`kb-enter rounded-[var(--radius-control)] border p-3 text-xs sm:text-sm leading-relaxed ${
                        isRight
                          ? 'bg-[var(--ok-soft)] border-[var(--ok-border)] text-[var(--ink-primary)]'
                          : 'bg-[var(--trap-soft)] border-[var(--trap-border)] text-[var(--ink-primary)]'
                      }`}
                    >
                      <strong
                        className={
                          isRight ? 'text-[var(--ok-moss)]' : 'text-[var(--trap-vermilion)]'
                        }
                      >
                        {isRight ? 'Chuẩn xác: ' : 'Giải thích: '}
                      </strong>
                      {q.explanationVi}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <footer className="p-4 sm:p-6 bg-[var(--paper-canvas)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleLessonComplete(lesson.id)}
              className={`kb-press h-10 px-4 rounded-[var(--radius-control)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer ${
                isCompleted
                  ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border border-[var(--ok-border)]'
                  : 'bg-[var(--indigo-seal)] text-[var(--paper-surface)] hover:bg-[var(--indigo-seal-hover)]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.9} />
              <span>{isCompleted ? 'Đã hoàn thành bài này' : 'Đánh dấu hoàn thành bài'}</span>
            </button>

            <button
              type="button"
              onClick={() => onTryInTranslator(lesson.sampleSentenceForTranslator)}
              className="kb-press h-10 px-3.5 rounded-[var(--radius-control)] bg-[var(--paper-surface)] border border-[var(--rule-strong)] text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Languages className="w-4 h-4 text-[var(--indigo-seal)]" strokeWidth={1.85} />
              <span>Phân tích trong Công cụ Dịch</span>
            </button>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              disabled={lessonIndex === 0}
              onClick={() => setSelectedLessonId(ENGLISH_GRAMMAR_LESSONS[lessonIndex - 1].id)}
              className="kb-press h-10 px-3 rounded-[var(--radius-control)] bg-[var(--paper-surface)] border border-[var(--rule-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.85} />
              <span>Bài trước</span>
            </button>
            <button
              type="button"
              disabled={lessonIndex === ENGLISH_GRAMMAR_LESSONS.length - 1}
              onClick={() => setSelectedLessonId(ENGLISH_GRAMMAR_LESSONS[lessonIndex + 1].id)}
              className="kb-press h-10 px-3 rounded-[var(--radius-control)] bg-[var(--paper-surface)] border border-[var(--rule-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Bài tiếp theo</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.85} />
            </button>
          </div>
        </footer>
      </article>
    </div>
  );
}

/* ============================================================================
 * TAB 3: MISREADING CLINIC (20 Real English Reading Comprehension Traps)
 * ============================================================================ */

interface MisreadingClinicTabProps {
  completedTrapSet: Set<string>;
  onToggleTrapComplete: (trapId: string) => void;
  savedFronts: Set<string>;
  onSaveFlashcard: (card: NewFlashcardInput) => void;
  onTryInTranslator: (text: string) => void;
}

function MisreadingClinicTab({
  completedTrapSet,
  onToggleTrapComplete,
  savedFronts,
  onSaveFlashcard,
  onTryInTranslator,
}: MisreadingClinicTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | MisreadingTrapCategory>('all');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [query, setQuery] = useState('');

  const filteredTraps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MISREADING_TRAPS.filter((trap) => {
      if (selectedCategory !== 'all' && trap.category !== selectedCategory) return false;
      if (onlyUnmastered && completedTrapSet.has(trap.id)) return false;
      if (!q) return true;
      return (
        trap.sentenceEn.toLowerCase().includes(q) ||
        trap.highlightPhrase.toLowerCase().includes(q) ||
        trap.wrongReadingVi.toLowerCase().includes(q) ||
        trap.rightMeaningVi.toLowerCase().includes(q) ||
        trap.whyExplanationVi.toLowerCase().includes(q) ||
        trap.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [completedTrapSet, onlyUnmastered, query, selectedCategory]);

  const handleSaveTrap = (trap: MisreadingTrap) => {
    onSaveFlashcard({
      type: 'trap',
      front: trap.sentenceEn,
      frontReading: trap.sentenceIpa,
      frontLang: 'en',
      backVi: trap.rightMeaningVi,
      backSub: `Hay hiểu nhầm: ${trap.wrongReadingVi}`,
      nuanceNote: `${trap.whyExplanationVi} Mẹo nhớ: ${trap.memoryTipVi}`,
      exampleEn: trap.sentenceEn,
      exampleJp: `${trap.jpEquivalent} (${trap.jpReading})`,
      source: `Phòng khám Đọc hiểu sai · ${trap.categoryLabel}`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <section className="kb-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`kb-press min-h-[36px] px-3 py-1.5 rounded-[var(--radius-pill)] text-xs font-medium border cursor-pointer tabular-nums ${
                selectedCategory === 'all'
                  ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                  : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
              }`}
            >
              Tất cả ({MISREADING_TRAPS.length})
            </button>
            {MISREADING_TRAP_CATEGORIES.map((cat) => {
              const count = MISREADING_TRAPS.filter((t) => t.category === cat.id).length;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`kb-press min-h-[36px] px-3 py-1.5 rounded-[var(--radius-pill)] text-xs font-medium border cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
                  }`}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.85}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm từ khóa: hardly, used to, bị động..."
              aria-label="Tìm kiếm bẫy đọc hiểu"
              className="kb-inset w-full h-10 pl-9 pr-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--indigo-seal)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--rule-subtle)] text-xs text-[var(--ink-tertiary)] tabular-nums">
          <span>
            Đang hiển thị{' '}
            <strong className="text-[var(--ink-primary)] font-semibold">
              {filteredTraps.length}
            </strong>{' '}
            / {MISREADING_TRAPS.length} bẫy · Đã nắm{' '}
            <strong className="text-[var(--ok-moss)] font-semibold">
              {completedTrapSet.size}/{MISREADING_TRAPS.length}
            </strong>
          </span>

          <button
            type="button"
            onClick={() => setOnlyUnmastered((v) => !v)}
            className={`kb-press min-h-[32px] px-2.5 py-1 rounded-[var(--radius-pill)] border text-xs font-medium cursor-pointer ${
              onlyUnmastered
                ? 'bg-[var(--vi-soft)] text-[var(--vi-anchor)] border-[var(--vi-border)]'
                : 'bg-transparent text-[var(--ink-secondary)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
            }`}
          >
            {onlyUnmastered ? 'Đang lọc: Chỉ hiện bẫy chưa nắm' : 'Chỉ xem bẫy chưa nắm'}
          </button>
        </div>
      </section>

      {/* Trap Cards Grid */}
      {filteredTraps.length === 0 ? (
        <div className="kb-card p-8 text-center space-y-3">
          <p className="text-base font-semibold text-[var(--ink-primary)]">
            Không tìm thấy bẫy đọc hiểu nào khớp bộ lọc hiện tại
          </p>
          <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
            {onlyUnmastered && completedTrapSet.size === MISREADING_TRAPS.length
              ? 'Tuyệt vời! Bạn đã đánh dấu nắm vững toàn bộ 20 bẫy đọc hiểu trong phòng khám này.'
              : 'Hãy thử xóa từ khóa tìm kiếm hoặc chuyển lại về danh mục “Tất cả” để xem đủ 20 bẫy.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setOnlyUnmastered(false);
              setQuery('');
            }}
            className="kb-press h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium hover:bg-[var(--indigo-seal-hover)] cursor-pointer"
          >
            Hiển thị lại tất cả 20 bẫy
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredTraps.map((trap) => {
            const isMastered = completedTrapSet.has(trap.id);
            const isSaved = savedFronts.has(trap.sentenceEn);

            return (
              <article
                key={trap.id}
                className="kb-card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  {/* Top Row: Category + Mastered Status + Audio */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] text-[var(--ink-secondary)]">
                        {trap.categoryLabel}
                      </span>
                      {isMastered && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--ok-soft)] text-[var(--ok-moss)] border border-[var(--ok-border)]">
                          <Check className="w-3 h-3" strokeWidth={2.4} />
                          <span>Đã nắm</span>
                        </span>
                      )}
                    </div>
                    <AudioButton text={trap.sentenceEn} lang="en" showSlow size="sm" variant="indigo" />
                  </div>

                  {/* English Sentence + IPA */}
                  <div className="space-y-1.5">
                    <p className="font-editorial text-[19px] leading-snug text-[var(--ink-primary)]">
                      {renderHighlightedSentence(trap.sentenceEn, trap.highlightPhrase)}
                    </p>
                    <p className="font-ipa text-xs text-[var(--ink-tertiary)] break-words">
                      {trap.sentenceIpa}
                    </p>
                  </div>

                  {/* Side-by-side Wrong vs Right Contrast (full semantic border) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-[var(--radius-control)] bg-[var(--trap-soft)] border border-[var(--trap-border)] p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--trap-vermilion)]">
                        <XCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                        <span>Hay hiểu nhầm</span>
                      </div>
                      <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
                        {trap.wrongReadingVi}
                      </p>
                    </div>

                    <div className="rounded-[var(--radius-control)] bg-[var(--ok-soft)] border border-[var(--ok-border)] p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ok-moss)]">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                        <span>Nghĩa đúng sát ngữ cảnh</span>
                      </div>
                      <p className="text-sm font-medium text-[var(--ink-primary)] leading-relaxed">
                        {trap.rightMeaningVi}
                      </p>
                    </div>
                  </div>

                  {/* Explanation + Memory Tip */}
                  <div className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                    <p>{trap.whyExplanationVi}</p>
                    <p className="text-xs text-[var(--vi-anchor)] bg-[var(--vi-soft)] border border-[var(--vi-border)] rounded-[var(--radius-control)] px-3 py-2">
                      <strong className="font-semibold">Mẹo nhớ nhanh:</strong> {trap.memoryTipVi}
                    </p>
                  </div>

                  {/* Japanese Parallel Equivalent */}
                  <div className="kb-inset px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <span className="text-[11px] font-medium text-[var(--ink-tertiary)]">
                        Câu tương đương tiếng Nhật
                      </span>
                      <p className="font-jp text-sm font-medium text-[var(--jp-jade)] leading-snug">
                        {trap.jpEquivalent}
                      </p>
                      <p className="font-ipa text-[11px] text-[var(--ink-tertiary)] truncate">
                        {trap.jpReading}
                      </p>
                    </div>
                    <AudioButton text={trap.jpEquivalent} lang="ja" size="sm" variant="jade" />
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-3 border-t border-[var(--rule-subtle)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleTrapComplete(trap.id)}
                      className={`kb-press h-9 px-3 rounded-[var(--radius-control)] border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                        isMastered
                          ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                          : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {isMastered ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                          <span>Đã nắm bẫy này</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-3.5 h-3.5" strokeWidth={1.85} />
                          <span>Đánh dấu đã nắm</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isSaved}
                      onClick={() => handleSaveTrap(trap)}
                      className={`kb-press h-9 px-3 rounded-[var(--radius-control)] border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-default ${
                        isSaved
                          ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                          : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={1.85} />
                          <span>Đã lưu SRS</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-3.5 h-3.5" strokeWidth={1.85} />
                          <span>Lưu thẻ SRS</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTryInTranslator(trap.sentenceEn)}
                    className="kb-press h-9 px-2.5 rounded-[var(--radius-control)] text-xs font-medium text-[var(--indigo-seal)] hover:bg-[var(--indigo-soft)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Phân tích kỹ hơn</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.85} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

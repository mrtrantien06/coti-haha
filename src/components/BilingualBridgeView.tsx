import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookmarkPlus,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Headphones,
  HelpCircle,
  Keyboard,
  Languages,
  Mic,
  MicOff,
  PenTool,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  BILINGUAL_CATEGORIES,
  BILINGUAL_SENTENCES,
  GRADED_STORIES,
  LISTENING_SPEAKING_DRILLS,
  SENTENCE_BUILD_DRILLS,
  type GradedStory,
  type ListeningSpeakingDrill,
  type SentenceBuildDrill,
  type StoryGlossaryItem,
} from '../data/bilingualData';
import {
  isRecognitionSupported,
  scoreTranscript,
  startListening,
  stopSpeaking,
} from '../lib/speech';
import type { NewFlashcardInput, RubySegment } from '../types/learning';
import { AudioButton } from './AudioButton';
import { SyntaxBridge } from './SyntaxBridge';

export interface BilingualBridgeViewProps {
  onSaveFlashcard: (card: NewFlashcardInput) => void;
  savedFronts: Set<string>;
  onTryInTranslator: (text: string) => void;
}

type StudioTab = 'bridge' | 'listen-speak' | 'reader' | 'builder';

const STUDIO_TABS: Array<{ id: StudioTab; label: string; icon: typeof ArrowLeftRight }> = [
  { id: 'bridge', label: 'Cầu câu Song ngữ', icon: ArrowLeftRight },
  { id: 'listen-speak', label: 'Luyện Nghe & Nói', icon: Headphones },
  { id: 'reader', label: 'Đọc hiểu song ngữ', icon: BookOpen },
  { id: 'builder', label: 'Luyện Viết & Ghép câu', icon: PenTool },
];

/** Deterministic option order per drill ID so choices never shuffle mid-click */
function buildListeningChoices(drill: ListeningSpeakingDrill): string[] {
  const all = [drill.viNatural, ...drill.distractorsVi];
  const seed = [...drill.id].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const offset = seed % all.length;
  return [...all.slice(offset), ...all.slice(0, offset)];
}

/** Splits an English line into plain text + clickable glossary phrases */
function tokenizeEnglishWithGlossary(
  text: string,
  glossary: StoryGlossaryItem[]
): Array<{ text: string; item?: StoryGlossaryItem }> {
  const enItems = glossary
    .filter((g) => g.lang === 'en')
    .sort((a, b) => b.surface.length - a.surface.length);

  if (enItems.length === 0) return [{ text }];

  const escaped = enItems.map((g) => g.surface.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts
    .filter((p) => p.length > 0)
    .map((part) => {
      const lower = part.toLowerCase();
      const found = enItems.find((g) => g.surface.toLowerCase() === lower);
      return found ? { text: part, item: found } : { text: part };
    });
}

/** Renders a Japanese line with <ruby> Furigana AND interactive clickable glossary phrases */
function renderJapaneseLineWithGlossary(
  lineJp: string,
  furigana: RubySegment[],
  showFurigana: boolean,
  glossary: StoryGlossaryItem[],
  activeGlossary: StoryGlossaryItem | null,
  onSelectGlossary: (item: StoryGlossaryItem) => void
) {
  const jpItems = glossary
    .filter((g) => g.lang === 'ja')
    .sort((a, b) => b.surface.length - a.surface.length);

  if (!showFurigana) {
    if (jpItems.length === 0) return <span>{lineJp}</span>;
    const escaped = jpItems.map((g) => g.surface.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escaped.join('|')})`, 'g');
    const parts = lineJp.split(regex).filter(Boolean);
    return parts.map((part, idx) => {
      const found = jpItems.find((g) => g.surface === part);
      if (!found) return <span key={idx}>{part}</span>;
      const isSelected = activeGlossary?.surface === found.surface;
      return (
        <button
          key={idx}
          type="button"
          onClick={() => onSelectGlossary(found)}
          className={`inline rounded px-1 py-0.5 cursor-pointer underline decoration-dotted underline-offset-4 transition-[background-color,color] duration-150 ${
            isSelected
              ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] font-semibold'
              : 'hover:bg-[var(--jp-soft)] text-[var(--ink-primary)] decoration-[var(--jp-jade)]'
          }`}
        >
          {part}
        </button>
      );
    });
  }

  // With Furigana enabled: match glossary items that appear in the line and highlight segments overlapping them
  const charToGlossary = new Map<number, StoryGlossaryItem>();
  for (const item of jpItems) {
    let idx = lineJp.indexOf(item.surface);
    while (idx !== -1) {
      for (let i = idx; i < idx + item.surface.length; i += 1) {
        if (!charToGlossary.has(i)) charToGlossary.set(i, item);
      }
      idx = lineJp.indexOf(item.surface, idx + item.surface.length);
    }
  }

  // Group RubySegments by contiguous glossary item
  const groups: Array<{ item?: StoryGlossaryItem; segments: RubySegment[] }> = [];
  let cursor = 0;

  for (const seg of furigana) {
    const startItem = charToGlossary.get(cursor);
    const endItem = charToGlossary.get(cursor + seg.surface.length - 1);
    const segItem = startItem && endItem && startItem === endItem ? startItem : undefined;

    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.item === segItem) {
      lastGroup.segments.push(seg);
    } else {
      groups.push({ item: segItem, segments: [seg] });
    }
    cursor += seg.surface.length;
  }

  return groups.map((group, gIdx) => {
    const content = group.segments.map((seg, sIdx) =>
      seg.ruby ? (
        <ruby key={sIdx}>
          {seg.surface}
          <rt>{seg.ruby}</rt>
        </ruby>
      ) : (
        <span key={sIdx}>{seg.surface}</span>
      )
    );

    if (!group.item) {
      return <span key={gIdx}>{content}</span>;
    }

    const item = group.item;
    const isSelected = activeGlossary?.surface === item.surface;
    return (
      <button
        key={gIdx}
        type="button"
        onClick={() => onSelectGlossary(item)}
        className={`inline rounded px-0.5 cursor-pointer underline decoration-dotted underline-offset-4 transition-[background-color,color] duration-150 ${
          isSelected
            ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] font-semibold'
            : 'hover:bg-[var(--jp-soft)] text-[var(--ink-primary)] decoration-[var(--jp-jade)]'
        }`}
      >
        {content}
      </button>
    );
  });
}

export function BilingualBridgeView({
  onSaveFlashcard,
  savedFronts,
  onTryInTranslator,
}: BilingualBridgeViewProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('bridge');

  // === Tab 1: Syntax Bridge state ===
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showFurigana, setShowFurigana] = useState(true);
  const [showRomaji, setShowRomaji] = useState(true);
  const [showIpa, setShowIpa] = useState(true);

  const filteredSentences = useMemo(() => {
    if (selectedCategory === 'all') return BILINGUAL_SENTENCES;
    return BILINGUAL_SENTENCES.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  // === Tab 2: Listening & Speaking state ===
  const [lsMode, setLsMode] = useState<'listen' | 'speak'>('listen');
  const [listenStyle, setListenStyle] = useState<'quiz' | 'dictation'>('quiz');
  const [lsLangFilter, setLsLangFilter] = useState<'all' | 'en' | 'ja'>('all');
  const [lsIndex, setLsIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [dictationInput, setDictationInput] = useState('');
  const [dictationScore, setDictationScore] = useState<number | null>(null);
  const [lsCorrectCount, setLsCorrectCount] = useState(0);
  const [lsAttemptedCount, setLsAttemptedCount] = useState(0);

  // Speaking shadowing state
  const [isRecording, setIsRecording] = useState(false);
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [spokenScore, setSpokenScore] = useState<number | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const stopListeningRef = useRef<(() => void) | null>(null);
  const micSupported = useMemo(() => isRecognitionSupported(), []);

  const lsDrills = useMemo(() => {
    if (lsLangFilter === 'all') return LISTENING_SPEAKING_DRILLS;
    return LISTENING_SPEAKING_DRILLS.filter((d) => d.lang === lsLangFilter);
  }, [lsLangFilter]);

  const currentLsDrill: ListeningSpeakingDrill = lsDrills[lsIndex] ?? lsDrills[0];
  const currentChoices = useMemo(
    () => buildListeningChoices(currentLsDrill),
    [currentLsDrill]
  );

  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
      stopSpeaking();
    };
  }, []);

  const resetDrillInteraction = () => {
    stopListeningRef.current?.();
    stopListeningRef.current = null;
    setIsRecording(false);
    setSelectedOption(null);
    setDictationInput('');
    setDictationScore(null);
    setSpokenText(null);
    setSpokenScore(null);
    setMicError(null);
  };

  const handleSwitchLsDrill = (nextIndex: number) => {
    resetDrillInteraction();
    setLsIndex((nextIndex + lsDrills.length) % lsDrills.length);
  };

  const handleChangeLsLang = (lang: 'all' | 'en' | 'ja') => {
    resetDrillInteraction();
    setLsLangFilter(lang);
    setLsIndex(0);
  };

  const handleSelectListeningOption = (choice: string) => {
    if (selectedOption !== null) return;
    setSelectedOption(choice);
    setLsAttemptedCount((c) => c + 1);
    if (choice === currentLsDrill.viNatural) {
      setLsCorrectCount((c) => c + 1);
    }
  };

  const handleCheckDictation = () => {
    if (!dictationInput.trim()) return;
    const score = scoreTranscript(currentLsDrill.text, dictationInput, currentLsDrill.lang);
    setDictationScore(score);
    setLsAttemptedCount((c) => c + 1);
    if (score >= 80) setLsCorrectCount((c) => c + 1);
  };

  const handleToggleMic = () => {
    if (isRecording) {
      stopListeningRef.current?.();
      stopListeningRef.current = null;
      setIsRecording(false);
      return;
    }

    stopSpeaking();
    setMicError(null);
    setSpokenText(null);
    setSpokenScore(null);
    setIsRecording(true);

    stopListeningRef.current = startListening(currentLsDrill.lang, {
      onResult: (transcript) => {
        setSpokenText(transcript);
        const match = scoreTranscript(currentLsDrill.text, transcript, currentLsDrill.lang);
        setSpokenScore(match);
      },
      onError: (msg) => {
        setMicError(msg);
      },
      onEnd: () => {
        setIsRecording(false);
        stopListeningRef.current = null;
      },
    });
  };

  // === Tab 3: Graded Reader state ===
  const [selectedStoryId, setSelectedStoryId] = useState<string>(GRADED_STORIES[0].id);
  const [readerShowEn, setReaderShowEn] = useState(true);
  const [readerShowJp, setReaderShowJp] = useState(true);
  const [readerShowFurigana, setReaderShowFurigana] = useState(true);
  const [readerShowRomaji, setReaderShowRomaji] = useState(false);
  const [readerShowVi, setReaderShowVi] = useState(false);
  const [activeGlossary, setActiveGlossary] = useState<StoryGlossaryItem | null>(null);
  const [storyAnswers, setStoryAnswers] = useState<Record<string, number>>({});

  const currentStory: GradedStory =
    GRADED_STORIES.find((s) => s.id === selectedStoryId) ?? GRADED_STORIES[0];

  const handleSelectStory = (id: string) => {
    setSelectedStoryId(id);
    setActiveGlossary(null);
  };

  const storyScore = useMemo(() => {
    let correct = 0;
    let answered = 0;
    for (const q of currentStory.questions) {
      if (storyAnswers[q.id] !== undefined) {
        answered += 1;
        if (storyAnswers[q.id] === q.correctIndex) correct += 1;
      }
    }
    return { correct, answered, total: currentStory.questions.length };
  }, [currentStory, storyAnswers]);

  // === Tab 4: Sentence Builder state ===
  const [builderLang, setBuilderLang] = useState<'all' | 'en' | 'ja'>('all');
  const [builderMode, setBuilderMode] = useState<'chunks' | 'typing'>('chunks');
  const [builderIndex, setBuilderIndex] = useState(0);
  const [placedIndices, setPlacedIndices] = useState<number[]>([]);
  const [builderShowHint, setBuilderShowHint] = useState(false);
  const [builderChecked, setBuilderChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [builderFeedback, setBuilderFeedback] = useState<string | null>(null);
  const [builderTyped, setBuilderTyped] = useState('');
  const [builderTypedScore, setBuilderTypedScore] = useState<number | null>(null);
  const [builderCompletedIds, setBuilderCompletedIds] = useState<Set<string>>(new Set());

  const builderDrills = useMemo(() => {
    if (builderLang === 'all') return SENTENCE_BUILD_DRILLS;
    return SENTENCE_BUILD_DRILLS.filter((d) => d.lang === builderLang);
  }, [builderLang]);

  const currentBuildDrill: SentenceBuildDrill = builderDrills[builderIndex] ?? builderDrills[0];

  const resetBuilderExercise = () => {
    setPlacedIndices([]);
    setBuilderShowHint(false);
    setBuilderChecked('idle');
    setBuilderFeedback(null);
    setBuilderTyped('');
    setBuilderTypedScore(null);
  };

  const handleSwitchBuildDrill = (nextIdx: number) => {
    resetBuilderExercise();
    setBuilderIndex((nextIdx + builderDrills.length) % builderDrills.length);
  };

  const handleChangeBuilderLang = (lang: 'all' | 'en' | 'ja') => {
    resetBuilderExercise();
    setBuilderLang(lang);
    setBuilderIndex(0);
  };

  const handlePickChunk = (bankIndex: number) => {
    if (placedIndices.includes(bankIndex)) return;
    setPlacedIndices((prev) => [...prev, bankIndex]);
    if (builderChecked !== 'idle') {
      setBuilderChecked('idle');
      setBuilderFeedback(null);
    }
  };

  const handleRemovePlaced = (pos: number) => {
    setPlacedIndices((prev) => prev.filter((_, i) => i !== pos));
    if (builderChecked !== 'idle') {
      setBuilderChecked('idle');
      setBuilderFeedback(null);
    }
  };

  const handleCheckChunks = () => {
    const userChunks = placedIndices.map((idx) => currentBuildDrill.scrambledChunks[idx]);
    const expected = currentBuildDrill.correctChunks;

    if (
      userChunks.length === expected.length &&
      userChunks.every((chunk, idx) => chunk === expected[idx])
    ) {
      setBuilderChecked('correct');
      setBuilderFeedback('Chính xác hoàn toàn! Bạn đã sắp đúng trật tự cấu trúc.');
      setBuilderCompletedIds((prev) => new Set(prev).add(currentBuildDrill.id));
      return;
    }

    let firstMismatch = 0;
    while (
      firstMismatch < userChunks.length &&
      firstMismatch < expected.length &&
      userChunks[firstMismatch] === expected[firstMismatch]
    ) {
      firstMismatch += 1;
    }

    setBuilderChecked('wrong');
    if (userChunks.length < expected.length) {
      setBuilderFeedback(
        `Bạn mới chọn ${userChunks.length}/${expected.length} cụm. Hãy chọn đủ các cụm theo khung "${currentBuildDrill.structurePattern}".`
      );
    } else {
      setBuilderFeedback(
        `Lệch từ vị trí số ${firstMismatch + 1}: nên là "${expected[firstMismatch]}" thay vì "${userChunks[firstMismatch]}".`
      );
    }
  };

  const handleRevealBuilderAnswer = () => {
    const orderedIndices: number[] = [];
    const used = new Set<number>();
    for (const chunk of currentBuildDrill.correctChunks) {
      const idx = currentBuildDrill.scrambledChunks.findIndex(
        (c, i) => c === chunk && !used.has(i)
      );
      if (idx !== -1) {
        used.add(idx);
        orderedIndices.push(idx);
      }
    }
    setPlacedIndices(orderedIndices);
    setBuilderChecked('correct');
    setBuilderFeedback('Đã xếp theo đáp án chuẩn — hãy nghe phát âm và đọc lại mẫu câu này.');
  };

  const handleCheckTypedSentence = () => {
    if (!builderTyped.trim()) return;
    const score = scoreTranscript(
      currentBuildDrill.targetSentence,
      builderTyped,
      currentBuildDrill.lang
    );
    setBuilderTypedScore(score);
    if (score >= 90) {
      setBuilderCompletedIds((prev) => new Set(prev).add(currentBuildDrill.id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-[28px] font-bold text-[var(--ink-primary)] tracking-tight">
          Xưởng Song ngữ & 4 Kỹ năng
        </h1>
        <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] max-w-2xl">
          Đối chiếu trực tiếp trật tự câu Anh (S–V–O) và Nhật (S–O–V), rồi luyện trọn vẹn Nghe · Nói · Đọc hiểu · Viết ghép câu trên chính các mẫu câu sống còn.
        </p>
      </header>

      {/* 4 Focused Studio Tabs */}
      <nav
        aria-label="Các phân xưởng luyện tập song ngữ"
        className="flex flex-wrap gap-2 pb-1 border-b border-[var(--rule-subtle)]"
      >
        {STUDIO_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                stopListeningRef.current?.();
                stopSpeaking();
                setIsRecording(false);
                setActiveTab(tab.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`kb-press inline-flex items-center gap-2 min-h-10 px-3.5 py-2 rounded-[var(--radius-control)] text-sm font-medium border cursor-pointer transition-[transform,background-color,border-color,color] duration-150 ${
                isActive
                  ? 'bg-[var(--indigo-seal)] text-[var(--paper-surface)] border-transparent'
                  : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.85} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ================================================================ */}
      {/* TAB 1: CẦU CÂU SONG NGỮ (SYNTAX BRIDGE)                          */}
      {/* ================================================================ */}
      {activeTab === 'bridge' && (
        <section className="kb-enter space-y-5">
          {/* Controls bar: category filter + display toggles */}
          <div className="kb-card p-4 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc theo chủ đề">
              {BILINGUAL_CATEGORIES.map((cat) => {
                const count =
                  cat.id === 'all'
                    ? BILINGUAL_SENTENCES.length
                    : BILINGUAL_SENTENCES.filter((s) => s.category === cat.id).length;
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    aria-pressed={active}
                    className={`kb-press inline-flex items-center gap-1.5 min-h-9 px-3 rounded-[var(--radius-pill)] text-xs sm:text-[13px] font-medium border cursor-pointer ${
                      active
                        ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                        : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="tabular-nums text-[11px] opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--rule-subtle)]">
              <span className="text-xs text-[var(--ink-tertiary)]">
                Hiển thị hỗ trợ đọc âm cho người mới:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFurigana((v) => !v)}
                  aria-pressed={showFurigana}
                  className={`kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer ${
                    showFurigana
                      ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-tertiary)] border-[var(--rule-strong)]'
                  }`}
                >
                  {showFurigana ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>Furigana (ふりがな)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowRomaji((v) => !v)}
                  aria-pressed={showRomaji}
                  className={`kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer ${
                    showRomaji
                      ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-tertiary)] border-[var(--rule-strong)]'
                  }`}
                >
                  {showRomaji ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>Romaji</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowIpa((v) => !v)}
                  aria-pressed={showIpa}
                  className={`kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer ${
                    showIpa
                      ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-tertiary)] border-[var(--rule-strong)]'
                  }`}
                >
                  {showIpa ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>Phiên âm IPA</span>
                </button>
              </div>
            </div>
          </div>

          {/* SyntaxBridge cards */}
          <div className="space-y-4">
            {filteredSentences.map((sentence) => (
              <SyntaxBridge
                key={sentence.id}
                sentence={sentence}
                showFurigana={showFurigana}
                showRomaji={showRomaji}
                showIpa={showIpa}
                onSaveFlashcard={onSaveFlashcard}
                isSaved={savedFronts.has(sentence.en)}
                onTryInTranslator={onTryInTranslator}
              />
            ))}
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 2: LUYỆN NGHE & NÓI (LISTENING / DICTATION / SHADOWING)      */}
      {/* ================================================================ */}
      {activeTab === 'listen-speak' && (
        <section className="kb-enter space-y-4">
          {/* Top toolbar */}
          <div className="kb-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetDrillInteraction();
                  setLsMode('listen');
                }}
                aria-pressed={lsMode === 'listen'}
                className={`kb-press inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[var(--radius-control)] text-xs sm:text-sm font-medium border cursor-pointer ${
                  lsMode === 'listen'
                    ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                    : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
                }`}
              >
                <Headphones className="w-4 h-4" strokeWidth={1.85} />
                <span>Nghe chọn nghĩa / Chép chính tả</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDrillInteraction();
                  setLsMode('speak');
                }}
                aria-pressed={lsMode === 'speak'}
                className={`kb-press inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[var(--radius-control)] text-xs sm:text-sm font-medium border cursor-pointer ${
                  lsMode === 'speak'
                    ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                    : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
                }`}
              >
                <Mic className="w-4 h-4" strokeWidth={1.85} />
                <span>Luyện nói Shadowing</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'en', 'ja'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => handleChangeLsLang(lang)}
                  aria-pressed={lsLangFilter === lang}
                  className={`kb-press h-9 px-3 rounded-[var(--radius-pill)] text-xs font-medium border cursor-pointer ${
                    lsLangFilter === lang
                      ? 'bg-[var(--ink-primary)] text-[var(--paper-surface)] border-transparent'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)]'
                  }`}
                >
                  {lang === 'all' ? 'Anh & Nhật (12)' : lang === 'en' ? 'Tiếng Anh (6)' : 'Tiếng Nhật (6)'}
                </button>
              ))}
            </div>
          </div>

          {/* Main Practice Card */}
          <div className="kb-card p-5 space-y-5">
            {/* Drill header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule-subtle)]">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-[var(--radius-pill)] border ${
                    currentLsDrill.lang === 'en'
                      ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                      : 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                  }`}
                >
                  {currentLsDrill.lang === 'en' ? 'Tiếng Anh' : 'Tiếng Nhật'}
                </span>
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  {currentLsDrill.categoryLabel}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-[var(--ink-tertiary)] tabular-nums">
                {lsMode === 'listen' && lsAttemptedCount > 0 && (
                  <span>
                    Đúng: <strong className="text-[var(--ok-moss)]">{lsCorrectCount}</strong>/{lsAttemptedCount}
                  </span>
                )}
                <span>
                  Câu <strong className="text-[var(--ink-primary)]">{lsIndex + 1}</strong> / {lsDrills.length}
                </span>
              </div>
            </div>

            {/* MODE A: LISTENING QUIZ OR DICTATION */}
            {lsMode === 'listen' ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                      Bấm nghe phát âm (có nút chậm 0.65x nếu chưa kịp bắt âm)
                    </h2>
                    <p className="text-xs text-[var(--ink-tertiary)]">
                      Cố gắng nghe trước khi xem chữ để rèn phản xạ tai tự nhiên.
                    </p>
                  </div>

                  <div className="inline-flex rounded-[var(--radius-control)] border border-[var(--rule-strong)] p-0.5 bg-[var(--paper-inset)]">
                    <button
                      type="button"
                      onClick={() => {
                        resetDrillInteraction();
                        setListenStyle('quiz');
                      }}
                      className={`h-8 px-3 rounded-[6px] text-xs font-medium cursor-pointer ${
                        listenStyle === 'quiz'
                          ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                          : 'text-[var(--ink-tertiary)]'
                      }`}
                    >
                      Chọn nghĩa
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetDrillInteraction();
                        setListenStyle('dictation');
                      }}
                      className={`h-8 px-3 rounded-[6px] text-xs font-medium cursor-pointer ${
                        listenStyle === 'dictation'
                          ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                          : 'text-[var(--ink-tertiary)]'
                      }`}
                    >
                      Chép chính tả
                    </button>
                  </div>
                </div>

                {/* Big Audio Player Strip */}
                <div className="kb-inset p-4 flex flex-wrap items-center justify-between gap-3">
                  <AudioButton
                    text={currentLsDrill.text}
                    lang={currentLsDrill.lang}
                    label="Nghe câu mẫu"
                    showSlow
                    size="md"
                    variant={currentLsDrill.lang === 'en' ? 'indigo' : 'jade'}
                  />
                  <span className="text-xs text-[var(--ink-tertiary)]">
                    Mẹo: Nghe 1 lần tốc độ chuẩn, sau đó bấm 0.65x để tách từng âm nối.
                  </span>
                </div>

                {listenStyle === 'quiz' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentChoices.map((choice, idx) => {
                      const isPicked = selectedOption === choice;
                      const isCorrect = choice === currentLsDrill.viNatural;
                      const revealed = selectedOption !== null;

                      let tone =
                        'bg-[var(--paper-surface)] border-[var(--rule-strong)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]';
                      if (revealed && isCorrect) {
                        tone = 'bg-[var(--ok-soft)] border-[var(--ok-border)] text-[var(--ink-primary)]';
                      } else if (revealed && isPicked && !isCorrect) {
                        tone = 'bg-[var(--trap-soft)] border-[var(--trap-border)] text-[var(--ink-primary)]';
                      } else if (revealed) {
                        tone = 'bg-[var(--paper-surface)] border-[var(--rule-subtle)] text-[var(--ink-muted)]';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectListeningOption(choice)}
                          disabled={revealed}
                          className={`kb-press min-h-12 p-3.5 rounded-[var(--radius-control)] border text-left text-sm leading-snug flex items-start justify-between gap-2.5 cursor-pointer disabled:cursor-default ${tone}`}
                        >
                          <span>{choice}</span>
                          {revealed && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-[var(--ok-moss)] shrink-0 mt-0.5" />
                          )}
                          {revealed && isPicked && !isCorrect && (
                            <XCircle className="w-4 h-4 text-[var(--trap-vermilion)] shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                      Gõ lại câu bạn vừa nghe được ({currentLsDrill.lang === 'en' ? 'tiếng Anh' : 'tiếng Nhật'}):
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={dictationInput}
                        onChange={(e) => setDictationInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCheckDictation();
                        }}
                        placeholder={
                          currentLsDrill.lang === 'en'
                            ? 'Ví dụ: Could you speak a little slower, please?'
                            : 'Gõ câu tiếng Nhật bạn nghe được...'
                        }
                        className="kb-inset flex-1 h-10 px-3.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                      />
                      <button
                        type="button"
                        onClick={handleCheckDictation}
                        disabled={!dictationInput.trim()}
                        className="kb-press h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium hover:bg-[var(--indigo-seal-hover)] disabled:opacity-45 cursor-pointer"
                      >
                        Kiểm tra
                      </button>
                    </div>

                    {dictationScore !== null && (
                      <div
                        className={`rounded-[var(--radius-control)] border p-3.5 text-sm space-y-1 ${
                          dictationScore >= 80
                            ? 'bg-[var(--ok-soft)] border-[var(--ok-border)]'
                            : 'bg-[var(--vi-soft)] border-[var(--vi-border)]'
                        }`}
                      >
                        <div className="font-semibold text-[var(--ink-primary)] tabular-nums">
                          Độ khớp chính tả: {dictationScore}%
                        </div>
                        <p className="text-xs text-[var(--ink-secondary)]">
                          {dictationScore >= 85
                            ? 'Tai nghe và chính tả rất chuẩn! Hãy xem lại câu gốc bên dưới.'
                            : 'Hãy đối chiếu từng từ với câu gốc bên dưới và bấm nghe lại ở tốc độ 0.65x.'}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Revealed Transcript & Pronunciation Coaching */}
                {(selectedOption !== null || dictationScore !== null) && (
                  <div className="kb-enter rounded-[var(--radius-control)] border border-[var(--vi-border)] bg-[var(--vi-soft)] p-4 space-y-2.5">
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-[var(--vi-anchor)]">Câu gốc & Phiên âm</div>
                      <p
                        className={`text-lg font-semibold text-[var(--ink-primary)] ${
                          currentLsDrill.lang === 'en' ? 'font-editorial' : 'font-jp'
                        }`}
                      >
                        {currentLsDrill.text}
                      </p>
                      <p className="font-ipa text-xs text-[var(--ink-tertiary)] break-words">
                        {currentLsDrill.reading}
                      </p>
                      <p className="text-sm font-medium text-[var(--ink-primary)] pt-1">
                        {currentLsDrill.viNatural}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[var(--vi-border)] text-xs sm:text-[13px] text-[var(--ink-secondary)] space-y-1.5">
                      <p>
                        <strong className="text-[var(--ink-primary)]">Mẹo nghe & phát âm: </strong>
                        {currentLsDrill.pronunciationTipVi}
                      </p>
                      {currentLsDrill.trapHintVi && (
                        <p className="text-[var(--trap-vermilion)] font-medium">
                          Lưu ý bẫy hiểu sai: {currentLsDrill.trapHintVi}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* MODE B: SPEAKING SHADOWING */
              <div className="space-y-5">
                <div className="space-y-2">
                  <p
                    className={`text-xl sm:text-2xl font-semibold text-[var(--ink-primary)] leading-snug ${
                      currentLsDrill.lang === 'en' ? 'font-editorial' : 'font-jp'
                    }`}
                  >
                    {currentLsDrill.text}
                  </p>
                  <p className="font-ipa text-xs sm:text-[13px] text-[var(--ink-tertiary)] break-words">
                    {currentLsDrill.reading}
                  </p>
                  <p className="text-sm text-[var(--vi-anchor)] font-medium">
                    {currentLsDrill.viNatural}
                  </p>
                </div>

                {/* Pronunciation Coaching Tip */}
                <div className="kb-inset p-3.5 text-xs sm:text-[13px] text-[var(--ink-secondary)] space-y-1">
                  <div className="font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--indigo-seal)]" />
                    <span>Trọng tâm phát âm (Shadowing)</span>
                  </div>
                  <p className="leading-relaxed">{currentLsDrill.pronunciationTipVi}</p>
                </div>

                {/* Listen + Speak Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <AudioButton
                    text={currentLsDrill.text}
                    lang={currentLsDrill.lang}
                    label="Nghe mẫu trước"
                    showSlow
                    size="md"
                    variant={currentLsDrill.lang === 'en' ? 'indigo' : 'jade'}
                  />

                  <button
                    type="button"
                    onClick={handleToggleMic}
                    disabled={!micSupported}
                    className={`kb-press inline-flex items-center gap-2 h-10 px-4 rounded-[var(--radius-control)] text-sm font-medium border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      isRecording
                        ? 'bg-[var(--trap-vermilion)] text-[var(--paper-surface)] border-transparent'
                        : 'bg-[var(--indigo-seal)] text-[var(--paper-surface)] border-transparent hover:bg-[var(--indigo-seal-hover)]'
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <MicOff className="w-4 h-4" strokeWidth={1.85} />
                        <span>Đang nghe giọng bạn... (Bấm để dừng)</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" strokeWidth={1.85} />
                        <span>Bấm để đọc theo mẫu</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Fallback Notice when SpeechRecognition is unavailable */}
                {!micSupported && (
                  <div className="rounded-[var(--radius-control)] border border-[var(--vi-border)] bg-[var(--vi-soft)] p-3.5 flex items-start gap-2.5 text-xs sm:text-[13px] text-[var(--ink-secondary)]">
                    <AlertTriangle className="w-4 h-4 text-[var(--vi-anchor)] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold text-[var(--ink-primary)]">
                        Trình duyệt này chưa hỗ trợ chấm điểm micro tự động
                      </p>
                      <p>
                        Bạn vẫn có thể tự luyện Shadowing cực hiệu quả: bấm nghe chậm <strong>0.65x</strong> rồi đọc đuổi theo 2 lần, sau đó nghe tốc độ chuẩn và đọc khớp nhịp. Để bật chấm điểm micro, hãy mở KotoBridge bằng Chrome hoặc Edge.
                      </p>
                    </div>
                  </div>
                )}

                {micError && (
                  <div className="rounded-[var(--radius-control)] border border-[var(--trap-border)] bg-[var(--trap-soft)] p-3.5 flex items-start gap-2.5 text-xs sm:text-[13px] text-[var(--ink-primary)]">
                    <AlertTriangle className="w-4 h-4 text-[var(--trap-vermilion)] shrink-0 mt-0.5" />
                    <span>{micError}</span>
                  </div>
                )}

                {/* Visual Speaking Score Result */}
                {spokenText !== null && spokenScore !== null && (
                  <div
                    className={`kb-enter rounded-[var(--radius-control)] border p-4 space-y-3 ${
                      spokenScore >= 80
                        ? 'bg-[var(--ok-soft)] border-[var(--ok-border)]'
                        : spokenScore >= 55
                          ? 'bg-[var(--vi-soft)] border-[var(--vi-border)]'
                          : 'bg-[var(--trap-soft)] border-[var(--trap-border)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {spokenScore >= 80
                          ? 'Phát âm rất rõ và sát mẫu!'
                          : spokenScore >= 55
                            ? 'Khá tốt — hãy thử nghe chậm 0.65x rồi đọc lại thêm 1 lần.'
                            : 'Âm vẫn còn lệch một chút — hãy đọc chậm từng cụm theo mẹo bên trên.'}
                      </span>
                      <span className="tabular-nums text-base font-bold text-[var(--ink-primary)]">
                        {spokenScore}% khớp
                      </span>
                    </div>

                    <div className="h-2 rounded-[var(--radius-pill)] bg-[var(--paper-surface)] overflow-hidden border border-[var(--rule-subtle)]">
                      <div
                        className="h-full rounded-[var(--radius-pill)] transition-[width] duration-200"
                        style={{
                          width: `${spokenScore}%`,
                          backgroundColor:
                            spokenScore >= 80
                              ? 'var(--ok-moss)'
                              : spokenScore >= 55
                                ? 'var(--vi-anchor)'
                                : 'var(--trap-vermilion)',
                        }}
                      />
                    </div>

                    <div className="text-xs sm:text-[13px] space-y-1">
                      <div className="text-[var(--ink-tertiary)]">Hệ thống nghe được từ bạn:</div>
                      <p
                        className={`font-medium text-[var(--ink-primary)] ${
                          currentLsDrill.lang === 'en' ? 'font-editorial text-base' : 'font-jp text-base'
                        }`}
                      >
                        “{spokenText}”
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Drill Footer: Save + Translator + Prev/Next */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--rule-subtle)]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSaveFlashcard({
                      type: currentLsDrill.lang === 'en' ? 'en' : 'jp',
                      front: currentLsDrill.text,
                      frontReading: currentLsDrill.reading,
                      frontLang: currentLsDrill.lang,
                      backVi: currentLsDrill.viNatural,
                      nuanceNote: currentLsDrill.pronunciationTipVi,
                      source: 'Luyện Nghe & Nói',
                    })
                  }
                  disabled={savedFronts.has(currentLsDrill.text)}
                  className={`kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer disabled:cursor-default ${
                    savedFronts.has(currentLsDrill.text)
                      ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
                  }`}
                >
                  {savedFronts.has(currentLsDrill.text) ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Đã lưu SRS</span>
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>Lưu thẻ SRS</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onTryInTranslator(currentLsDrill.text)}
                  className="kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] cursor-pointer"
                >
                  <Languages className="w-3.5 h-3.5 text-[var(--indigo-seal)]" />
                  <span>Phân tích nghĩa</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSwitchLsDrill(lsIndex - 1)}
                  className="kb-press inline-flex items-center gap-1 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Câu trước</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchLsDrill(lsIndex + 1)}
                  className="kb-press inline-flex items-center gap-1 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium bg-[var(--indigo-seal)] text-[var(--paper-surface)] hover:bg-[var(--indigo-seal-hover)] cursor-pointer"
                >
                  <span>Câu tiếp</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 3: ĐỌC HIỂU SONG NGỮ (GRADED BILINGUAL READER)               */}
      {/* ================================================================ */}
      {activeTab === 'reader' && (
        <section className="kb-enter space-y-5">
          {/* Story picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {GRADED_STORIES.map((story) => {
              const active = story.id === currentStory.id;
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => handleSelectStory(story.id)}
                  aria-pressed={active}
                  className={`kb-press p-3.5 rounded-[var(--radius-card)] border text-left space-y-1.5 cursor-pointer transition-[transform,background-color,border-color] duration-150 ${
                    active
                      ? 'bg-[var(--indigo-soft)] border-[var(--indigo-border)] ring-1 ring-[var(--indigo-border)]'
                      : 'bg-[var(--paper-surface)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
                  }`}
                >
                  <span
                    className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-[var(--radius-pill)] ${
                      story.level === 'Level 0'
                        ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border border-[var(--jp-border)]'
                        : 'bg-[var(--vi-soft)] text-[var(--vi-anchor)] border border-[var(--vi-border)]'
                    }`}
                  >
                    {story.level}
                  </span>
                  <div className="text-sm font-semibold text-[var(--ink-primary)] leading-snug">
                    {story.titleVi}
                  </div>
                  <div className="font-editorial text-xs text-[var(--ink-tertiary)] truncate">
                    {story.titleEn}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Main Reader Card */}
          <div className="kb-card p-4 sm:p-6 space-y-5">
            {/* Story Header + Display Toggles */}
            <div className="space-y-3 pb-4 border-b border-[var(--rule-subtle)]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-medium text-[var(--indigo-seal)]">
                    {currentStory.levelLabel}
                  </div>
                  <h2 className="text-xl font-bold text-[var(--ink-primary)]">
                    {currentStory.titleVi}
                  </h2>
                  <p className="text-sm text-[var(--ink-tertiary)]">
                    <span className="font-editorial">{currentStory.titleEn}</span>
                    <span className="mx-2 text-[var(--rule-strong)]">·</span>
                    <span className="font-jp">{currentStory.titleJp}</span>
                  </p>
                </div>
              </div>

              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {currentStory.summaryVi}
              </p>

              {/* Column toggles */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (readerShowEn && !readerShowJp) return;
                    setReaderShowEn((v) => !v);
                  }}
                  aria-pressed={readerShowEn}
                  className={`kb-press h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer ${
                    readerShowEn
                      ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-tertiary)] border-[var(--rule-strong)]'
                  }`}
                >
                  Tiếng Anh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (readerShowJp && !readerShowEn) return;
                    setReaderShowJp((v) => !v);
                  }}
                  aria-pressed={readerShowJp}
                  className={`kb-press h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer ${
                    readerShowJp
                      ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-tertiary)] border-[var(--rule-strong)]'
                  }`}
                >
                  Tiếng Nhật
                </button>
                <button
                  type="button"
                  onClick={() => setReaderShowFurigana((v) => !v)}
                  aria-pressed={readerShowFurigana}
                  className={`kb-press h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer ${
                    readerShowFurigana
                      ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-tertiary)] border-[var(--rule-strong)]'
                  }`}
                >
                  Furigana
                </button>
                <button
                  type="button"
                  onClick={() => setReaderShowRomaji((v) => !v)}
                  aria-pressed={readerShowRomaji}
                  className={`kb-press h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer ${
                    readerShowRomaji
                      ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-tertiary)] border-[var(--rule-strong)]'
                  }`}
                >
                  Romaji
                </button>
                <button
                  type="button"
                  onClick={() => setReaderShowVi((v) => !v)}
                  aria-pressed={readerShowVi}
                  className={`kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer ${
                    readerShowVi
                      ? 'bg-[var(--vi-soft)] text-[var(--vi-anchor)] border-[var(--vi-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)]'
                  }`}
                >
                  {readerShowVi ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{readerShowVi ? 'Đang hiện Tiếng Việt' : 'Hiện bản dịch Tiếng Việt'}</span>
                </button>
              </div>
            </div>

            {/* Interactive Inline Gloss Popover (never scale(0)) */}
            {activeGlossary && (
              <div
                role="dialog"
                aria-label="Giải nghĩa từ theo ngữ cảnh"
                className="kb-enter rounded-[var(--radius-control)] border border-[var(--indigo-border)] bg-[var(--paper-elevated)] p-4 shadow-[var(--shadow-popover)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-lg font-semibold ${
                          activeGlossary.lang === 'en'
                            ? 'font-editorial text-[var(--indigo-seal)]'
                            : 'font-jp text-[var(--jp-jade)]'
                        }`}
                      >
                        {activeGlossary.surface}
                      </span>
                      <span className="font-ipa text-xs text-[var(--ink-tertiary)]">
                        {activeGlossary.reading}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] text-[var(--ink-secondary)]">
                        {activeGlossary.grammarRole}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[var(--vi-anchor)]">
                      Nghĩa sát ngữ cảnh: {activeGlossary.contextMeaningVi}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveGlossary(null)}
                    aria-label="Đóng giải nghĩa"
                    className="kb-press h-9 w-9 inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--rule-subtle)] text-[var(--ink-tertiary)] hover:bg-[var(--paper-hover)] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                  {activeGlossary.whyNotLiteral}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <AudioButton
                    text={activeGlossary.surface}
                    lang={activeGlossary.lang}
                    label="Nghe cụm từ"
                    showSlow
                    variant={activeGlossary.lang === 'en' ? 'indigo' : 'jade'}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onSaveFlashcard({
                        type: activeGlossary.lang === 'en' ? 'en' : 'jp',
                        front: activeGlossary.surface,
                        frontReading: activeGlossary.reading,
                        frontLang: activeGlossary.lang,
                        backVi: activeGlossary.contextMeaningVi,
                        nuanceNote: activeGlossary.whyNotLiteral,
                        source: `Đọc hiểu · ${currentStory.titleVi}`,
                      })
                    }
                    disabled={savedFronts.has(activeGlossary.surface)}
                    className={`kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer disabled:cursor-default ${
                      savedFronts.has(activeGlossary.surface)
                        ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                        : 'bg-[var(--indigo-seal)] text-[var(--paper-surface)] border-transparent hover:bg-[var(--indigo-seal-hover)]'
                    }`}
                  >
                    {savedFronts.has(activeGlossary.surface) ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Đã lưu SRS</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        <span>Lưu cụm từ vào SRS</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Helper tip */}
            <div className="text-xs text-[var(--ink-tertiary)] flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-[var(--indigo-seal)] shrink-0" />
              <span>{currentStory.focusNoteVi}</span>
            </div>

            {/* Parallel Story Lines */}
            <div className="divide-y divide-[var(--rule-subtle)]">
              {currentStory.lines.map((line, index) => {
                const enTokens = tokenizeEnglishWithGlossary(line.en, currentStory.glossary);
                return (
                  <div key={line.id} className="py-4 first:pt-1 last:pb-1 space-y-2.5">
                    <div
                      className={`grid grid-cols-1 gap-3 ${
                        readerShowEn && readerShowJp ? 'lg:grid-cols-2 lg:gap-6' : ''
                      }`}
                    >
                      {readerShowEn && (
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-editorial text-[17px] leading-relaxed text-[var(--ink-primary)]">
                              <span className="tabular-nums text-xs font-sans text-[var(--ink-muted)] mr-2">
                                {index + 1}.
                              </span>
                              {enTokens.map((tok, tIdx) =>
                                tok.item ? (
                                  <button
                                    key={tIdx}
                                    type="button"
                                    onClick={() => setActiveGlossary(tok.item ?? null)}
                                    className={`inline rounded px-1 py-0.5 cursor-pointer underline decoration-dotted underline-offset-4 transition-[background-color,color] duration-150 ${
                                      activeGlossary?.surface === tok.item.surface
                                        ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] font-semibold'
                                        : 'hover:bg-[var(--indigo-soft)] text-[var(--ink-primary)] decoration-[var(--indigo-seal)]'
                                    }`}
                                  >
                                    {tok.text}
                                  </button>
                                ) : (
                                  <span key={tIdx}>{tok.text}</span>
                                )
                              )}
                            </p>
                            <AudioButton
                              text={line.en}
                              lang="en"
                              variant="indigo"
                              size="sm"
                              className="shrink-0"
                            />
                          </div>
                        </div>
                      )}

                      {readerShowJp && (
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-jp text-[17px] leading-loose text-[var(--ink-primary)]">
                              {renderJapaneseLineWithGlossary(
                                line.jp,
                                line.jpFurigana,
                                readerShowFurigana,
                                currentStory.glossary,
                                activeGlossary,
                                (item) => setActiveGlossary(item)
                              )}
                            </p>
                            <AudioButton
                              text={line.jp}
                              lang="ja"
                              variant="jade"
                              size="sm"
                              className="shrink-0"
                            />
                          </div>
                          {readerShowRomaji && (
                            <p className="font-ipa text-xs text-[var(--jp-jade)]">{line.jpRomaji}</p>
                          )}
                        </div>
                      )}
                    </div>

                    {readerShowVi && (
                      <div className="rounded-[var(--radius-control)] bg-[var(--vi-soft)] border border-[var(--vi-border)] px-3 py-2 text-xs sm:text-[13px] text-[var(--ink-primary)]">
                        {line.viNatural}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quick Glossary Chips */}
            <div className="pt-4 border-t border-[var(--rule-subtle)] space-y-2">
              <div className="text-xs font-medium text-[var(--ink-secondary)]">
                Từ khóa dễ hiểu sai trong truyện (chạm để xem nghĩa sát ngữ cảnh):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {currentStory.glossary.map((g) => {
                  const selected = activeGlossary?.surface === g.surface;
                  return (
                    <button
                      key={`${g.lang}-${g.surface}`}
                      type="button"
                      onClick={() => setActiveGlossary(g)}
                      className={`kb-press min-h-9 px-3 rounded-[var(--radius-pill)] text-xs font-medium border cursor-pointer ${
                        selected
                          ? g.lang === 'en'
                            ? 'bg-[var(--indigo-seal)] text-[var(--paper-surface)] border-transparent'
                            : 'bg-[var(--jp-jade)] text-[var(--paper-surface)] border-transparent'
                          : g.lang === 'en'
                            ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                            : 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)] font-jp'
                      }`}
                    >
                      {g.surface}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reading Comprehension Mini-Quiz */}
            <div className="pt-5 border-t border-[var(--rule-subtle)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                    Kiểm tra hiểu đúng ngữ cảnh (3 câu)
                  </h3>
                  <p className="text-xs text-[var(--ink-tertiary)]">
                    Kiểm tra xem bạn có bắt được nghĩa thật chứ không bị đánh lừa bởi nghĩa đen từng từ.
                  </p>
                </div>
                <span className="tabular-nums text-xs font-semibold px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] text-[var(--ink-secondary)]">
                  Điểm: {storyScore.correct} / {storyScore.total}
                </span>
              </div>

              <div className="space-y-4">
                {currentStory.questions.map((q, qIdx) => {
                  const picked = storyAnswers[q.id];
                  const answered = picked !== undefined;
                  return (
                    <div key={q.id} className="kb-inset p-4 space-y-2.5">
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        Câu {qIdx + 1}: {q.questionVi}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isPicked = picked === optIdx;
                          const isCorrect = optIdx === q.correctIndex;
                          let style =
                            'bg-[var(--paper-surface)] border-[var(--rule-strong)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]';
                          if (answered && isCorrect) {
                            style = 'bg-[var(--ok-soft)] border-[var(--ok-border)] text-[var(--ink-primary)]';
                          } else if (answered && isPicked && !isCorrect) {
                            style = 'bg-[var(--trap-soft)] border-[var(--trap-border)] text-[var(--ink-primary)]';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setStoryAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`kb-press w-full min-h-10 px-3.5 py-2 rounded-[var(--radius-control)] border text-left text-xs sm:text-[13px] flex items-center justify-between gap-2 cursor-pointer ${style}`}
                            >
                              <span>{opt}</span>
                              {answered && isCorrect && (
                                <CheckCircle2 className="w-4 h-4 text-[var(--ok-moss)] shrink-0" />
                              )}
                              {answered && isPicked && !isCorrect && (
                                <XCircle className="w-4 h-4 text-[var(--trap-vermilion)] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p className="text-xs text-[var(--ink-secondary)] pt-1 leading-relaxed">
                          <strong className="text-[var(--ink-primary)]">Giải thích: </strong>
                          {q.explanationVi}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 4: LUYỆN VIẾT & GHÉP CÂU (SENTENCE BUILDER)                  */}
      {/* ================================================================ */}
      {activeTab === 'builder' && (
        <section className="kb-enter space-y-4">
          {/* Top Filter Bar */}
          <div className="kb-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'en', 'ja'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => handleChangeBuilderLang(lang)}
                  aria-pressed={builderLang === lang}
                  className={`kb-press h-9 px-3.5 rounded-[var(--radius-pill)] text-xs font-medium border cursor-pointer ${
                    builderLang === lang
                      ? 'bg-[var(--indigo-seal)] text-[var(--paper-surface)] border-transparent'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
                  }`}
                >
                  {lang === 'all'
                    ? 'Tất cả (12 bài)'
                    : lang === 'en'
                      ? 'Tiếng Anh · SVO (6)'
                      : 'Tiếng Nhật · SOV (6)'}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-[var(--radius-control)] border border-[var(--rule-strong)] p-0.5 bg-[var(--paper-inset)]">
              <button
                type="button"
                onClick={() => {
                  resetBuilderExercise();
                  setBuilderMode('chunks');
                }}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-[6px] text-xs font-medium cursor-pointer ${
                  builderMode === 'chunks'
                    ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                    : 'text-[var(--ink-tertiary)]'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Chạm ghép cụm từ</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetBuilderExercise();
                  setBuilderMode('typing');
                }}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-[6px] text-xs font-medium cursor-pointer ${
                  builderMode === 'typing'
                    ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] shadow-xs'
                    : 'text-[var(--ink-tertiary)]'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" />
                <span>Tự gõ câu</span>
              </button>
            </div>
          </div>

          {/* Active Exercise Card */}
          <div className="kb-card p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule-subtle)]">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-[var(--radius-pill)] border ${
                    currentBuildDrill.lang === 'en'
                      ? 'bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                      : 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                  }`}
                >
                  {currentBuildDrill.lang === 'en' ? 'Tiếng Anh · SVO' : 'Tiếng Nhật · SOV'}
                </span>
                <span className="font-ipa text-xs px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--paper-inset)] text-[var(--ink-secondary)]">
                  {currentBuildDrill.structurePattern}
                </span>
              </div>
              <div className="text-xs text-[var(--ink-tertiary)] tabular-nums">
                Hoàn thành: <strong className="text-[var(--ok-moss)]">{builderCompletedIds.size}</strong>/{SENTENCE_BUILD_DRILLS.length} · Bài{' '}
                <strong className="text-[var(--ink-primary)]">{builderIndex + 1}</strong>/{builderDrills.length}
              </div>
            </div>

            {/* Vietnamese Prompt */}
            <div className="rounded-[var(--radius-control)] border border-[var(--vi-border)] bg-[var(--vi-soft)] p-4 space-y-1">
              <div className="text-xs font-medium text-[var(--vi-anchor)]">
                Hãy diễn đạt câu này sang {currentBuildDrill.lang === 'en' ? 'Tiếng Anh' : 'Tiếng Nhật'}:
              </div>
              <p className="text-lg font-semibold text-[var(--ink-primary)]">
                {currentBuildDrill.promptVi}
              </p>
            </div>

            {/* Optional Hint */}
            <div>
              <button
                type="button"
                onClick={() => setBuilderShowHint((v) => !v)}
                className="kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[var(--indigo-seal)]" />
                <span>{builderShowHint ? 'Ẩn gợi ý cấu trúc' : 'Xem gợi ý cấu trúc'}</span>
              </button>
              {builderShowHint && (
                <p className="kb-enter mt-2 text-xs sm:text-[13px] text-[var(--ink-secondary)] kb-inset p-3">
                  {currentBuildDrill.hintVi}
                </p>
              )}
            </div>

            {builderMode === 'chunks' ? (
              <div className="space-y-4">
                {/* Answer Tray */}
                <div className="kb-inset p-4 min-h-[76px] flex flex-wrap items-center gap-2">
                  {placedIndices.length === 0 ? (
                    <span className="text-sm text-[var(--ink-muted)]">
                      Chạm lần lượt các mảnh từ bên dưới để ghép thành câu hoàn chỉnh...
                    </span>
                  ) : (
                    placedIndices.map((bankIdx, pos) => (
                      <button
                        key={`placed-${pos}-${bankIdx}`}
                        type="button"
                        onClick={() => handleRemovePlaced(pos)}
                        className={`kb-press min-h-10 px-3.5 py-2 rounded-[var(--radius-control)] border text-sm sm:text-base font-medium cursor-pointer ${
                          currentBuildDrill.lang === 'en'
                            ? 'font-editorial bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border-[var(--indigo-border)]'
                            : 'font-jp bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                        }`}
                      >
                        {currentBuildDrill.scrambledChunks[bankIdx]}
                      </button>
                    ))
                  )}
                </div>

                {/* Scrambled Word Bank */}
                <div className="flex flex-wrap gap-2" role="group" aria-label="Kho cụm từ để ghép">
                  {currentBuildDrill.scrambledChunks.map((chunk, idx) => {
                    const used = placedIndices.includes(idx);
                    return (
                      <button
                        key={`bank-${idx}-${chunk}`}
                        type="button"
                        onClick={() => handlePickChunk(idx)}
                        disabled={used}
                        className={`kb-press min-h-10 px-3.5 py-2 rounded-[var(--radius-control)] border text-sm sm:text-base font-medium cursor-pointer transition-[transform,opacity,background-color] duration-150 ${
                          currentBuildDrill.lang === 'en' ? 'font-editorial' : 'font-jp'
                        } ${
                          used
                            ? 'opacity-30 bg-[var(--paper-inset)] border-[var(--rule-subtle)] text-[var(--ink-muted)] cursor-default'
                            : 'bg-[var(--paper-surface)] border-[var(--rule-strong)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]'
                        }`}
                      >
                        {chunk}
                      </button>
                    );
                  })}
                </div>

                {/* Check / Reset Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCheckChunks}
                    disabled={placedIndices.length === 0}
                    className="kb-press h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium hover:bg-[var(--indigo-seal-hover)] disabled:opacity-45 cursor-pointer"
                  >
                    Kiểm tra trật tự câu
                  </button>
                  <button
                    type="button"
                    onClick={resetBuilderExercise}
                    className="kb-press inline-flex items-center gap-1.5 h-10 px-3.5 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Xếp lại</span>
                  </button>
                  {builderChecked === 'wrong' && (
                    <button
                      type="button"
                      onClick={handleRevealBuilderAnswer}
                      className="kb-press h-10 px-3.5 rounded-[var(--radius-control)] border border-[var(--vi-border)] bg-[var(--vi-soft)] text-xs font-medium text-[var(--vi-anchor)] cursor-pointer"
                    >
                      Xem đáp án chuẩn
                    </button>
                  )}
                </div>

                {/* Structural Feedback */}
                {builderFeedback && (
                  <div
                    className={`kb-enter rounded-[var(--radius-control)] border p-4 space-y-2.5 ${
                      builderChecked === 'correct'
                        ? 'bg-[var(--ok-soft)] border-[var(--ok-border)]'
                        : 'bg-[var(--trap-soft)] border-[var(--trap-border)]'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {builderChecked === 'correct' ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--ok-moss)] shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[var(--trap-vermilion)] shrink-0 mt-0.5" />
                      )}
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        {builderFeedback}
                      </p>
                    </div>

                    <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
                      {currentBuildDrill.grammarNoteVi}
                    </p>

                    {builderChecked === 'correct' && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <AudioButton
                          text={currentBuildDrill.targetSentence}
                          lang={currentBuildDrill.lang}
                          label="Nghe câu hoàn chỉnh"
                          showSlow
                          variant={currentBuildDrill.lang === 'en' ? 'indigo' : 'jade'}
                        />
                        <span className="font-ipa text-xs text-[var(--ink-tertiary)]">
                          {currentBuildDrill.targetReading}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Free Typing Mode */
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={builderTyped}
                    onChange={(e) => setBuilderTyped(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCheckTypedSentence();
                    }}
                    placeholder={
                      currentBuildDrill.lang === 'en'
                        ? 'Tự gõ câu tiếng Anh hoàn chỉnh...'
                        : 'Tự gõ câu tiếng Nhật hoàn chỉnh...'
                    }
                    className="kb-inset flex-1 h-10 px-3.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                  />
                  <button
                    type="button"
                    onClick={handleCheckTypedSentence}
                    disabled={!builderTyped.trim()}
                    className="kb-press h-10 px-4 rounded-[var(--radius-control)] bg-[var(--indigo-seal)] text-[var(--paper-surface)] text-sm font-medium hover:bg-[var(--indigo-seal-hover)] disabled:opacity-45 cursor-pointer"
                  >
                    Chấm câu
                  </button>
                </div>

                {builderTypedScore !== null && (
                  <div
                    className={`kb-enter rounded-[var(--radius-control)] border p-4 space-y-2.5 ${
                      builderTypedScore >= 90
                        ? 'bg-[var(--ok-soft)] border-[var(--ok-border)]'
                        : 'bg-[var(--vi-soft)] border-[var(--vi-border)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {builderTypedScore >= 90
                          ? 'Chuẩn xác! Câu viết tự nhiên và đúng cấu trúc.'
                          : 'Gần đúng — hãy so sánh kỹ với câu mẫu bên dưới:'}
                      </span>
                      <span className="tabular-nums text-sm font-bold text-[var(--ink-primary)]">
                        {builderTypedScore}%
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p
                        className={`text-base font-semibold text-[var(--ink-primary)] ${
                          currentBuildDrill.lang === 'en' ? 'font-editorial' : 'font-jp'
                        }`}
                      >
                        {currentBuildDrill.targetSentence}
                      </p>
                      <p className="font-ipa text-xs text-[var(--ink-tertiary)]">
                        {currentBuildDrill.targetReading}
                      </p>
                    </div>
                    <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)]">
                      {currentBuildDrill.grammarNoteVi}
                    </p>
                    <AudioButton
                      text={currentBuildDrill.targetSentence}
                      lang={currentBuildDrill.lang}
                      label="Nghe câu mẫu"
                      showSlow
                      variant={currentBuildDrill.lang === 'en' ? 'indigo' : 'jade'}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Footer Navigation & SRS Save */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--rule-subtle)]">
              <button
                type="button"
                onClick={() =>
                  onSaveFlashcard({
                    type: currentBuildDrill.lang === 'en' ? 'en' : 'jp',
                    front: currentBuildDrill.targetSentence,
                    frontReading: currentBuildDrill.targetReading,
                    frontLang: currentBuildDrill.lang,
                    backVi: currentBuildDrill.promptVi,
                    nuanceNote: currentBuildDrill.grammarNoteVi,
                    source: 'Luyện Viết & Ghép câu',
                  })
                }
                disabled={savedFronts.has(currentBuildDrill.targetSentence)}
                className={`kb-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border cursor-pointer disabled:cursor-default ${
                  savedFronts.has(currentBuildDrill.targetSentence)
                    ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                    : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
                }`}
              >
                {savedFronts.has(currentBuildDrill.targetSentence) ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Đã lưu SRS</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Lưu mẫu câu vào SRS</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSwitchBuildDrill(builderIndex - 1)}
                  className="kb-press inline-flex items-center gap-1 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium border bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Bài trước</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchBuildDrill(builderIndex + 1)}
                  className="kb-press inline-flex items-center gap-1 h-9 px-3 rounded-[var(--radius-control)] text-xs font-medium bg-[var(--indigo-seal)] text-[var(--paper-surface)] hover:bg-[var(--indigo-seal-hover)] cursor-pointer"
                >
                  <span>Bài tiếp</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

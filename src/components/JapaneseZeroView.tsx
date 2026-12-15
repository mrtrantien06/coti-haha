import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Ear,
  Eye,
  Flame,
  Languages,
  Lightbulb,
  PenTool,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { NewFlashcardInput, RubySegment } from '../types/learning';
import { speak } from '../lib/speech';
import { AudioButton } from './AudioButton';
import { KanaCanvas } from './KanaCanvas';
import {
  ALL_BASIC_HIRAGANA,
  ALL_BASIC_KATAKANA,
  ALL_DAKUTEN,
  ALL_YOON,
  DAKUTEN_EXPLANATION,
  DAKUTEN_ROWS,
  HIRAGANA_ROWS,
  JP_FOUNDATION_LESSONS,
  JP_PARTICLES,
  KANA_VOWEL_HEADERS,
  KATAKANA_ROWS,
  SOV_BRIDGE_EXAMPLES,
  SPECIAL_SOUNDS_NOTES,
  STARTER_KANJI,
  YOON_ROWS,
} from '../data/japaneseData';
import type {
  DakutenChar,
  KanaChar,
  SovBridgePart,
  StarterKanji,
  YoonChar,
} from '../data/japaneseData';

export interface JapaneseZeroViewProps {
  masteredKana: string[];
  completedLessons: string[];
  onToggleMasteredKana: (kanaChar: string) => void;
  onToggleLessonComplete: (lessonId: string) => void;
  onSaveFlashcard: (card: NewFlashcardInput) => void;
  savedFronts: Set<string>;
  onTryInTranslator: (text: string) => void;
}

type JpTab = 'kana' | 'quiz' | 'grammar' | 'kanji';
type KanaChartMode = 'hiragana' | 'katakana' | 'dakuten' | 'yoon';
type QuizScript = 'hiragana' | 'katakana' | 'both';
type QuizScope = 'starter' | 'all';
type QuizMode = 'listen-pick' | 'see-romaji';

interface SelectedKanaInspect {
  char: string;
  pairChar?: string;
  pairLabel?: string;
  romaji: string;
  viSound: string;
  mnemonicVi: string;
  strokeCount?: number;
  exampleWord: string;
  exampleReading: string;
  exampleVi: string;
  badgeLabel: string;
}

interface QuizQuestion {
  target: KanaChar;
  options: KanaChar[];
}

const STARTER_ROW_KEYS = new Set(['a', 'ka', 'sa']);

function FuriganaText({
  segments,
  className = '',
}: {
  segments: RubySegment[];
  className?: string;
}) {
  return (
    <span className={`font-jp leading-[2.05] ${className}`}>
      {segments.map((seg, idx) =>
        seg.ruby ? (
          <ruby key={`${seg.surface}-${idx}`}>
            {seg.surface}
            <rt>{seg.ruby}</rt>
          </ruby>
        ) : (
          <span key={`${seg.surface}-${idx}`}>{seg.surface}</span>
        )
      )}
    </span>
  );
}

function getRolePillClass(role: SovBridgePart['role']): string {
  switch (role) {
    case 'subject':
      return 'role-subject';
    case 'verb':
      return 'role-verb';
    case 'object':
      return 'role-object';
    case 'time':
      return 'role-time';
    case 'place':
      return 'role-place';
    case 'particle':
      return 'role-particle';
  }
}

function buildQuizPool(script: QuizScript, scope: QuizScope): KanaChar[] {
  const base: KanaChar[] =
    script === 'hiragana'
      ? ALL_BASIC_HIRAGANA
      : script === 'katakana'
        ? ALL_BASIC_KATAKANA
        : [...ALL_BASIC_HIRAGANA, ...ALL_BASIC_KATAKANA];

  if (scope === 'starter') {
    return base.filter((k) => STARTER_ROW_KEYS.has(k.rowKey));
  }
  return base;
}

function createQuizQuestion(
  pool: KanaChar[],
  excludeChar?: string
): QuizQuestion {
  const candidates =
    pool.length > 1 && excludeChar
      ? pool.filter((item) => item.char !== excludeChar)
      : pool;
  const target = candidates[Math.floor(Math.random() * candidates.length)];

  // Ensure distractor options have distinct romaji so answers are never ambiguous
  const distractors: KanaChar[] = [];
  const usedRomaji = new Set<string>([target.romaji]);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);

  for (const item of shuffled) {
    if (distractors.length >= 3) break;
    if (item.char === target.char) continue;
    if (usedRomaji.has(item.romaji)) continue;
    usedRomaji.add(item.romaji);
    distractors.push(item);
  }

  const options = [target, ...distractors].sort(() => Math.random() - 0.5);
  return { target, options };
}

function kanaToInspect(item: KanaChar): SelectedKanaInspect {
  return {
    char: item.char,
    pairChar: item.pairChar,
    pairLabel: item.script === 'hiragana' ? 'Katakana tương ứng' : 'Hiragana tương ứng',
    romaji: item.romaji,
    viSound: item.viSound,
    mnemonicVi: item.mnemonicVi,
    strokeCount: item.strokeCount,
    exampleWord: item.exampleWord,
    exampleReading: item.exampleReading,
    exampleVi: item.exampleVi,
    badgeLabel: item.script === 'hiragana' ? 'Hiragana cơ bản' : 'Katakana cơ bản',
  };
}

function dakutenToInspect(item: DakutenChar): SelectedKanaInspect {
  return {
    char: item.char,
    pairChar: item.katakana,
    pairLabel: 'Katakana biến âm',
    romaji: item.romaji,
    viSound: item.viSound,
    mnemonicVi: item.mnemonicVi,
    strokeCount: item.strokeCount,
    exampleWord: item.exampleWord,
    exampleReading: item.exampleReading,
    exampleVi: item.exampleVi,
    badgeLabel:
      item.mark === 'dakuten'
        ? `Biến âm đục (${item.baseChar} + ゛)`
        : `Bán đục (${item.baseChar} + ゜)`,
  };
}

function yoonToInspect(item: YoonChar): SelectedKanaInspect {
  return {
    char: item.char,
    pairChar: item.katakana,
    pairLabel: 'Katakana âm ghép',
    romaji: item.romaji,
    viSound: item.viSound,
    mnemonicVi: item.mnemonicVi,
    exampleWord: item.exampleWord,
    exampleReading: item.exampleReading,
    exampleVi: item.exampleVi,
    badgeLabel: 'Âm ghép (Yōon · 1 nhịp)',
  };
}

export function JapaneseZeroView({
  masteredKana,
  completedLessons,
  onToggleMasteredKana,
  onToggleLessonComplete,
  onSaveFlashcard,
  savedFronts,
  onTryInTranslator,
}: JapaneseZeroViewProps) {
  const [activeTab, setActiveTab] = useState<JpTab>('kana');

  // --- Tab 1: Kana Chart & Writing Workbench ---
  const [chartMode, setChartMode] = useState<KanaChartMode>('hiragana');
  const [autoSpeakOnSelect, setAutoSpeakOnSelect] = useState(true);
  const [selectedInspect, setSelectedInspect] = useState<SelectedKanaInspect>(() =>
    kanaToInspect(ALL_BASIC_HIRAGANA[0])
  );

  const masteredSet = useMemo(() => new Set(masteredKana), [masteredKana]);
  const completedLessonSet = useMemo(() => new Set(completedLessons), [completedLessons]);

  const basicMasteredCount = useMemo(() => {
    const basicChars = new Set([
      ...ALL_BASIC_HIRAGANA.map((k) => k.char),
      ...ALL_BASIC_KATAKANA.map((k) => k.char),
    ]);
    let count = 0;
    for (const ch of masteredSet) {
      if (basicChars.has(ch)) count++;
    }
    return count;
  }, [masteredSet]);

  const handleSwitchChartMode = (nextMode: KanaChartMode) => {
    setChartMode(nextMode);
    if (nextMode === 'hiragana') {
      setSelectedInspect(kanaToInspect(ALL_BASIC_HIRAGANA[0]));
    } else if (nextMode === 'katakana') {
      setSelectedInspect(kanaToInspect(ALL_BASIC_KATAKANA[0]));
    } else if (nextMode === 'dakuten') {
      setSelectedInspect(dakutenToInspect(ALL_DAKUTEN[0]));
    } else {
      setSelectedInspect(yoonToInspect(ALL_YOON[0]));
    }
  };

  const handleSelectInspect = (info: SelectedKanaInspect) => {
    setSelectedInspect(info);
    if (autoSpeakOnSelect) {
      speak(info.char, 'ja', 0.88);
    }
  };

  const handleSaveKanaCard = (info: SelectedKanaInspect) => {
    onSaveFlashcard({
      type: 'jp',
      front: info.char,
      frontReading: info.romaji,
      frontLang: 'ja',
      backVi: `Đọc là "${info.romaji}" — gần giống âm Việt: ${info.viSound}`,
      backSub: info.pairChar ? `${info.pairLabel}: ${info.pairChar}` : undefined,
      nuanceNote: info.mnemonicVi,
      exampleJp: `${info.exampleWord} (${info.exampleReading}) — ${info.exampleVi}`,
      source: 'Tiếng Nhật Từ Số 0 · Bảng Kana',
    });
  };

  // --- Tab 2: Interactive Kana Reflex Quiz ---
  const [quizScript, setQuizScript] = useState<QuizScript>('hiragana');
  const [quizScope, setQuizScope] = useState<QuizScope>('starter');
  const [quizMode, setQuizMode] = useState<QuizMode>('listen-pick');
  const quizPool = useMemo(
    () => buildQuizPool(quizScript, quizScope),
    [quizScript, quizScope]
  );
  const [quizQuestion, setQuizQuestion] = useState<QuizQuestion>(() =>
    createQuizQuestion(buildQuizPool('hiragana', 'starter'))
  );
  const [selectedQuizChar, setSelectedQuizChar] = useState<string | null>(null);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizBestStreak, setQuizBestStreak] = useState(0);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  const loadNextQuestion = useCallback(
    (pool: KanaChar[], prevChar?: string, modeOverride?: QuizMode) => {
      const nextQ = createQuizQuestion(pool, prevChar);
      setQuizQuestion(nextQ);
      setSelectedQuizChar(null);
      const effectiveMode = modeOverride ?? quizMode;
      if (effectiveMode === 'listen-pick') {
        speak(nextQ.target.char, 'ja', 0.85);
      }
    },
    [quizMode]
  );

  const handleQuizConfigChange = (
    nextScript: QuizScript,
    nextScope: QuizScope,
    nextMode: QuizMode
  ) => {
    setQuizScript(nextScript);
    setQuizScope(nextScope);
    setQuizMode(nextMode);
    const nextPool = buildQuizPool(nextScript, nextScope);
    const nextQ = createQuizQuestion(nextPool);
    setQuizQuestion(nextQ);
    setSelectedQuizChar(null);
    if (nextMode === 'listen-pick') {
      speak(nextQ.target.char, 'ja', 0.85);
    }
  };

  const handleAnswerQuiz = useCallback(
    (choiceChar: string) => {
      if (selectedQuizChar !== null) return;
      setSelectedQuizChar(choiceChar);
      const isCorrect = choiceChar === quizQuestion.target.char;
      setQuizScore((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
      }));
      if (isCorrect) {
        setQuizStreak((prev) => {
          const next = prev + 1;
          setQuizBestStreak((best) => Math.max(best, next));
          return next;
        });
      } else {
        setQuizStreak(0);
      }
    },
    [quizQuestion.target.char, selectedQuizChar]
  );

  // Instant zero-delay keyboard controls for Kana Quiz (1-4 to pick, Enter for next, R to replay)
  useEffect(() => {
    if (activeTab !== 'quiz') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key >= '1' && e.key <= '4' && selectedQuizChar === null) {
        const index = Number(e.key) - 1;
        const opt = quizQuestion.options[index];
        if (opt) {
          e.preventDefault();
          handleAnswerQuiz(opt.char);
        }
      } else if (e.key === 'Enter' && selectedQuizChar !== null) {
        e.preventDefault();
        loadNextQuestion(quizPool, quizQuestion.target.char);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        speak(quizQuestion.target.char, 'ja', 0.85);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTab,
    handleAnswerQuiz,
    loadNextQuestion,
    quizPool,
    quizQuestion,
    selectedQuizChar,
  ]);

  // --- Tab 3: SOV Grammar, Particles & 5 Foundation Lessons ---
  const [selectedSovId, setSelectedSovId] = useState(SOV_BRIDGE_EXAMPLES[0].id);
  const [activeSovLink, setActiveSovLink] = useState<string | null>('v');
  const [selectedParticleId, setSelectedParticleId] = useState(JP_PARTICLES[0].id);
  const [selectedLessonId, setSelectedLessonId] = useState(JP_FOUNDATION_LESSONS[0].id);
  const [lessonAnswers, setLessonAnswers] = useState<Record<string, number>>({});

  const activeSov = useMemo(
    () =>
      SOV_BRIDGE_EXAMPLES.find((ex) => ex.id === selectedSovId) ??
      SOV_BRIDGE_EXAMPLES[0],
    [selectedSovId]
  );

  const activeParticle = useMemo(
    () =>
      JP_PARTICLES.find((p) => p.id === selectedParticleId) ?? JP_PARTICLES[0],
    [selectedParticleId]
  );

  const activeLesson = useMemo(
    () =>
      JP_FOUNDATION_LESSONS.find((l) => l.id === selectedLessonId) ??
      JP_FOUNDATION_LESSONS[0],
    [selectedLessonId]
  );

  const activeSovMatchedInfo = useMemo(() => {
    if (!activeSovLink) return null;
    const en = activeSov.enParts.find((p) => p.linkId === activeSovLink);
    const vi = activeSov.viParts.find((p) => p.linkId === activeSovLink);
    const jp = activeSov.jpParts.find((p) => p.linkId === activeSovLink);
    if (!jp && !en) return null;
    return { en, vi, jp };
  }, [activeSov, activeSovLink]);

  // --- Tab 4: 24 Starter Kanji ---
  const [kanjiCategory, setKanjiCategory] = useState<string>('all');
  const [kanjiQuery, setKanjiQuery] = useState('');
  const [selectedKanji, setSelectedKanji] = useState<StarterKanji>(STARTER_KANJI[0]);
  const [showKanjiPad, setShowKanjiPad] = useState(false);

  const kanjiCategories = useMemo(
    () => [
      'all',
      'Thiên nhiên',
      'Con người',
      'Học tập & Đời sống',
      'Động từ cốt lõi',
      'Thời gian & Kích thước',
    ],
    []
  );

  const filteredKanji = useMemo(() => {
    const q = kanjiQuery.trim().toLowerCase();
    return STARTER_KANJI.filter((item) => {
      const catOk = kanjiCategory === 'all' || item.category === kanjiCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.kanji.includes(q) ||
        item.hanViet.toLowerCase().includes(q) ||
        item.meaningVi.toLowerCase().includes(q) ||
        item.kunyomi.toLowerCase().includes(q) ||
        item.onyomi.toLowerCase().includes(q) ||
        item.enMeaning.toLowerCase().includes(q)
      );
    });
  }, [kanjiCategory, kanjiQuery]);

  const handleSaveKanjiCard = (item: StarterKanji) => {
    onSaveFlashcard({
      type: 'jp',
      front: item.kanji,
      frontReading: `Hán-Việt: ${item.hanViet} · Kun: ${item.kunyomi} · On: ${item.onyomi}`,
      frontLang: 'ja',
      backVi: item.meaningVi,
      backSub: `Tiếng Anh: ${item.enMeaning}`,
      nuanceNote: item.mnemonicVi,
      exampleJp: `${item.examples[0].jp} (${item.examples[0].romaji}) — ${item.examples[0].vi}`,
      exampleEn: item.examples[0].en,
      source: 'Tiếng Nhật Từ Số 0 · 24 Kanji N5',
    });
  };

  const handleJumpToPairChar = () => {
    if (!selectedInspect.pairChar) return;
    const pair = selectedInspect.pairChar;

    const kataMatch = ALL_BASIC_KATAKANA.find((k) => k.char === pair);
    if (kataMatch) {
      setChartMode('katakana');
      handleSelectInspect(kanaToInspect(kataMatch));
      return;
    }

    const hiraMatch = ALL_BASIC_HIRAGANA.find((k) => k.char === pair);
    if (hiraMatch) {
      setChartMode('hiragana');
      handleSelectInspect(kanaToInspect(hiraMatch));
      return;
    }

    // For Dakuten & Yōon, swap Hiragana <-> Katakana directly on the writing pad
    setSelectedInspect((prev) => ({
      ...prev,
      char: pair,
      pairChar: prev.char,
      pairLabel: prev.pairLabel?.includes('Katakana')
        ? 'Hiragana tương ứng'
        : 'Katakana tương ứng',
    }));
    if (autoSpeakOnSelect) {
      speak(pair, 'ja', 0.88);
    }
  };

  const tabs: { id: JpTab; label: string; icon: typeof PenTool }[] = [
    { id: 'kana', label: 'Bảng Kana & Tập viết', icon: PenTool },
    { id: 'quiz', label: 'Luyện phản xạ Kana', icon: Ear },
    { id: 'grammar', label: 'Ngữ pháp SOV & Trợ từ', icon: Compass },
    { id: 'kanji', label: '24 Kanji mở đầu', icon: BookOpen },
  ];

  const isSelectedKanaMastered = masteredSet.has(selectedInspect.char);
  const isSelectedKanaSaved = savedFronts.has(selectedInspect.char);
  const isSelectedKanjiSaved = savedFronts.has(selectedKanji.kanji);

  const activeLessonCorrectCount = activeLesson.quiz.reduce((acc, q) => {
    return acc + (lessonAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);
  const activeLessonAnsweredCount = activeLesson.quiz.reduce((acc, q) => {
    return acc + (lessonAnswers[q.id] !== undefined ? 1 : 0);
  }, 0);

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Compact Progress Summary */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-[var(--radius-control)] bg-[var(--jp-soft)] border border-[var(--jp-border)] text-[var(--jp-jade)] shrink-0">
              <Languages className="w-5 h-5" strokeWidth={1.8} />
            </span>
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[var(--ink-primary)] leading-tight">
              Tiếng Nhật Từ Số 0
            </h1>
          </div>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            Bắt đầu nhẹ nhàng từ từng nét Hiragana, Katakana, cách đảo câu S–O–V cho đến 24 chữ Kanji đầu tiên gắn liền với âm Hán-Việt quen thuộc.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="kb-inset px-3 py-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--ok-moss)]" strokeWidth={1.85} />
            <span className="text-xs text-[var(--ink-secondary)]">
              Kana đã thuộc:{' '}
              <strong className="font-semibold text-[var(--ink-primary)] tabular-nums">
                {basicMasteredCount}/92
              </strong>
            </span>
          </div>
          <div className="kb-inset px-3 py-2 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--jp-jade)]" strokeWidth={1.85} />
            <span className="text-xs text-[var(--ink-secondary)]">
              Bài nền tảng:{' '}
              <strong className="font-semibold text-[var(--ink-primary)] tabular-nums">
                {completedLessonSet.size}/{JP_FOUNDATION_LESSONS.length}
              </strong>
            </span>
          </div>
        </div>
      </header>

      {/* Primary 4-Tab Navigation */}
      <nav
        aria-label="Các phần học Tiếng Nhật Từ Số 0"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`kb-press h-10 px-3.5 rounded-[var(--radius-control)] border text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap cursor-pointer select-none shrink-0 ${
                isActive
                  ? 'bg-[var(--jp-jade)] text-[var(--paper-surface)] border-transparent'
                  : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ===================================================================== */}
      {/* TAB 1: BẢNG KANA & TẬP VIẾT                                           */}
      {/* ===================================================================== */}
      {activeTab === 'kana' && (
        <section className="space-y-5 kb-enter">
          {/* Script Switcher + Auto-Speak Preference */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'hiragana', label: 'Hiragana (46)' },
                  { id: 'katakana', label: 'Katakana (46)' },
                  { id: 'dakuten', label: 'Biến âm ゛゜ (25)' },
                  { id: 'yoon', label: 'Âm ghép ゃゅょ (33)' },
                ] as const
              ).map((item) => {
                const active = chartMode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSwitchChartMode(item.id)}
                    className={`kb-press h-9 px-3 rounded-[var(--radius-pill)] border text-xs sm:text-sm font-medium cursor-pointer select-none ${
                      active
                        ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                        : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setAutoSpeakOnSelect((v) => !v)}
              className={`kb-press h-9 px-3 rounded-[var(--radius-control)] border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer select-none ${
                autoSpeakOnSelect
                  ? 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--rule-strong)]'
                  : 'bg-[var(--paper-inset)] text-[var(--ink-tertiary)] border-[var(--rule-subtle)]'
              }`}
            >
              {autoSpeakOnSelect ? (
                <Volume2 className="w-3.5 h-3.5 text-[var(--jp-jade)]" strokeWidth={1.85} />
              ) : (
                <VolumeX className="w-3.5 h-3.5" strokeWidth={1.85} />
              )}
              <span>{autoSpeakOnSelect ? 'Tự đọc khi bấm chữ' : 'Tắt tự đọc'}</span>
            </button>
          </div>

          {/* Asymmetric 2-Column Layout: Chart (Left) + Study & Drawing Workbench (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(340px,0.92fr)] gap-5 items-start">
            {/* LEFT: Interactive Kana Chart */}
            <div className="kb-card p-4 sm:p-5 space-y-5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule-subtle)]">
                <div>
                  <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                    {chartMode === 'hiragana' && 'Bảng chữ mềm Hiragana (46 âm gốc)'}
                    {chartMode === 'katakana' && 'Bảng chữ cứng Katakana (46 âm từ mượn)'}
                    {chartMode === 'dakuten' && '25 Biến âm đục (゛) và bán đục (゜)'}
                    {chartMode === 'yoon' && '33 Âm ghép nhỏ (ゃ · ゅ · ょ)'}
                  </h2>
                  <p className="text-xs text-[var(--ink-tertiary)] mt-0.5">
                    Bấm vào bất kỳ ô chữ nào để nghe phát âm, xem mẹo nhớ và tập viết nét ở khung bên cạnh.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-tertiary)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--ok-moss)]" />
                  Đã thuộc
                </span>
              </div>

              {/* Hiragana / Katakana Gojūon Grid */}
              {(chartMode === 'hiragana' || chartMode === 'katakana') && (
                <div className="space-y-2">
                  {/* Vowel Column Headers */}
                  <div className="grid grid-cols-[44px_repeat(5,minmax(0,1fr))] sm:grid-cols-[72px_repeat(5,minmax(0,1fr))] gap-1.5 sm:gap-2 items-center">
                    <div />
                    {KANA_VOWEL_HEADERS.map((v) => (
                      <div
                        key={v}
                        className="text-center font-ipa text-xs font-medium text-[var(--ink-muted)] py-1"
                      >
                        {v}
                      </div>
                    ))}
                  </div>

                  {/* Rows */}
                  {(chartMode === 'hiragana' ? HIRAGANA_ROWS : KATAKANA_ROWS).map((row) => (
                    <div
                      key={row.rowKey}
                      className="grid grid-cols-[44px_repeat(5,minmax(0,1fr))] sm:grid-cols-[72px_repeat(5,minmax(0,1fr))] gap-1.5 sm:gap-2 items-stretch"
                    >
                      <div className="flex flex-col justify-center pr-1">
                        <span className="hidden sm:inline text-xs font-medium text-[var(--ink-secondary)] truncate">
                          {row.rowLabel}
                        </span>
                        <span className="sm:hidden font-jp text-xs font-medium text-[var(--ink-secondary)]">
                          {row.rowLabel.replace('Hàng ', '').replace('Âm ', '')}
                        </span>
                      </div>
                      {row.cells.map((cell, idx) => {
                        if (!cell) {
                          return (
                            <div
                              key={`${row.rowKey}-empty-${idx}`}
                              aria-hidden="true"
                              className="h-14 sm:h-[60px] rounded-[var(--radius-control)] bg-[var(--paper-inset)] opacity-45"
                            />
                          );
                        }
                        const isSelected = selectedInspect.char === cell.char;
                        const isMastered = masteredSet.has(cell.char);
                        return (
                          <button
                            key={cell.char}
                            type="button"
                            onClick={() => handleSelectInspect(kanaToInspect(cell))}
                            aria-pressed={isSelected}
                            className={`kb-press relative h-14 sm:h-[60px] rounded-[var(--radius-control)] border flex flex-col items-center justify-center cursor-pointer select-none ${
                              isSelected
                                ? 'bg-[var(--jp-soft)] border-[var(--jp-jade)] text-[var(--jp-jade)] ring-2 ring-[var(--jp-border)]'
                                : 'bg-[var(--paper-surface)] border-[var(--rule-subtle)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] hover:border-[var(--rule-strong)]'
                            }`}
                          >
                            {isMastered && (
                              <span
                                title="Đã thuộc"
                                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--ok-moss)]"
                              />
                            )}
                            <span className="font-jp text-xl sm:text-2xl font-medium leading-none">
                              {cell.char}
                            </span>
                            <span className="font-ipa text-[11px] text-[var(--ink-tertiary)] mt-1 leading-none">
                              {cell.romaji.split(' ')[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}

              {/* Dakuten & Handakuten Grid */}
              {chartMode === 'dakuten' && (
                <div className="space-y-4">
                  <div className="kb-inset p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                    <div>
                      <p className="font-semibold text-[var(--ink-primary)]">
                        {DAKUTEN_EXPLANATION.tentenTitle}
                      </p>
                      <p className="text-[var(--ink-secondary)] mt-1">
                        {DAKUTEN_EXPLANATION.tentenBody}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--ink-primary)]">
                        {DAKUTEN_EXPLANATION.maruTitle}
                      </p>
                      <p className="text-[var(--ink-secondary)] mt-1">
                        {DAKUTEN_EXPLANATION.maruBody}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {DAKUTEN_ROWS.map((row) => (
                      <div key={row.rowKey} className="space-y-1.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-1">
                          <span className="text-xs font-semibold text-[var(--ink-primary)]">
                            {row.rowLabel}
                          </span>
                          <span className="text-xs text-[var(--ink-tertiary)]">
                            {row.baseRowLabel}
                          </span>
                        </div>
                        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                          {row.cells.map((cell) => {
                            const isSelected = selectedInspect.char === cell.char;
                            const isMastered = masteredSet.has(cell.char);
                            return (
                              <button
                                key={cell.char}
                                type="button"
                                onClick={() => handleSelectInspect(dakutenToInspect(cell))}
                                aria-pressed={isSelected}
                                className={`kb-press relative py-2.5 px-1 rounded-[var(--radius-control)] border flex flex-col items-center justify-center cursor-pointer select-none ${
                                  isSelected
                                    ? 'bg-[var(--jp-soft)] border-[var(--jp-jade)] text-[var(--jp-jade)] ring-2 ring-[var(--jp-border)]'
                                    : 'bg-[var(--paper-surface)] border-[var(--rule-subtle)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] hover:border-[var(--rule-strong)]'
                                }`}
                              >
                                {isMastered && (
                                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--ok-moss)]" />
                                )}
                                <div className="flex items-baseline gap-1">
                                  <span className="font-jp text-lg sm:text-xl font-medium leading-none">
                                    {cell.char}
                                  </span>
                                  <span className="font-jp text-xs text-[var(--ink-muted)] leading-none">
                                    {cell.katakana}
                                  </span>
                                </div>
                                <span className="font-ipa text-[11px] text-[var(--ink-tertiary)] mt-1">
                                  {cell.romaji.split(' ')[0]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Yōon Combo Grid + Special Sounds Guide */}
              {chartMode === 'yoon' && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="grid grid-cols-[68px_repeat(3,minmax(0,1fr))] sm:grid-cols-[88px_repeat(3,minmax(0,1fr))] gap-1.5 sm:gap-2 items-center">
                      <div />
                      {(['ゃ · ya', 'ゅ · yu', 'ょ · yo'] as const).map((h) => (
                        <div
                          key={h}
                          className="text-center font-ipa text-xs font-medium text-[var(--ink-muted)]"
                        >
                          {h}
                        </div>
                      ))}
                    </div>

                    {YOON_ROWS.map((row) => (
                      <div
                        key={row.rowKey}
                        className="grid grid-cols-[68px_repeat(3,minmax(0,1fr))] sm:grid-cols-[88px_repeat(3,minmax(0,1fr))] gap-1.5 sm:gap-2 items-stretch"
                      >
                        <div className="flex items-center text-[11px] sm:text-xs font-medium text-[var(--ink-secondary)]">
                          {row.rowLabel}
                        </div>
                        {row.cells.map((cell) => {
                          const isSelected = selectedInspect.char === cell.char;
                          const isMastered = masteredSet.has(cell.char);
                          return (
                            <button
                              key={cell.char}
                              type="button"
                              onClick={() => handleSelectInspect(yoonToInspect(cell))}
                              aria-pressed={isSelected}
                              className={`kb-press relative py-2 px-1.5 rounded-[var(--radius-control)] border flex flex-col items-center justify-center cursor-pointer select-none ${
                                isSelected
                                  ? 'bg-[var(--jp-soft)] border-[var(--jp-jade)] text-[var(--jp-jade)] ring-2 ring-[var(--jp-border)]'
                                  : 'bg-[var(--paper-surface)] border-[var(--rule-subtle)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] hover:border-[var(--rule-strong)]'
                              }`}
                            >
                              {isMastered && (
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--ok-moss)]" />
                              )}
                              <div className="flex items-baseline gap-1.5">
                                <span className="font-jp text-base sm:text-lg font-medium leading-none">
                                  {cell.char}
                                </span>
                                <span className="font-jp text-xs text-[var(--ink-muted)] leading-none">
                                  {cell.katakana}
                                </span>
                              </div>
                              <span className="font-ipa text-[11px] text-[var(--ink-tertiary)] mt-1">
                                {cell.romaji}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Special Sounds Reference: small ゃゅょ, small っ, long vowels */}
                  <div className="pt-4 border-t border-[var(--rule-subtle)] space-y-3">
                    <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                      3 Quy tắc phát âm đặc biệt dễ nghe nhầm
                    </h3>
                    <div className="space-y-2.5">
                      {SPECIAL_SOUNDS_NOTES.map((note) => (
                        <div key={note.id} className="kb-inset p-3.5 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[var(--ink-primary)]">
                              {note.title}
                            </span>
                            <span className="font-jp text-xs font-medium px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--jp-soft)] text-[var(--jp-jade)] border border-[var(--jp-border)]">
                              {note.symbol}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                            {note.summaryVi}
                          </p>
                          <p className="text-xs text-[var(--vi-anchor)] leading-relaxed">
                            {note.ruleVi}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-[var(--radius-control)] bg-[var(--paper-surface)] border border-[var(--rule-subtle)]">
                              <div className="min-w-0">
                                <div className="font-jp text-sm font-semibold text-[var(--ink-primary)]">
                                  {note.contrastPair.shortJp}
                                </div>
                                <div className="text-[11px] text-[var(--ink-tertiary)]">
                                  <span className="font-ipa">{note.contrastPair.shortRomaji}</span> · {note.contrastPair.shortVi}
                                </div>
                              </div>
                              <AudioButton text={note.contrastPair.shortJp} lang="ja" variant="jade" />
                            </div>
                            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-[var(--radius-control)] bg-[var(--paper-surface)] border border-[var(--rule-subtle)]">
                              <div className="min-w-0">
                                <div className="font-jp text-sm font-semibold text-[var(--ink-primary)]">
                                  {note.contrastPair.longJp}
                                </div>
                                <div className="text-[11px] text-[var(--ink-tertiary)]">
                                  <span className="font-ipa">{note.contrastPair.longRomaji}</span> · {note.contrastPair.longVi}
                                </div>
                              </div>
                              <AudioButton text={note.contrastPair.longJp} lang="ja" variant="jade" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: Study & Drawing Workbench */}
            <aside className="kb-card p-5 space-y-5 lg:sticky lg:top-6 min-w-0">
              {/* Top Glyph Spotlight */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--rule-subtle)]">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 h-20 rounded-[var(--radius-card)] bg-[var(--jp-soft)] border border-[var(--jp-border)] flex items-center justify-center shrink-0">
                    <span className="font-jp text-4xl sm:text-5xl font-medium text-[var(--jp-jade)] leading-none">
                      {selectedInspect.char}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <span className="inline-block text-xs font-medium text-[var(--ink-tertiary)]">
                      {selectedInspect.badgeLabel}
                    </span>
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <span className="font-ipa text-2xl font-semibold text-[var(--ink-primary)]">
                        {selectedInspect.romaji}
                      </span>
                      {selectedInspect.strokeCount && (
                        <span className="text-xs text-[var(--ink-tertiary)] tabular-nums">
                          {selectedInspect.strokeCount} nét
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--vi-anchor)] font-medium">
                      Âm Việt gần giống: {selectedInspect.viSound}
                    </p>
                  </div>
                </div>
              </div>

              {/* Audio & Counterpart Row */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <AudioButton
                  text={selectedInspect.char}
                  lang="ja"
                  label="Nghe âm chuẩn"
                  showSlow
                  size="md"
                  variant="jade"
                />

                {selectedInspect.pairChar && (
                  <button
                    type="button"
                    onClick={handleJumpToPairChar}
                    title={`Chuyển sang tập chữ ${selectedInspect.pairChar}`}
                    className="kb-press kb-inset h-10 px-3 flex items-center gap-2 hover:border-[var(--jp-border)] cursor-pointer select-none"
                  >
                    <span className="text-xs text-[var(--ink-tertiary)]">
                      {selectedInspect.pairLabel}:
                    </span>
                    <span className="font-jp text-lg font-semibold text-[var(--jp-jade)]">
                      {selectedInspect.pairChar}
                    </span>
                  </button>
                )}
              </div>

              {/* Visual Mnemonic */}
              <div className="kb-inset p-3.5 flex items-start gap-2.5">
                <Lightbulb
                  className="w-4 h-4 text-[var(--vi-anchor)] shrink-0 mt-0.5"
                  strokeWidth={1.85}
                />
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-[var(--ink-primary)]">
                    Mẹo nhớ bằng hình ảnh
                  </p>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {selectedInspect.mnemonicVi}
                  </p>
                </div>
              </div>

              {/* Interactive Genkō Yōshi Writing Canvas */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                    Tập viết trên giấy ô ly
                  </h3>
                  <span className="text-xs text-[var(--ink-tertiary)]">
                    Chuột hoặc chạm màn hình
                  </span>
                </div>
                <div className="kb-inset p-4">
                  <KanaCanvas guideChar={selectedInspect.char} showGuide size={220} />
                </div>
              </div>

              {/* Example Word */}
              <div className="pt-4 border-t border-[var(--rule-subtle)] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--ink-tertiary)]">
                    Từ ví dụ thực tế
                  </span>
                  <button
                    type="button"
                    onClick={() => onTryInTranslator(selectedInspect.exampleWord)}
                    className="kb-press text-xs font-medium text-[var(--indigo-seal)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Phân tích trong Dịch</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                  </button>
                </div>

                <div className="kb-inset p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-jp text-lg font-semibold text-[var(--ink-primary)]">
                      {selectedInspect.exampleWord}
                    </div>
                    <div className="text-xs text-[var(--ink-secondary)] mt-0.5">
                      <span className="font-ipa text-[var(--jp-jade)]">
                        {selectedInspect.exampleReading}
                      </span>{' '}
                      — {selectedInspect.exampleVi}
                    </div>
                  </div>
                  <AudioButton
                    text={selectedInspect.exampleWord}
                    lang="ja"
                    showSlow
                    variant="jade"
                  />
                </div>
              </div>

              {/* Mastered + Save SRS Action Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onToggleMasteredKana(selectedInspect.char)}
                  className={`kb-press h-10 px-3.5 rounded-[var(--radius-control)] border text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer select-none ${
                    isSelectedKanaMastered
                      ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                      : 'bg-[var(--jp-jade)] text-[var(--paper-surface)] border-transparent hover:bg-[var(--jp-jade-hover)]'
                  }`}
                >
                  <Check className="w-4 h-4" strokeWidth={2} />
                  <span>
                    {isSelectedKanaMastered ? 'Đã thuộc chữ này' : 'Đánh dấu đã thuộc'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveKanaCard(selectedInspect)}
                  disabled={isSelectedKanaSaved}
                  className={`kb-press h-10 px-3.5 rounded-[var(--radius-control)] border text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer select-none disabled:cursor-default ${
                    isSelectedKanaSaved
                      ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                      : 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
                  }`}
                >
                  {isSelectedKanaSaved ? (
                    <BookmarkCheck className="w-4 h-4" strokeWidth={1.85} />
                  ) : (
                    <BookmarkPlus className="w-4 h-4" strokeWidth={1.85} />
                  )}
                  <span>{isSelectedKanaSaved ? 'Đã lưu SRS' : 'Lưu vào SRS'}</span>
                </button>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: LUYỆN PHẢN XẠ KANA                                             */}
      {/* ===================================================================== */}
      {activeTab === 'quiz' && (
        <section className="max-w-3xl mx-auto space-y-5 kb-enter">
          {/* Quiz Controls & Score Bar */}
          <div className="kb-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[var(--rule-subtle)]">
              <div>
                <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                  Luyện phản xạ nhận diện Kana
                </h2>
                <p className="text-xs text-[var(--ink-tertiary)] mt-0.5">
                  Phím tắt: nhấn <span className="font-ipa">1–4</span> chọn nhanh ·{' '}
                  <span className="font-ipa">R</span> nghe lại ·{' '}
                  <span className="font-ipa">Enter</span> sang câu tiếp.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="kb-inset px-3 py-1.5 flex items-center gap-1.5 text-xs">
                  <Flame className="w-3.5 h-3.5 text-[var(--vi-anchor)]" strokeWidth={2} />
                  <span className="text-[var(--ink-tertiary)]">Chuỗi:</span>
                  <strong className="font-semibold text-[var(--ink-primary)] tabular-nums">
                    {quizStreak}
                  </strong>
                  {quizBestStreak > 0 && (
                    <span className="text-[var(--ink-muted)] tabular-nums">
                      (kỷ lục {quizBestStreak})
                    </span>
                  )}
                </div>

                <div className="kb-inset px-3 py-1.5 text-xs text-[var(--ink-secondary)] tabular-nums">
                  Đúng{' '}
                  <strong className="font-semibold text-[var(--ok-moss)]">
                    {quizScore.correct}
                  </strong>
                  /{quizScore.total}
                </div>
              </div>
            </div>

            {/* 3 Filter Groups */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Script */}
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[var(--ink-tertiary)]">
                  Bảng chữ
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-[var(--radius-control)] bg-[var(--paper-inset)]">
                  {(
                    [
                      { id: 'hiragana', label: 'Hiragana' },
                      { id: 'katakana', label: 'Katakana' },
                      { id: 'both', label: 'Cả hai' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        handleQuizConfigChange(item.id, quizScope, quizMode)
                      }
                      className={`kb-press h-9 rounded-[6px] border text-xs font-medium cursor-pointer select-none ${
                        quizScript === item.id
                          ? 'bg-[var(--paper-surface)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                          : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scope */}
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[var(--ink-tertiary)]">
                  Phạm vi luyện
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-[var(--radius-control)] bg-[var(--paper-inset)]">
                  {(
                    [
                      { id: 'starter', label: 'Hàng đầu あ–そ' },
                      { id: 'all', label: 'Toàn bộ 46 chữ' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        handleQuizConfigChange(quizScript, item.id, quizMode)
                      }
                      className={`kb-press h-9 rounded-[6px] border text-xs font-medium cursor-pointer select-none ${
                        quizScope === item.id
                          ? 'bg-[var(--paper-surface)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                          : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mode */}
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[var(--ink-tertiary)]">
                  Hình thức kiểm tra
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-[var(--radius-control)] bg-[var(--paper-inset)]">
                  {(
                    [
                      { id: 'listen-pick', label: 'Nghe chọn chữ' },
                      { id: 'see-romaji', label: 'Nhìn chọn âm' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        handleQuizConfigChange(quizScript, quizScope, item.id)
                      }
                      className={`kb-press h-9 rounded-[6px] border text-xs font-medium cursor-pointer select-none ${
                        quizMode === item.id
                          ? 'bg-[var(--paper-surface)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                          : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Active Question Stage */}
          <div className="kb-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-4">
              {quizMode === 'listen-pick' ? (
                <>
                  <p className="text-sm font-medium text-[var(--ink-secondary)]">
                    Nghe phát âm và chọn đúng mặt chữ{' '}
                    {quizQuestion.target.script === 'hiragana'
                      ? 'Hiragana'
                      : 'Katakana'}
                    :
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => speak(quizQuestion.target.char, 'ja', 0.88)}
                      className="kb-press h-12 px-5 rounded-[var(--radius-control)] bg-[var(--jp-jade)] text-[var(--paper-surface)] hover:bg-[var(--jp-jade-hover)] font-medium text-sm inline-flex items-center gap-2.5 cursor-pointer select-none"
                    >
                      <Volume2 className="w-5 h-5" strokeWidth={1.9} />
                      <span>Phát âm câu hỏi</span>
                    </button>
                    <AudioButton
                      text={quizQuestion.target.char}
                      lang="ja"
                      showSlow
                      size="md"
                      variant="jade"
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-[var(--ink-secondary)]">
                    Chữ{' '}
                    {quizQuestion.target.script === 'hiragana'
                      ? 'Hiragana'
                      : 'Katakana'}{' '}
                    này đọc là gì?
                  </p>
                  <div className="w-28 h-28 rounded-[var(--radius-sheet)] bg-[var(--jp-soft)] border border-[var(--jp-border)] flex items-center justify-center">
                    <span className="font-jp text-6xl font-medium text-[var(--jp-jade)] leading-none">
                      {quizQuestion.target.char}
                    </span>
                  </div>
                  {selectedQuizChar !== null && (
                    <AudioButton
                      text={quizQuestion.target.char}
                      lang="ja"
                      label="Nghe lại"
                      showSlow
                      variant="jade"
                    />
                  )}
                </>
              )}
            </div>

            {/* 4 Options Grid */}
            <div className="grid grid-cols-2 gap-3">
              {quizQuestion.options.map((opt, idx) => {
                const isTarget = opt.char === quizQuestion.target.char;
                const isChosen = selectedQuizChar === opt.char;
                const isRevealed = selectedQuizChar !== null;

                let stateClasses =
                  'bg-[var(--paper-surface)] border-[var(--rule-strong)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] hover:border-[var(--jp-jade)]';
                if (isRevealed) {
                  if (isTarget) {
                    stateClasses =
                      'bg-[var(--ok-soft)] border-[var(--ok-moss)] text-[var(--ok-moss)]';
                  } else if (isChosen && !isTarget) {
                    stateClasses =
                      'bg-[var(--trap-soft)] border-[var(--trap-vermilion)] text-[var(--trap-vermilion)]';
                  } else {
                    stateClasses =
                      'bg-[var(--paper-inset)] border-[var(--rule-subtle)] text-[var(--ink-muted)] opacity-65';
                  }
                }

                return (
                  <button
                    key={opt.char}
                    type="button"
                    disabled={isRevealed}
                    onClick={() => handleAnswerQuiz(opt.char)}
                    className={`kb-press relative min-h-[78px] px-4 py-3 rounded-[var(--radius-card)] border flex flex-col items-center justify-center cursor-pointer disabled:cursor-default select-none ${stateClasses}`}
                  >
                    <span className="absolute top-2 left-2.5 font-ipa text-[11px] text-[var(--ink-muted)] tabular-nums">
                      {idx + 1}
                    </span>
                    {quizMode === 'listen-pick' ? (
                      <>
                        <span className="font-jp text-3xl font-medium leading-none">
                          {opt.char}
                        </span>
                        {isRevealed && (
                          <span className="font-ipa text-xs mt-1.5 opacity-85">
                            {opt.romaji}
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        <span className="font-ipa text-xl font-semibold leading-none">
                          {opt.romaji}
                        </span>
                        {isRevealed && (
                          <span className="font-jp text-xs mt-1.5 opacity-85">
                            {opt.char} · {opt.viSound.split('(')[0].trim()}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback Panel */}
            {selectedQuizChar !== null && (
              <div
                className={`p-4 rounded-[var(--radius-control)] border space-y-3 ${
                  selectedQuizChar === quizQuestion.target.char
                    ? 'bg-[var(--ok-soft)] border-[var(--ok-border)]'
                    : 'bg-[var(--trap-soft)] border-[var(--trap-border)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {selectedQuizChar === quizQuestion.target.char ? (
                      <CheckCircle2
                        className="w-5 h-5 text-[var(--ok-moss)] shrink-0"
                        strokeWidth={2}
                      />
                    ) : (
                      <AlertTriangle
                        className="w-5 h-5 text-[var(--trap-vermilion)] shrink-0"
                        strokeWidth={2}
                      />
                    )}
                    <span
                      className={`text-sm font-semibold ${
                        selectedQuizChar === quizQuestion.target.char
                          ? 'text-[var(--ok-moss)]'
                          : 'text-[var(--trap-vermilion)]'
                      }`}
                    >
                      {selectedQuizChar === quizQuestion.target.char
                        ? `Chính xác! ${quizQuestion.target.char} đọc là "${quizQuestion.target.romaji}"`
                        : `Chưa đúng — đáp án là ${quizQuestion.target.char} (${quizQuestion.target.romaji})`}
                    </span>
                  </div>

                  <AudioButton
                    text={quizQuestion.target.char}
                    lang="ja"
                    label="Nghe lại"
                    showSlow
                    variant="jade"
                  />
                </div>

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  <strong>Mẹo nhớ:</strong> {quizQuestion.target.mnemonicVi}{' '}
                  <span className="text-[var(--ink-tertiary)]">
                    (Ví dụ:{' '}
                    <span className="font-jp font-medium text-[var(--ink-primary)]">
                      {quizQuestion.target.exampleWord}
                    </span>{' '}
                    — {quizQuestion.target.exampleVi})
                  </span>
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleSaveKanaCard(kanaToInspect(quizQuestion.target))
                      }
                      disabled={savedFronts.has(quizQuestion.target.char)}
                      className="kb-press h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] disabled:opacity-55 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {savedFronts.has(quizQuestion.target.char) ? (
                        <BookmarkCheck className="w-3.5 h-3.5 text-[var(--ok-moss)]" />
                      ) : (
                        <BookmarkPlus className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {savedFronts.has(quizQuestion.target.char)
                          ? 'Đã lưu SRS'
                          : 'Lưu chữ này vào SRS'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setQuizScore({ correct: 0, total: 0 });
                        setQuizStreak(0);
                        loadNextQuestion(quizPool, quizQuestion.target.char);
                      }}
                      className="kb-press h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-subtle)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Đặt lại điểm</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => loadNextQuestion(quizPool, quizQuestion.target.char)}
                    className="kb-press h-10 px-4 rounded-[var(--radius-control)] bg-[var(--jp-jade)] text-[var(--paper-surface)] hover:bg-[var(--jp-jade-hover)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Câu tiếp theo</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.9} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: NGỮ PHÁP SOV & TRỢ TỪ + 5 BÀI NỀN TẢNG                         */}
      {/* ===================================================================== */}
      {activeTab === 'grammar' && (
        <section className="space-y-6 kb-enter">
          {/* PART A: Visual Interactive SVO ↔ SOV Diagram */}
          <div className="kb-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[var(--rule-subtle)]">
              <div>
                <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                  Bản đồ đảo ngữ trực quan: Anh–Việt (S–V–O) sang Nhật (S–O–V)
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5">
                  Di chuột hoặc chạm vào từng khối màu để thấy vị trí Động từ và Tân ngữ đổi chỗ giữa 3 ngôn ngữ.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {SOV_BRIDGE_EXAMPLES.map((ex, idx) => {
                  const active = ex.id === activeSov.id;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => {
                        setSelectedSovId(ex.id);
                        setActiveSovLink('v');
                      }}
                      className={`kb-press h-9 px-3 rounded-[var(--radius-pill)] border text-xs font-medium cursor-pointer select-none ${
                        active
                          ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                          : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
                      }`}
                    >
                      Ví dụ {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3.5">
              {/* Row 1: English SVO */}
              <div className="kb-inset p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--indigo-seal)]">
                    Tiếng Anh · S – V – O
                  </span>
                  <AudioButton text={activeSov.enSentence} lang="en" variant="indigo" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeSov.enParts.map((part) => {
                    const highlighted = activeSovLink === part.linkId;
                    return (
                      <button
                        key={`en-${part.linkId}-${part.text}`}
                        type="button"
                        onMouseEnter={() => setActiveSovLink(part.linkId)}
                        onClick={() => setActiveSovLink(part.linkId)}
                        className={`kb-press px-3 py-2 rounded-[var(--radius-control)] text-left cursor-pointer ${getRolePillClass(
                          part.role
                        )} ${highlighted ? 'ring-2 ring-[var(--rule-focus)]' : 'opacity-85 hover:opacity-100'}`}
                      >
                        <div className="text-sm font-semibold leading-tight">
                          {part.text}
                        </div>
                        <div className="text-[11px] opacity-80 mt-0.5">
                          {part.roleLabelVi}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 2: Vietnamese SVO */}
              <div className="kb-inset p-3.5 space-y-2">
                <span className="block text-xs font-semibold text-[var(--vi-anchor)]">
                  Tiếng Việt · S – V – O (cùng trật tự động từ ở giữa với Tiếng Anh)
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {activeSov.viParts.map((part) => {
                    const highlighted = activeSovLink === part.linkId;
                    return (
                      <button
                        key={`vi-${part.linkId}-${part.text}`}
                        type="button"
                        onMouseEnter={() => setActiveSovLink(part.linkId)}
                        onClick={() => setActiveSovLink(part.linkId)}
                        className={`kb-press px-3 py-2 rounded-[var(--radius-control)] text-left cursor-pointer ${getRolePillClass(
                          part.role
                        )} ${highlighted ? 'ring-2 ring-[var(--rule-focus)]' : 'opacity-85 hover:opacity-100'}`}
                      >
                        <div className="text-sm font-semibold leading-tight">
                          {part.text}
                        </div>
                        <div className="text-[11px] opacity-80 mt-0.5">
                          {part.roleLabelVi}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 3: Japanese SOV */}
              <div className="p-3.5 rounded-[var(--radius-control)] bg-[var(--jp-soft)] border border-[var(--jp-border)] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--jp-jade)]">
                      Tiếng Nhật · S – O – V (Động từ luôn chốt cuối câu)
                    </span>
                    <span className="font-ipa text-xs text-[var(--ink-tertiary)]">
                      {activeSov.jpRomaji}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AudioButton
                      text={activeSov.jpSentence}
                      lang="ja"
                      showSlow
                      variant="jade"
                    />
                    <button
                      type="button"
                      onClick={() => onTryInTranslator(activeSov.jpSentence)}
                      className="kb-press h-9 px-2.5 rounded-[var(--radius-control)] border border-[var(--jp-border)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--jp-jade)] hover:bg-[var(--paper-hover)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Thử dịch</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeSov.jpParts.map((part, idx) => {
                    const highlighted = activeSovLink === part.linkId;
                    return (
                      <button
                        key={`jp-${part.linkId}-${idx}`}
                        type="button"
                        onMouseEnter={() => setActiveSovLink(part.linkId)}
                        onClick={() => setActiveSovLink(part.linkId)}
                        className={`kb-press px-3 py-2 rounded-[var(--radius-control)] text-left cursor-pointer ${getRolePillClass(
                          part.role
                        )} ${highlighted ? 'ring-2 ring-[var(--rule-focus)]' : 'opacity-90 hover:opacity-100'}`}
                      >
                        <div className="font-jp text-base font-semibold leading-tight">
                          {part.text}
                        </div>
                        <div className="text-[11px] opacity-85 mt-0.5">
                          {part.reading ? `${part.reading} · ` : ''}
                          {part.viGloss}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active Link Inspector + Grammar Note */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--rule-subtle)] text-sm">
              <p className="text-[var(--ink-secondary)] leading-relaxed">
                {activeSovMatchedInfo?.jp ? (
                  <>
                    <strong className="text-[var(--ink-primary)]">
                      {activeSovMatchedInfo.jp.roleLabelVi}:
                    </strong>{' '}
                    <span className="font-jp font-semibold text-[var(--jp-jade)]">
                      {activeSovMatchedInfo.jp.text}
                    </span>{' '}
                    ({activeSovMatchedInfo.jp.viGloss})
                    {activeSovMatchedInfo.en && (
                      <>
                        {' '}
                        ↔ Tiếng Anh:{' '}
                        <span className="font-medium text-[var(--indigo-seal)]">
                          {activeSovMatchedInfo.en.text}
                        </span>
                      </>
                    )}
                    .{' '}
                  </>
                ) : null}
                {activeSov.noteVi}
              </p>
            </div>
          </div>

          {/* PART B: 10 Essential Particles Explorer */}
          <div className="kb-card p-5 sm:p-6 space-y-5">
            <div className="space-y-1 pb-3 border-b border-[var(--rule-subtle)]">
              <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                10 Trợ từ xương sống của tiếng Nhật
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                Trợ từ luôn đứng ngay SAU danh từ để báo vai trò của danh từ đó trong câu. Chọn từng trợ từ để xem ví dụ và lỗi hay gặp.
              </p>
            </div>

            {/* 10 Particle Selector Buttons */}
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {JP_PARTICLES.map((p) => {
                const isSelected = p.id === activeParticle.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedParticleId(p.id)}
                    aria-pressed={isSelected}
                    className={`kb-press h-14 rounded-[var(--radius-control)] border flex flex-col items-center justify-center cursor-pointer select-none ${
                      isSelected
                        ? 'bg-[var(--jp-jade)] text-[var(--paper-surface)] border-transparent'
                        : 'bg-[var(--paper-surface)] text-[var(--ink-primary)] border-[var(--rule-strong)] hover:bg-[var(--paper-hover)]'
                    }`}
                  >
                    <span className="font-jp text-xl font-semibold leading-none">
                      {p.particle}
                    </span>
                    <span
                      className={`font-ipa text-[11px] mt-1 leading-none ${
                        isSelected ? 'text-[var(--paper-surface)] opacity-85' : 'text-[var(--ink-tertiary)]'
                      }`}
                    >
                      {p.reading}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Particle Details (NO nested cards — clean spacing + inset blocks) */}
            <div className="pt-2 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-14 h-14 rounded-[var(--radius-card)] bg-[var(--jp-soft)] border border-[var(--jp-border)] flex flex-col items-center justify-center shrink-0">
                    <span className="font-jp text-2xl font-semibold text-[var(--jp-jade)] leading-none">
                      {activeParticle.particle}
                    </span>
                    <span className="font-ipa text-[11px] text-[var(--jp-jade)] mt-0.5">
                      {activeParticle.reading}
                    </span>
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                      {activeParticle.roleVi}
                    </h3>
                    <span className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--indigo-soft)] text-[var(--indigo-seal)] border border-[var(--indigo-border)]">
                      Tương đương tiếng Anh: {activeParticle.enEquivalent}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSaveFlashcard({
                      type: 'jp',
                      front: `Trợ từ ${activeParticle.particle} (${activeParticle.reading})`,
                      frontReading: activeParticle.reading,
                      frontLang: 'ja',
                      backVi: activeParticle.roleVi,
                      backSub: `EN: ${activeParticle.enEquivalent}`,
                      nuanceNote: activeParticle.commonMistakeVi,
                      exampleJp: `${activeParticle.examples[0].jp} — ${activeParticle.examples[0].vi}`,
                      exampleEn: activeParticle.examples[0].en,
                      source: 'Tiếng Nhật Từ Số 0 · Trợ từ',
                    })
                  }
                  disabled={savedFronts.has(
                    `Trợ từ ${activeParticle.particle} (${activeParticle.reading})`
                  )}
                  className="kb-press h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] disabled:opacity-55 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {savedFronts.has(
                    `Trợ từ ${activeParticle.particle} (${activeParticle.reading})`
                  ) ? (
                    <BookmarkCheck className="w-3.5 h-3.5 text-[var(--ok-moss)]" />
                  ) : (
                    <BookmarkPlus className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {savedFronts.has(
                      `Trợ từ ${activeParticle.particle} (${activeParticle.reading})`
                    )
                      ? 'Đã lưu SRS'
                      : 'Lưu trợ từ vào SRS'}
                  </span>
                </button>
              </div>

              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {activeParticle.summaryVi}
              </p>

              {/* 2 Beginner Examples */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeParticle.examples.map((ex, i) => (
                  <div key={i} className="kb-inset p-4 space-y-2.5 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="text-lg font-medium text-[var(--ink-primary)]">
                        <FuriganaText segments={ex.furigana} />
                      </div>
                      <p className="font-ipa text-xs text-[var(--jp-jade)]">
                        {ex.romaji}
                      </p>
                      <p className="text-sm font-medium text-[var(--ink-primary)]">
                        {ex.vi}
                      </p>
                      <p className="text-xs text-[var(--indigo-seal)]">
                        {ex.en}
                      </p>
                      <p className="text-xs text-[var(--ink-tertiary)] pt-1 border-t border-[var(--rule-subtle)]">
                        {ex.highlightNote}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <AudioButton text={ex.jp} lang="ja" showSlow variant="jade" />
                      <button
                        type="button"
                        onClick={() => onTryInTranslator(ex.jp)}
                        className="kb-press text-xs font-medium text-[var(--indigo-seal)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Phân tích</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Common Mistake Warning (Full border, NO border-l-4) */}
              <div className="p-3.5 rounded-[var(--radius-control)] bg-[var(--trap-soft)] border border-[var(--trap-border)] flex items-start gap-2.5">
                <AlertTriangle
                  className="w-4 h-4 text-[var(--trap-vermilion)] shrink-0 mt-0.5"
                  strokeWidth={1.9}
                />
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-[var(--trap-vermilion)]">
                    Lỗi người mới hay nhầm
                  </p>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {activeParticle.commonMistakeVi}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* PART C: 5 Beginner Foundation Lessons + Interactive 3-Question Mini-Quiz */}
          <div className="kb-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-[var(--rule-subtle)]">
              <div>
                <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                  5 Bài học nền tảng cho người bắt đầu từ số 0
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5">
                  Đọc lần lượt từng bài ngắn 4–5 phút và làm 3 câu kiểm tra nhanh ngay cuối bài.
                </p>
              </div>
              <span className="text-xs font-medium text-[var(--ink-tertiary)] tabular-nums">
                Đã hoàn thành {completedLessonSet.size}/{JP_FOUNDATION_LESSONS.length} bài
              </span>
            </div>

            {/* Ordered Lesson Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {JP_FOUNDATION_LESSONS.map((lesson) => {
                const isSelected = lesson.id === activeLesson.id;
                const isDone = completedLessonSet.has(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLessonId(lesson.id)}
                    aria-pressed={isSelected}
                    className={`kb-press p-3 rounded-[var(--radius-control)] border text-left flex flex-col justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--jp-soft)] border-[var(--jp-jade)] text-[var(--ink-primary)]'
                        : 'bg-[var(--paper-surface)] border-[var(--rule-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          isSelected
                            ? 'text-[var(--jp-jade)]'
                            : 'text-[var(--ink-tertiary)]'
                        }`}
                      >
                        Bài {lesson.stepNumber}
                      </span>
                      {isDone && (
                        <CheckCircle2
                          className="w-4 h-4 text-[var(--ok-moss)] shrink-0"
                          strokeWidth={2}
                        />
                      )}
                    </div>
                    <span className="text-xs font-medium leading-snug line-clamp-2 text-[var(--ink-primary)]">
                      {lesson.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Lesson Reading Content */}
            <div className="pt-2 space-y-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xl font-semibold text-[var(--ink-primary)]">
                    Bài {activeLesson.stepNumber}: {activeLesson.title}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-tertiary)] tabular-nums">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.8} />
                    ~{activeLesson.estimatedMinutes} phút
                  </span>
                </div>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {activeLesson.subtitleVi}
                </p>
                <div className="kb-inset px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
                  <strong className="text-[var(--jp-jade)]">Mục tiêu bài học:</strong>{' '}
                  {activeLesson.goalVi}
                </div>
              </div>

              {/* Lesson Sections */}
              <div className="space-y-5">
                {activeLesson.sections.map((sec, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 pt-4 first:pt-0 border-t first:border-t-0 border-[var(--rule-subtle)]"
                  >
                    <h4 className="text-base font-semibold text-[var(--ink-primary)]">
                      {sec.heading}
                    </h4>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-[72ch]">
                      {sec.bodyVi}
                    </p>

                    {sec.formula && (
                      <div className="p-3.5 rounded-[var(--radius-control)] bg-[var(--jp-soft)] border border-[var(--jp-border)] font-jp text-sm font-semibold text-[var(--jp-jade)]">
                        {sec.formula}
                      </div>
                    )}

                    {sec.bullets && (
                      <ul className="space-y-2 pl-4 list-disc text-sm text-[var(--ink-secondary)] leading-relaxed max-w-[72ch]">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}

                    {sec.examples && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        {sec.examples.map((ex, eIdx) => (
                          <div
                            key={eIdx}
                            className="kb-inset p-3.5 flex items-start justify-between gap-3"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="text-base font-medium text-[var(--ink-primary)]">
                                <FuriganaText segments={ex.furigana} />
                              </div>
                              <div className="font-ipa text-xs text-[var(--jp-jade)]">
                                {ex.romaji}
                              </div>
                              <div className="text-xs font-medium text-[var(--ink-secondary)]">
                                {ex.vi}
                              </div>
                              {ex.en && (
                                <div className="text-xs text-[var(--indigo-seal)]">
                                  {ex.en}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <AudioButton
                                text={ex.audioText ?? ex.jp}
                                lang="ja"
                                label={ex.contrastAudioText ? ex.audioText : undefined}
                                variant="jade"
                              />
                              {ex.contrastAudioText && (
                                <AudioButton
                                  text={ex.contrastAudioText}
                                  lang="ja"
                                  label={ex.contrastLabel ?? ex.contrastAudioText}
                                  variant="jade"
                                />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Key Takeaway */}
              <div className="p-4 rounded-[var(--radius-control)] bg-[var(--vi-soft)] border border-[var(--vi-border)] flex items-start gap-2.5">
                <Lightbulb
                  className="w-4 h-4 text-[var(--vi-anchor)] shrink-0 mt-0.5"
                  strokeWidth={1.9}
                />
                <p className="text-sm text-[var(--ink-primary)] leading-relaxed">
                  <strong className="text-[var(--vi-anchor)]">Ghi nhớ cốt lõi:</strong>{' '}
                  {activeLesson.takeawayVi}
                </p>
              </div>

              {/* Interactive 3-Question Check Quiz */}
              <div className="pt-4 border-t border-[var(--rule-subtle)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-semibold text-[var(--ink-primary)]">
                    Kiểm tra nhanh 3 câu
                  </h4>
                  <span className="text-xs font-medium text-[var(--ink-tertiary)] tabular-nums">
                    Đúng {activeLessonCorrectCount}/{activeLesson.quiz.length}
                    {activeLessonAnsweredCount > 0 &&
                      ` (đã chọn ${activeLessonAnsweredCount}/3)`}
                  </span>
                </div>

                <div className="space-y-4">
                  {activeLesson.quiz.map((q, qIdx) => {
                    const picked = lessonAnswers[q.id];
                    const isAnswered = picked !== undefined;
                    const isRight = picked === q.correctIndex;

                    return (
                      <div key={q.id} className="kb-inset p-4 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="text-sm font-medium text-[var(--ink-primary)] leading-relaxed">
                            <span className="tabular-nums font-semibold text-[var(--jp-jade)]">
                              Câu {qIdx + 1}.
                            </span>{' '}
                            {q.questionVi}
                          </p>
                          {q.jpPrompt && (
                            <AudioButton
                              text={q.jpPrompt}
                              lang="ja"
                              variant="jade"
                            />
                          )}
                        </div>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const chosenHere = picked === optIdx;
                            const correctHere = optIdx === q.correctIndex;
                            let cls =
                              'bg-[var(--paper-surface)] border-[var(--rule-strong)] text-[var(--ink-primary)] hover:bg-[var(--paper-hover)]';

                            if (isAnswered) {
                              if (correctHere) {
                                cls =
                                  'bg-[var(--ok-soft)] border-[var(--ok-moss)] text-[var(--ok-moss)] font-medium';
                              } else if (chosenHere && !correctHere) {
                                cls =
                                  'bg-[var(--trap-soft)] border-[var(--trap-vermilion)] text-[var(--trap-vermilion)]';
                              } else {
                                cls =
                                  'bg-[var(--paper-surface)] border-[var(--rule-subtle)] text-[var(--ink-muted)] opacity-70';
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() =>
                                  setLessonAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: optIdx,
                                  }))
                                }
                                className={`kb-press w-full min-h-10 px-3.5 py-2 rounded-[var(--radius-control)] border text-left text-sm cursor-pointer ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {isAnswered && (
                          <div
                            className={`p-3 rounded-[var(--radius-control)] border text-xs leading-relaxed ${
                              isRight
                                ? 'bg-[var(--ok-soft)] border-[var(--ok-border)] text-[var(--ink-primary)]'
                                : 'bg-[var(--trap-soft)] border-[var(--trap-border)] text-[var(--ink-primary)]'
                            }`}
                          >
                            <strong
                              className={
                                isRight
                                  ? 'text-[var(--ok-moss)]'
                                  : 'text-[var(--trap-vermilion)]'
                              }
                            >
                              {isRight ? 'Chính xác! ' : 'Giải thích: '}
                            </strong>
                            {q.explanationVi}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Mark Lesson Complete Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onToggleLessonComplete(activeLesson.id)}
                    className={`kb-press h-10 px-4 rounded-[var(--radius-control)] border text-sm font-medium inline-flex items-center gap-2 cursor-pointer select-none ${
                      completedLessonSet.has(activeLesson.id)
                        ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                        : 'bg-[var(--jp-jade)] text-[var(--paper-surface)] border-transparent hover:bg-[var(--jp-jade-hover)]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
                    <span>
                      {completedLessonSet.has(activeLesson.id)
                        ? 'Đã hoàn thành bài này'
                        : 'Đánh dấu hoàn thành bài'}
                    </span>
                  </button>

                  {activeLesson.stepNumber < JP_FOUNDATION_LESSONS.length && (
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedLessonId(
                          JP_FOUNDATION_LESSONS[activeLesson.stepNumber].id
                        )
                      }
                      className="kb-press h-10 px-3.5 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--paper-hover)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Sang Bài {activeLesson.stepNumber + 1}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: 24 KANJI MỞ ĐẦU (CẦU NỐI HÁN-VIỆT)                             */}
      {/* ===================================================================== */}
      {activeTab === 'kanji' && (
        <section className="space-y-5 kb-enter">
          {/* Category Filter + Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {kanjiCategories.map((cat) => {
                const active = kanjiCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setKanjiCategory(cat)}
                    className={`kb-press h-9 px-3 rounded-[var(--radius-pill)] border text-xs font-medium cursor-pointer select-none ${
                      active
                        ? 'bg-[var(--jp-soft)] text-[var(--jp-jade)] border-[var(--jp-border)]'
                        : 'bg-[var(--paper-surface)] text-[var(--ink-secondary)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)]'
                    }`}
                  >
                    {cat === 'all' ? 'Tất cả (24)' : cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64">
              <Search
                className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.8}
              />
              <input
                type="search"
                value={kanjiQuery}
                onChange={(e) => setKanjiQuery(e.target.value)}
                placeholder="Tìm theo Hán-Việt, nghĩa..."
                aria-label="Tìm trong 24 chữ Kanji mở đầu"
                className="kb-inset w-full h-9 pl-9 pr-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.95fr)] gap-5 items-start">
            {/* LEFT: 24 Starter Kanji Grid */}
            <div className="kb-card p-4 sm:p-5 space-y-4 min-w-0">
              <div className="pb-3 border-b border-[var(--rule-subtle)]">
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  24 Kanji N5 cốt lõi — Học qua cầu nối âm Hán-Việt
                </h2>
                <p className="text-xs text-[var(--ink-tertiary)] mt-0.5">
                  Người Việt đã có sẵn lợi thế cực lớn: nhìn âm Hán-Việt để nắm nghĩa ngay, rồi ghép vào câu thật có Furigana.
                </p>
              </div>

              {filteredKanji.length === 0 ? (
                <div className="kb-inset p-6 text-center space-y-2">
                  <p className="text-sm font-medium text-[var(--ink-primary)]">
                    Không tìm thấy chữ Kanji khớp với “{kanjiQuery}”.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setKanjiQuery('');
                      setKanjiCategory('all');
                    }}
                    className="kb-press h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
                  >
                    Hiển thị lại tất cả 24 chữ
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {filteredKanji.map((item) => {
                    const isSelected = selectedKanji.kanji === item.kanji;
                    const isSaved = savedFronts.has(item.kanji);
                    return (
                      <button
                        key={item.kanji}
                        type="button"
                        onClick={() => setSelectedKanji(item)}
                        aria-pressed={isSelected}
                        className={`kb-press relative p-3 rounded-[var(--radius-control)] border text-center flex flex-col items-center justify-center gap-1 cursor-pointer select-none ${
                          isSelected
                            ? 'bg-[var(--jp-soft)] border-[var(--jp-jade)] ring-2 ring-[var(--jp-border)]'
                            : 'bg-[var(--paper-surface)] border-[var(--rule-subtle)] hover:bg-[var(--paper-hover)] hover:border-[var(--rule-strong)]'
                        }`}
                      >
                        {isSaved && (
                          <span
                            title="Đã lưu vào SRS"
                            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--ok-moss)]"
                          />
                        )}
                        <span className="font-jp text-3xl font-medium text-[var(--ink-primary)] leading-none">
                          {item.kanji}
                        </span>
                        <span className="text-xs font-semibold text-[var(--vi-anchor)] mt-1">
                          {item.hanViet}
                        </span>
                        <span className="text-[11px] text-[var(--ink-tertiary)] line-clamp-1">
                          {item.meaningVi.split('·')[0].trim()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT: Kanji Inspector Workbench */}
            <aside className="kb-card p-5 space-y-5 lg:sticky lg:top-6 min-w-0">
              {/* Top Kanji Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--rule-subtle)]">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 h-20 rounded-[var(--radius-card)] bg-[var(--jp-soft)] border border-[var(--jp-border)] flex items-center justify-center shrink-0">
                    <span className="font-jp text-5xl font-medium text-[var(--jp-jade)] leading-none">
                      {selectedKanji.kanji}
                    </span>
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--vi-soft)] border border-[var(--vi-border)] text-xs font-semibold text-[var(--vi-anchor)]">
                        Hán-Việt: {selectedKanji.hanViet}
                      </span>
                      <span className="text-xs text-[var(--ink-tertiary)] tabular-nums">
                        {selectedKanji.strokeCount} nét
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--ink-primary)] leading-snug">
                      {selectedKanji.meaningVi}
                    </h3>
                    <p className="text-xs text-[var(--indigo-seal)] font-medium">
                      Tiếng Anh: {selectedKanji.enMeaning}
                    </p>
                  </div>
                </div>
              </div>

              {/* Readings (Kun'yomi & On'yomi) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="kb-inset p-3 space-y-1">
                  <span className="block text-[11px] font-medium text-[var(--ink-tertiary)]">
                    Kun’yomi (âm thuần Nhật · đứng lẻ)
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-jp text-sm font-semibold text-[var(--ink-primary)]">
                      {selectedKanji.kunyomi}
                    </span>
                    <AudioButton
                      text={selectedKanji.kunyomi.split('/')[0].replace(/[()-]/g, '').trim()}
                      lang="ja"
                      variant="jade"
                    />
                  </div>
                </div>

                <div className="kb-inset p-3 space-y-1">
                  <span className="block text-[11px] font-medium text-[var(--ink-tertiary)]">
                    On’yomi (âm Hán-Nhật · từ ghép)
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-jp text-sm font-semibold text-[var(--ink-primary)]">
                      {selectedKanji.onyomi}
                    </span>
                    <AudioButton
                      text={selectedKanji.onyomi.split('/')[0].trim()}
                      lang="ja"
                      variant="jade"
                    />
                  </div>
                </div>
              </div>

              {/* Visual Mnemonic */}
              <div className="kb-inset p-3.5 flex items-start gap-2.5">
                <Lightbulb
                  className="w-4 h-4 text-[var(--vi-anchor)] shrink-0 mt-0.5"
                  strokeWidth={1.85}
                />
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-[var(--ink-primary)]">
                    Gợi nhớ hình chữ
                  </p>
                  <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {selectedKanji.mnemonicVi}
                  </p>
                </div>
              </div>

              {/* Optional Writing Practice Drawer */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowKanjiPad((v) => !v)}
                  className="kb-press h-9 px-3 rounded-[var(--radius-control)] border border-[var(--rule-strong)] bg-[var(--paper-surface)] text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--paper-hover)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {showKanjiPad ? (
                    <Eye className="w-3.5 h-3.5 text-[var(--jp-jade)]" />
                  ) : (
                    <PenTool className="w-3.5 h-3.5 text-[var(--jp-jade)]" />
                  )}
                  <span>
                    {showKanjiPad
                      ? 'Ẩn ô tập viết chữ Kanji'
                      : `Mở ô tập viết chữ ${selectedKanji.kanji}`}
                  </span>
                </button>

                {showKanjiPad && (
                  <div className="kb-inset p-3.5">
                    <KanaCanvas guideChar={selectedKanji.kanji} showGuide size={196} />
                  </div>
                )}
              </div>

              {/* 2 Real Examples with Furigana & Audio */}
              <div className="pt-4 border-t border-[var(--rule-subtle)] space-y-3">
                <h4 className="text-xs font-semibold text-[var(--ink-tertiary)]">
                  Câu ví dụ kèm Furigana
                </h4>
                <div className="space-y-2.5">
                  {selectedKanji.examples.map((ex, idx) => (
                    <div key={idx} className="kb-inset p-3.5 space-y-2">
                      <div className="text-base font-medium text-[var(--ink-primary)]">
                        <FuriganaText segments={ex.furigana} />
                      </div>
                      <p className="font-ipa text-xs text-[var(--jp-jade)]">
                        {ex.romaji}
                      </p>
                      <p className="text-sm text-[var(--ink-primary)] font-medium">
                        {ex.vi}
                      </p>
                      <p className="text-xs text-[var(--indigo-seal)]">{ex.en}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <AudioButton
                          text={ex.jp}
                          lang="ja"
                          showSlow
                          variant="jade"
                        />
                        <button
                          type="button"
                          onClick={() => onTryInTranslator(ex.jp)}
                          className="kb-press text-xs font-medium text-[var(--indigo-seal)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Phân tích trong Dịch</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Save Kanji to SRS */}
              <button
                type="button"
                onClick={() => handleSaveKanjiCard(selectedKanji)}
                disabled={isSelectedKanjiSaved}
                className={`kb-press w-full h-10 px-4 rounded-[var(--radius-control)] border text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer select-none disabled:cursor-default ${
                  isSelectedKanjiSaved
                    ? 'bg-[var(--ok-soft)] text-[var(--ok-moss)] border-[var(--ok-border)]'
                    : 'bg-[var(--jp-jade)] text-[var(--paper-surface)] border-transparent hover:bg-[var(--jp-jade-hover)]'
                }`}
              >
                {isSelectedKanjiSaved ? (
                  <BookmarkCheck className="w-4 h-4" strokeWidth={1.9} />
                ) : (
                  <BookmarkPlus className="w-4 h-4" strokeWidth={1.9} />
                )}
                <span>
                  {isSelectedKanjiSaved
                    ? `Đã lưu chữ ${selectedKanji.kanji} vào thẻ SRS`
                    : `Lưu chữ ${selectedKanji.kanji} (${selectedKanji.hanViet}) vào SRS`}
                </span>
              </button>
            </aside>
          </div>
        </section>
      )}
    </div>
  );
}

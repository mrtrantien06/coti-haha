import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  CopyCheck,
  Lightbulb,
  List,
  RotateCcw,
  SquareStack,
  X,
} from 'lucide-react';
import {
  JPD113_EXAMS,
  JPD113_STATS,
  type Jpd113Exam,
  type Jpd113ExamQuestion,
} from '../data/jpd113ExamBank';
import { SpringTabs } from '../ui/SpringTabs';
import '../styles/exambank.css';

const STORAGE_KEY = 'coti.jpd113.exambank.v1';
const TERM_ORDER: readonly Jpd113Exam['term'][] = ['FA26', 'SU26', 'SP26'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
const JP_CHAR_RE = /[\u3040-\u30ff\u4e00-\u9faf]/;

type ViewMode = 'single' | 'list';

interface StoredState {
  selectedExamIds: string[];
  dedupe: boolean;
  viewMode: ViewMode;
  answers: Record<string, number>;
}

const ALL_EXAM_IDS = JPD113_EXAMS.map((e) => e.id);
const VALID_EXAM_ID_SET = new Set(ALL_EXAM_IDS);
const FE_EXAM_IDS = JPD113_EXAMS.filter((e) => e.kind === 'FE').map((e) => e.id);
const RE_EXAM_IDS = JPD113_EXAMS.filter((e) => e.kind === 'RE').map((e) => e.id);

const VIEW_MODE_OPTIONS = [
  { id: 'single' as const, label: 'Làm từng câu', icon: <SquareStack aria-hidden /> },
  { id: 'list' as const, label: 'Danh sách đầy đủ', icon: <List aria-hidden /> },
];

function loadState(): StoredState {
  const fallback: StoredState = {
    selectedExamIds: ALL_EXAM_IDS,
    dedupe: false,
    viewMode: 'single',
    answers: {},
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    const selectedExamIds = Array.isArray(parsed.selectedExamIds)
      ? parsed.selectedExamIds.filter(
          (id): id is string => typeof id === 'string' && VALID_EXAM_ID_SET.has(id)
        )
      : ALL_EXAM_IDS;
    const dedupe = typeof parsed.dedupe === 'boolean' ? parsed.dedupe : false;
    const viewMode: ViewMode = parsed.viewMode === 'list' ? 'list' : 'single';
    const answers: Record<string, number> = {};
    if (parsed.answers && typeof parsed.answers === 'object' && !Array.isArray(parsed.answers)) {
      for (const [k, v] of Object.entries(parsed.answers)) {
        if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 10) {
          answers[k] = v;
        }
      }
    }
    return { selectedExamIds, dedupe, viewMode, answers };
  } catch {
    return fallback;
  }
}

function sameIdSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((id) => setA.has(id));
}

function hasJapanese(text: string): boolean {
  return JP_CHAR_RE.test(text);
}

interface QuestionCardProps {
  q: Jpd113ExamQuestion;
  displayIndex: number;
  displayTotal: number;
  showTotalInHeading?: boolean;
  answer?: number;
  duplicateOf?: string;
  onSelect: (questionId: string, optionIndex: number) => void;
}

function QuestionCard({
  q,
  displayIndex,
  displayTotal,
  showTotalInHeading = false,
  answer,
  duplicateOf,
  onSelect,
}: QuestionCardProps) {
  const answered = answer !== undefined;
  const isCorrect = answered && answer === q.correctIndex;
  const optCount = q.options.length;

  return (
    <article className="eb-qcard" aria-label={`Câu ${displayIndex}: ${q.sourceExam}`}>
      <header className="eb-qcard__head">
        <div className="eb-qcard__meta">
          <span className="eb-qnum">
            Câu {displayIndex}
            {showTotalInHeading && <span className="eb-qnum__total"> / {displayTotal}</span>}
          </span>
          <span className="eb-source-badge">{q.sourceExam}</span>
          {duplicateOf && (
            <span className="eb-dup-badge" title={`Trùng 100% với ${duplicateOf}`}>
              <CopyCheck aria-hidden width={12} height={12} />
              Trùng đề khác
            </span>
          )}
        </div>

        {answered && (
          <span
            className={`eb-qcard__status ${isCorrect ? 'eb-qcard__status--ok' : 'eb-qcard__status--wrong'}`}
          >
            {isCorrect ? (
              <>
                <Check aria-hidden width={14} height={14} />
                Chính xác
              </>
            ) : (
              <>
                <X aria-hidden width={14} height={14} />
                Chưa đúng
              </>
            )}
          </span>
        )}
      </header>

      <p className="eb-prompt">{q.prompt}</p>

      {q.passage && (
        <div className={`eb-passage${hasJapanese(q.passage) ? ' jp' : ''}`} lang={hasJapanese(q.passage) ? 'ja' : 'vi'}>
          {q.passage}
        </div>
      )}

      {q.imageUrl && (
        <figure className="eb-figure">
          <img src={q.imageUrl} alt={q.imageAlt ?? `Hình minh họa ${q.sourceExam}`} loading="lazy" />
          {q.imageAlt && <figcaption>{q.imageAlt}</figcaption>}
        </figure>
      )}

      {q.sentence && (
        <p className={`eb-sentence${hasJapanese(q.sentence) ? ' jp' : ''}`} lang={hasJapanese(q.sentence) ? 'ja' : 'vi'}>
          {q.sentence}
        </p>
      )}

      <div className="eb-options-grid" data-count={optCount} role="group" aria-label="Các lựa chọn">
        {q.options.map((opt, idx) => {
          let state: 'idle' | 'right' | 'wrong' | 'dim' = 'idle';
          if (answered) {
            if (idx === q.correctIndex) state = 'right';
            else if (idx === answer) state = 'wrong';
            else state = 'dim';
          }
          const jp = hasJapanese(opt);
          const letter = LETTERS[idx] ?? String(idx + 1);
          return (
            <button
              key={`${q.id}-opt-${idx}`}
              type="button"
              className="eb-option"
              data-state={state}
              disabled={answered}
              onClick={() => onSelect(q.id, idx)}
            >
              <span className="eb-option__mark" aria-hidden="true">
                {state === 'right' ? (
                  <Check />
                ) : state === 'wrong' ? (
                  <X />
                ) : (
                  letter
                )}
              </span>
              <span className={`eb-option__text${jp ? ' jp' : ''}`} lang={jp ? 'ja' : undefined}>
                {opt}
              </span>
            </button>
          );
        })}
      </div>

      {answered && q.explanation && (
        <div className="eb-explain" role="status">
          <Lightbulb className="eb-explain__icon" aria-hidden />
          <span>{q.explanation}</span>
        </div>
      )}
    </article>
  );
}

export function ExamBankPage() {
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState<StoredState>(loadState);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [wrongSessionIds, setWrongSessionIds] = useState<string[]>([]);
  const [wrongSessionAnswers, setWrongSessionAnswers] = useState<Record<string, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const jumpActiveRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota or private-mode errors
    }
  }, [state]);

  const selectedSet = useMemo(() => new Set(state.selectedExamIds), [state.selectedExamIds]);

  const examsByTerm = useMemo(() => {
    return TERM_ORDER.map((term) => ({
      term,
      exams: JPD113_EXAMS.filter((e) => e.term === term),
    })).filter((g) => g.exams.length > 0);
  }, []);

  // Raw ordered questions from the selected exams (preserving exact term/exam/question order)
  const rawQuestions = useMemo(() => {
    const list: Jpd113ExamQuestion[] = [];
    for (const exam of JPD113_EXAMS) {
      if (!selectedSet.has(exam.id)) continue;
      for (const q of exam.questions) {
        list.push(q);
      }
    }
    return list;
  }, [selectedSet]);

  // Duplicate analysis computed strictly across the CURRENTLY selected exams via normKey
  const { dedupedQuestions, dupInSelection, duplicateOriginMap } = useMemo(() => {
    const seen = new Map<string, string>();
    const deduped: Jpd113ExamQuestion[] = [];
    const origins = new Map<string, string>();
    let dups = 0;

    for (const q of rawQuestions) {
      const firstSource = seen.get(q.normKey);
      if (firstSource !== undefined) {
        dups += 1;
        origins.set(q.id, firstSource);
      } else {
        seen.set(q.normKey, q.sourceExam);
        deduped.push(q);
      }
    }

    return {
      dedupedQuestions: deduped,
      dupInSelection: dups,
      duplicateOriginMap: origins,
    };
  }, [rawQuestions]);

  const activeQuestions = state.dedupe ? dedupedQuestions : rawQuestions;

  const score = useMemo(() => {
    let right = 0;
    let wrong = 0;
    for (const q of activeQuestions) {
      const ans = state.answers[q.id];
      if (ans === undefined) continue;
      if (ans === q.correctIndex) right += 1;
      else wrong += 1;
    }
    return {
      right,
      wrong,
      remaining: activeQuestions.length - right - wrong,
    };
  }, [activeQuestions, state.answers]);

  const wrongQuestions = useMemo(() => {
    return activeQuestions.filter((q) => {
      const ans = state.answers[q.id];
      return ans !== undefined && ans !== q.correctIndex;
    });
  }, [activeQuestions, state.answers]);

  const wrongSessionSet = useMemo(() => new Set(wrongSessionIds), [wrongSessionIds]);
  const wrongSessionQuestions = useMemo(
    () => activeQuestions.filter((q) => wrongSessionSet.has(q.id)),
    [activeQuestions, wrongSessionSet]
  );

  const isWrongMode = onlyWrong && wrongSessionQuestions.length > 0;
  const studyQuestions = isWrongMode ? wrongSessionQuestions : activeQuestions;

  useEffect(() => {
    if (onlyWrong && wrongSessionQuestions.length === 0) {
      setOnlyWrong(false);
      setWrongSessionIds([]);
      setWrongSessionAnswers({});
    }
  }, [onlyWrong, wrongSessionQuestions.length]);

  // Clamp currentIndex safely when filtering exams or toggling dedupe
  const safeIndex =
    studyQuestions.length === 0 ? 0 : Math.min(currentIndex, studyQuestions.length - 1);

  useEffect(() => {
    if (currentIndex !== safeIndex) {
      setCurrentIndex(safeIndex);
    }
  }, [currentIndex, safeIndex]);

  useEffect(() => {
    if (state.viewMode !== 'single' || !jumpActiveRef.current) return;
    jumpActiveRef.current.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [safeIndex, state.viewMode]);

  const activeQuestion = studyQuestions[safeIndex];
  const currentAnswers = isWrongMode ? wrongSessionAnswers : state.answers;

  const handleSelectAnswer = useCallback(
    (questionId: string, optionIndex: number) => {
      if (isWrongMode) {
        setWrongSessionAnswers((prev) => {
          if (prev[questionId] !== undefined) return prev;
          return { ...prev, [questionId]: optionIndex };
        });
        setState((prev) => ({
          ...prev,
          answers: {
            ...prev.answers,
            [questionId]: optionIndex,
          },
        }));
        return;
      }

      setState((prev) => {
        if (prev.answers[questionId] !== undefined) return prev;
        return {
          ...prev,
          answers: {
            ...prev.answers,
            [questionId]: optionIndex,
          },
        };
      });
    },
    [isWrongMode]
  );

  // Keyboard shortcuts in "Làm từng câu" mode: ArrowLeft/ArrowRight step, 1-4 answer
  useEffect(() => {
    if (state.viewMode !== 'single' || studyQuestions.length === 0) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea, select, [contenteditable="true"]')) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIndex((i) => Math.max(0, i - 1));
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIndex((i) => Math.min(studyQuestions.length - 1, i + 1));
        return;
      }
      if (e.key >= '1' && e.key <= '4' && activeQuestion) {
        const idx = Number(e.key) - 1;
        if (idx < activeQuestion.options.length && currentAnswers[activeQuestion.id] === undefined) {
          e.preventDefault();
          handleSelectAnswer(activeQuestion.id, idx);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.viewMode, studyQuestions.length, activeQuestion, currentAnswers, handleSelectAnswer]);

  const allSelected = sameIdSet(state.selectedExamIds, ALL_EXAM_IDS);
  const onlyFeSelected = FE_EXAM_IDS.length > 0 && sameIdSet(state.selectedExamIds, FE_EXAM_IDS);
  const onlyReSelected = RE_EXAM_IDS.length > 0 && sameIdSet(state.selectedExamIds, RE_EXAM_IDS);

  const exitWrongMode = () => {
    setOnlyWrong(false);
    setWrongSessionIds([]);
    setWrongSessionAnswers({});
  };

  const setSelectedExams = (ids: string[]) => {
    exitWrongMode();
    setCurrentIndex(0);
    setState((prev) => ({ ...prev, selectedExamIds: ids }));
  };

  const toggleExam = (examId: string) => {
    exitWrongMode();
    setState((prev) => {
      const exists = prev.selectedExamIds.includes(examId);
      const nextIds = exists
        ? prev.selectedExamIds.filter((id) => id !== examId)
        : ALL_EXAM_IDS.filter((id) => id === examId || prev.selectedExamIds.includes(id));
      return { ...prev, selectedExamIds: nextIds };
    });
  };

  const toggleDedupe = () => {
    setCurrentIndex(0);
    setState((prev) => ({ ...prev, dedupe: !prev.dedupe }));
  };

  const setViewMode = (viewMode: ViewMode) => {
    setState((prev) => ({ ...prev, viewMode }));
  };

  const handleReset = () => {
    const idsToClear = new Set(studyQuestions.map((q) => q.id));
    setState((prev) => {
      const nextAnswers: Record<string, number> = {};
      for (const [k, v] of Object.entries(prev.answers)) {
        if (!idsToClear.has(k)) nextAnswers[k] = v;
      }
      return { ...prev, answers: nextAnswers };
    });
    exitWrongMode();
    setCurrentIndex(0);
  };

  const handleToggleWrongMode = () => {
    if (isWrongMode) {
      exitWrongMode();
      setCurrentIndex(0);
      return;
    }
    setWrongSessionIds(wrongQuestions.map((q) => q.id));
    setWrongSessionAnswers({});
    setOnlyWrong(true);
    setCurrentIndex(0);
  };

  const totalForPct = activeQuestions.length || 1;
  const rightPct = (score.right / totalForPct) * 100;
  const wrongPct = (score.wrong / totalForPct) * 100;

  return (
    <div className="eb-page">
      {/* Compact Editorial Header */}
      <header className="eb-head">
        <div className="eb-head__copy">
          <h1 className="page-title">
            Kho đề <em>JPD113</em>
          </h1>
          <p className="page-sub">
            Tổng hợp đầy đủ 13 đề thi thật 2026 theo đúng thứ tự gốc. Chọn đề muốn ôn và bật lọc câu trùng khi cần.
          </p>
        </div>

        <div className="eb-head__stats" aria-label="Thống kê kho đề">
          <span className="eb-head__stat">
            <strong>{JPD113_STATS.totalExams}</strong> đề thi
          </span>
          <span className="eb-head__stat">
            <strong>{JPD113_STATS.totalQuestions}</strong> câu gốc
          </span>
          <span className="eb-head__stat">
            <strong>{JPD113_STATS.uniqueCount}</strong> câu duy nhất
          </span>
        </div>
      </header>

      {/* Top Options Panel ("Tùy chọn") — matches reference screenshot layout */}
      <section className="eb-options" aria-labelledby="eb-options-heading">
        <h2 id="eb-options-heading" className="eb-options__heading">
          Tùy chọn
        </h2>

        <div className="eb-opt-row">
          <div className="eb-opt-row__label">Đề thi</div>
          <div className="eb-opt-row__body">
            <div className="eb-filter-bar" role="group" aria-label="Lọc nhanh theo loại đề">
              <button
                type="button"
                className="eb-chip"
                data-selected={allSelected}
                aria-pressed={allSelected}
                onClick={() => setSelectedExams(ALL_EXAM_IDS)}
              >
                {allSelected && <Check className="eb-chip__check" aria-hidden />}
                <span>Tất cả</span>
              </button>
              <button
                type="button"
                className="eb-chip"
                data-selected={onlyFeSelected}
                aria-pressed={onlyFeSelected}
                onClick={() => setSelectedExams(FE_EXAM_IDS)}
              >
                {onlyFeSelected && <Check className="eb-chip__check" aria-hidden />}
                <span>Chỉ FE</span>
              </button>
              <button
                type="button"
                className="eb-chip"
                data-selected={onlyReSelected}
                aria-pressed={onlyReSelected}
                onClick={() => setSelectedExams(RE_EXAM_IDS)}
              >
                {onlyReSelected && <Check className="eb-chip__check" aria-hidden />}
                <span>Chỉ RE</span>
              </button>
            </div>

            <div className="eb-terms">
              {examsByTerm.map(({ term, exams }) => (
                <div key={term} className="eb-term-row">
                  <span className="eb-term-label">{term}</span>
                  <div className="eb-exam-list">
                    {exams.map((exam) => {
                      const selected = selectedSet.has(exam.id);
                      return (
                        <button
                          key={exam.id}
                          type="button"
                          className="eb-chip"
                          data-selected={selected}
                          aria-pressed={selected}
                          title={`${exam.title} (${exam.questionCount} câu)`}
                          onClick={() => toggleExam(exam.id)}
                        >
                          {selected && <Check className="eb-chip__check" aria-hidden />}
                          <span>{exam.shortLabel}</span>
                          <span className="eb-chip__count">{exam.questionCount}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <p className="eb-selection-summary" aria-live="polite">
              {state.selectedExamIds.length === 0 ? (
                <>Chưa chọn đề nào (0 / {JPD113_STATS.totalQuestions} câu)</>
              ) : (
                <>
                  Đang ôn <strong>{activeQuestions.length}</strong> /{' '}
                  {JPD113_STATS.totalQuestions} câu
                  {state.dedupe && dupInSelection > 0 && (
                    <span className="eb-selection-summary__muted">
                      (đã bỏ {dupInSelection} câu trùng)
                    </span>
                  )}
                </>
              )}
            </p>
          </div>
        </div>

        <div className="eb-opt-row eb-opt-row--center">
          <div className="eb-opt-row__label">Bỏ câu trùng</div>
          <div className="eb-opt-row__body">
            <button
              type="button"
              className="eb-dedupe-toggle"
              role="switch"
              aria-checked={state.dedupe}
              onClick={toggleDedupe}
            >
              <span className="eb-switch" data-on={state.dedupe} aria-hidden />
              <span
                className={`eb-dedupe-note${state.dedupe && dupInSelection > 0 ? ' eb-dedupe-note--on' : ''}`}
              >
                {state.selectedExamIds.length === 0
                  ? 'Chọn ít nhất 1 đề để kiểm tra câu trùng'
                  : dupInSelection > 0
                    ? `${dupInSelection} câu trùng 100% với câu khác`
                    : '0 câu trùng trong đề đang chọn'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Study Mode Controls, Live Score & Progress */}
      <section className="eb-toolbar-wrap" aria-label="Điều khiển làm bài">
        <div className="eb-toolbar">
          <SpringTabs
            options={VIEW_MODE_OPTIONS}
            value={state.viewMode}
            onChange={setViewMode}
            ariaLabel="Chế độ xem đề thi"
            size="sm"
          />

          <div className="eb-toolbar__right">
            <div className="eb-score" aria-live="polite">
              <span className="eb-score__item eb-score__item--ok">
                Đúng <strong>{score.right}</strong>
              </span>
              <span className="eb-score__item eb-score__item--wrong">
                Sai <strong>{score.wrong}</strong>
              </span>
              <span className="eb-score__item">
                Còn <strong>{score.remaining}</strong>
              </span>
            </div>

            <div className="eb-toolbar__actions">
              {(isWrongMode || wrongQuestions.length > 0) && (
                <button
                  type="button"
                  className="btn btn--secondary btn--sm eb-btn-wrong"
                  data-active={isWrongMode}
                  onClick={handleToggleWrongMode}
                >
                  {isWrongMode
                    ? `Xem tất cả câu`
                    : `Luyện câu sai (${wrongQuestions.length})`}
                </button>
              )}

              {activeQuestions.length > 0 && (
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={handleReset}
                  disabled={score.right === 0 && score.wrong === 0 && !isWrongMode}
                >
                  <RotateCcw aria-hidden width={14} height={14} />
                  <span>Làm lại</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div
          className="eb-progress"
          role="progressbar"
          aria-label="Tiến độ trả lời"
          aria-valuemin={0}
          aria-valuemax={activeQuestions.length}
          aria-valuenow={score.right + score.wrong}
        >
          <span
            className="eb-progress__seg eb-progress__seg--ok"
            style={{ width: `${rightPct}%` }}
          />
          <span
            className="eb-progress__seg eb-progress__seg--wrong"
            style={{ width: `${wrongPct}%` }}
          />
        </div>
      </section>

      {/* Main Question Stage */}
      {studyQuestions.length === 0 ? (
        <div className="eb-empty">
          <p className="eb-empty__title">Chưa chọn đề thi nào</p>
          <p className="eb-empty__desc">
            Bấm chọn một hoặc nhiều đề ở mục Tùy chọn phía trên để bắt đầu làm bài.
          </p>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => setSelectedExams(ALL_EXAM_IDS)}
          >
            Chọn tất cả {JPD113_STATS.totalExams} đề
          </button>
        </div>
      ) : state.viewMode === 'single' && activeQuestion ? (
        <div className="eb-study-grid">
          <div className="eb-study-main">
            <motion.div
              key={`${activeQuestion.id}-${isWrongMode ? 'w' : 'a'}`}
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reduceMotion ? { duration: 0 } : { duration: 0.14, ease: [0.23, 1, 0.32, 1] }
              }
            >
              <QuestionCard
                q={activeQuestion}
                displayIndex={safeIndex + 1}
                displayTotal={studyQuestions.length}
                showTotalInHeading
                answer={currentAnswers[activeQuestion.id]}
                duplicateOf={state.dedupe ? undefined : duplicateOriginMap.get(activeQuestion.id)}
                onSelect={handleSelectAnswer}
              />
            </motion.div>

            <div className="eb-step-nav">
              <div className="eb-step-nav__btns">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={safeIndex <= 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                >
                  <ChevronLeft aria-hidden width={16} height={16} />
                  <span>Câu trước</span>
                </button>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  disabled={safeIndex >= studyQuestions.length - 1}
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(studyQuestions.length - 1, i + 1))
                  }
                >
                  <span>Câu sau</span>
                  <ChevronRight aria-hidden width={16} height={16} />
                </button>
              </div>

              <span className="eb-step-nav__hint">
                Phím <kbd className="kbd-cap">←</kbd> <kbd className="kbd-cap">→</kbd> chuyển câu,
                chọn đáp án bằng <kbd className="kbd-cap">1–4</kbd>
              </span>
            </div>
          </div>

          <aside className="eb-jump" aria-label="Bản đồ chuyển nhanh câu hỏi">
            <div className="eb-jump__head">
              <h3 className="eb-jump__title">
                {isWrongMode ? 'Danh sách câu sai' : 'Danh sách câu'}
              </h3>
              <span className="eb-jump__count">
                {safeIndex + 1} / {studyQuestions.length}
              </span>
            </div>

            <div className="eb-jump__grid">
              {studyQuestions.map((q, idx) => {
                const ans = currentAnswers[q.id];
                const qState =
                  ans === undefined ? 'idle' : ans === q.correctIndex ? 'right' : 'wrong';
                const isCurrent = idx === safeIndex;
                return (
                  <button
                    key={q.id}
                    ref={isCurrent ? jumpActiveRef : undefined}
                    type="button"
                    className="eb-jump__btn"
                    data-state={qState}
                    data-current={isCurrent}
                    aria-label={`Chuyển tới câu ${idx + 1} (${q.sourceExam})`}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => setCurrentIndex(idx)}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="eb-jump__legend">
              <span className="eb-legend-dot">Chưa làm</span>
              <span className="eb-legend-dot eb-legend-dot--ok">Đúng</span>
              <span className="eb-legend-dot eb-legend-dot--wrong">Sai</span>
            </div>
          </aside>
        </div>
      ) : (
        <div className="eb-list">
          {studyQuestions.map((q, idx) => (
            <QuestionCard
              key={`${q.id}-${isWrongMode ? 'w' : 'a'}`}
              q={q}
              displayIndex={idx + 1}
              displayTotal={studyQuestions.length}
              answer={currentAnswers[q.id]}
              duplicateOf={state.dedupe ? undefined : duplicateOriginMap.get(q.id)}
              onSelect={handleSelectAnswer}
            />
          ))}

          <div className="eb-list-foot">
            <span className="eb-selection-summary">
              Đã hiển thị <strong>{studyQuestions.length}</strong> câu
              {isWrongMode ? ' trong chế độ luyện câu sai.' : '.'}
            </span>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })}
            >
              <ArrowUp aria-hidden width={14} height={14} />
              <span>Lên đầu trang</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

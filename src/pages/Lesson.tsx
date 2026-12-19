import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  EyeOff,
  Filter,
  Globe2,
  Lightbulb,
  PanelBottomClose,
  PanelBottomOpen,
  RotateCcw,
  X,
} from 'lucide-react';
import { stageOf } from '../course/curriculum';
import { buildClassroomDeck, extractLessonVocab } from '../course/classroomBuilder';
import { buildVideoTimeline } from '../course/videoLessonScript';
import {
  findLessonById,
  findScopedLessonById,
  useScopedLessons,
} from '../course/customPacks';
import { formatActiveLanguagesLabel } from '../course/languages';
import { getLessonHook } from '../course/newbieGuide';
import { getNotebookPagesForContext } from '../course/notebookData';
import { getSceneArtForLesson } from '../course/sceneArt';
import type { Lesson, QuizQuestion } from '../course/types';
import { stopSpeaking } from '../lib/speech';
import {
  isLanguageActive,
  updatePreferences,
  usePreferences,
} from '../app/preferences';
import { completeLesson, openLesson, useProgress } from '../app/progress';
import { isUnlocked } from '../app/plan';
import { BlockView } from '../ui/Blocks';
import { BrandMark } from '../ui/BrandMark';
import { InteractiveVideoStage } from '../ui/InteractiveVideoStage';
import { openLanguageSwitcher } from '../ui/LanguageSwitcherModal';
import { openStudyNotebook } from '../ui/StudyNotebookDrawer';
import {
  AddCard,
  Audio,
  LANG_NAME_VI,
  isCjkLang,
  trackLabel,
} from '../ui/primitives';

type LessonTabId = 'classroom' | 'reference' | 'vocab' | 'quiz';

const MODE_OPTIONS: readonly { id: LessonTabId; label: string }[] = [
  { id: 'classroom', label: 'Bài giảng' },
  { id: 'reference', label: 'Đọc sâu' },
  { id: 'vocab', label: 'Từ vựng' },
  { id: 'quiz', label: 'Kiểm tra' },
];

export function LessonPage({ id }: { id: string }) {
  const lessons = useScopedLessons();
  const inActiveScope = lessons.find((l) => l.id === id);
  const lesson = inActiveScope ?? findScopedLessonById(id) ?? findLessonById(id);
  const progress = useProgress();
  const prefs = usePreferences();

  const [activeTab, setActiveTab] = useState<LessonTabId>(() =>
    lesson?.checkpoint ? 'quiz' : 'classroom'
  );
  const [slideIdx, setSlideIdx] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([0]);
  const [slideAnswers, setSlideAnswers] = useState<Record<string, number>>({});
  const [attempt, setAttempt] = useState(0);
  const [wrongOnlyIds, setWrongOnlyIds] = useState<string[] | null>(null);
  const [chapterOpen, setChapterOpen] = useState(() =>
    typeof window !== 'undefined' ? !window.matchMedia('(max-width: 960px)').matches : true
  );
  const theaterShellRef = useRef<HTMLDivElement>(null);
  const chapterRailRef = useRef<HTMLElement>(null);

  const prevLessonIdRef = useRef(id);
  useEffect(() => {
    const lessonChanged = prevLessonIdRef.current !== id;
    prevLessonIdRef.current = id;
    if (lessonChanged) {
      stopSpeaking();
    }
    if (lesson) openLesson(lesson.id);
    window.scrollTo({ top: 0 });
    setActiveTab(lesson?.checkpoint ? 'quiz' : 'classroom');
    setSlideIdx(0);
    setVisitedSlides([0]);
    setSlideAnswers({});
    setAttempt(0);
    setWrongOnlyIds(null);
  }, [id]);

  const lessonMountedRef = useRef(false);
  useEffect(() => {
    lessonMountedRef.current = true;
    return () => {
      lessonMountedRef.current = false;
      window.setTimeout(() => {
        if (!lessonMountedRef.current) {
          stopSpeaking();
        }
      }, 60);
    };
  }, []);

  const slides = useMemo(
    () => (lesson ? buildClassroomDeck(lesson) : []),
    [lesson]
  );

  const videoTimeline = useMemo(
    () => (lesson ? buildVideoTimeline(lesson, slides) : null),
    [lesson, slides]
  );

  const vocabEntries = useMemo(
    () => (lesson ? extractLessonVocab(lesson, prefs.activeLanguages) : []),
    [lesson, prefs.activeLanguages]
  );

  const defaultNbPageId = useMemo(() => {
    if (!lesson) return undefined;
    return getNotebookPagesForContext(
      prefs.activeLanguages,
      lesson.stage,
      lesson.id
    ).defaultPageId;
  }, [lesson, prefs.activeLanguages]);

  const sceneArt = useMemo(() => {
    if (!lesson) return null;
    return getSceneArtForLesson(lesson.id, lesson.title, lesson.track);
  }, [lesson]);

  const safeSlideIdx = Math.min(slideIdx, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeSlideIdx];

  useEffect(() => {
    const rail = chapterRailRef.current;
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const activeBtn = rail.querySelector<HTMLElement>('[data-active="true"]');
    if (!activeBtn) return;
    const targetLeft = activeBtn.offsetLeft - rail.clientWidth / 2 + activeBtn.offsetWidth / 2;
    rail.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [safeSlideIdx, chapterOpen, activeTab]);

  const goToSlide = (idx: number) => {
    stopSpeaking();
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    setSlideIdx(clamped);
    setVisitedSlides((v) => (v.includes(clamped) ? v : [...v, clamped]));
  };

  useEffect(() => {
    if (activeTab !== 'classroom' || slides.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(safeSlideIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(safeSlideIdx - 1);
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        setChapterOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTab, slides.length, safeSlideIdx]);

  if (!lesson) {
    return (
      <div className="theater-shell">
        <header className="theater-topbar">
          <div className="theater-topbar__left">
            <a className="theater-back-btn" href="#/lo-trinh">
              <ArrowLeft aria-hidden width={15} height={15} />
              Lộ trình
            </a>
            <BrandMark />
          </div>
        </header>
        <div className="theater-reading-wrap">
          <h1 className="page-title">Không tìm thấy bài học này</h1>
          <p className="page-sub">
            Bài học có thể thuộc gói mở rộng đang tắt hoặc đường dẫn đã thay đổi. Mở Lộ trình để chọn lại bài.
          </p>
          <a className="btn btn--primary" href="#/lo-trinh">
            Mở Lộ trình
          </a>
        </div>
      </div>
    );
  }

  const stage = stageOf(lesson);
  const scopedIndex = lessons.findIndex((l) => l.id === lesson.id);
  const displayNumber =
    scopedIndex >= 0 ? scopedIndex + 1 : lesson.displayNumber ?? lesson.number;
  const prev = scopedIndex > 0 ? lessons[scopedIndex - 1] : undefined;
  const next =
    scopedIndex >= 0 && scopedIndex < lessons.length - 1
      ? lessons[scopedIndex + 1]
      : scopedIndex === -1
        ? lessons[0]
        : undefined;
  const result = progress.completed[lesson.id];
  const ready = isUnlocked(lesson, progress, lessons);
  const jaActive = isLanguageActive(prefs, 'ja');
  const lessonUsesJapanese =
    lesson.track === 'jp' ||
    lesson.track === 'both' ||
    Boolean(lesson.languages?.includes('ja'));
  const shouldWeanRomaji =
    jaActive &&
    lessonUsesJapanese &&
    prefs.showRomaji &&
    (lesson.id === 'cai-romaji-kanji-so' || lesson.stage !== 's1');
  const activeModeLabel = formatActiveLanguagesLabel(
    prefs.activeLanguages,
    prefs.studyMode
  );

  return (
    <div className="theater-shell" data-translatable ref={theaterShellRef}>
      {/* CALM SUMI-INK 52PX TOPBAR */}
      <header className="theater-topbar">
        <div className="theater-topbar__left">
          <a className="theater-back-btn" href="#/lo-trinh">
            <ArrowLeft aria-hidden width={15} height={15} />
            <span>Lộ trình</span>
          </a>
          {activeTab === 'classroom' && (
            <button
              type="button"
              className="theater-rail-toggle"
              onClick={() => setChapterOpen((v) => !v)}
              aria-label={chapterOpen ? 'Ẩn thanh bước bên dưới' : 'Hiện thanh bước bên dưới'}
              aria-expanded={chapterOpen}
              title={chapterOpen ? 'Ẩn thanh bước (Ctrl+B)' : 'Hiện thanh bước (Ctrl+B)'}
            >
              {chapterOpen ? (
                <PanelBottomClose aria-hidden width={15} height={15} />
              ) : (
                <PanelBottomOpen aria-hidden width={15} height={15} />
              )}
              <span className="theater-rail-toggle__label">
                {chapterOpen ? 'Ẩn bước' : 'Hiện bước'}
              </span>
            </button>
          )}
          <a href="#/" aria-label="Về Bàn học hôm nay" style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
            <BrandMark />
          </a>
          <h1 className="theater-topbar__title">
            {lesson.checkpoint ? 'Kiểm tra chặng' : `Bài ${displayNumber}`}: {lesson.title}
          </h1>
        </div>

        <div className="theater-topbar__right">
          <div className="theater-modes" role="tablist" aria-label="Chế độ học trong bài">
            {MODE_OPTIONS.map((mode) => {
              const selected = activeTab === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  className="theater-mode-btn"
                  aria-selected={selected}
                  data-active={selected ? 'true' : undefined}
                  onClick={() => {
                    stopSpeaking();
                    setActiveTab(mode.id);
                  }}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="theater-nb-btn"
            onClick={() => openStudyNotebook(defaultNbPageId)}
          >
            <BookOpen aria-hidden width={15} height={15} />
            <span>Vở ghi</span>
          </button>
        </div>
      </header>

      {/* CLASSROOM MODE: FULL-WIDTH VIDEO STAGE + HORIZONTAL BOTTOM STEPS STRIP */}
      {activeTab === 'classroom' && currentSlide && videoTimeline && sceneArt && (
        <div className="theater-body" data-chapters-open={chapterOpen ? 'true' : 'false'}>
          <div className="theater-stage-wrap iv-stage-wrap">
            {!inActiveScope && (
              <div className="iv-scope-note">
                <span>
                  Bài này thuộc nhánh <strong>{trackLabel(lesson.track)}</strong> (ngoài chế độ <strong>{activeModeLabel}</strong>).
                </span>
                <button type="button" className="btn btn--secondary btn--sm" onClick={openLanguageSwitcher}>
                  <Globe2 aria-hidden width={14} height={14} />
                  Đổi ngôn ngữ
                </button>
              </div>
            )}

            <InteractiveVideoStage
              timeline={videoTimeline}
              sceneIndex={safeSlideIdx}
              sceneArt={sceneArt}
              lessonTrack={lesson.track}
              slideAnswers={slideAnswers}
              onSelectAnswer={(drillId, optionIdx) =>
                setSlideAnswers((prevAns) => ({
                  ...prevAns,
                  [drillId]: optionIdx,
                }))
              }
              onSelectScene={goToSlide}
              onFinishLesson={() => {
                stopSpeaking();
                setActiveTab('quiz');
              }}
              fullscreenTargetRef={theaterShellRef}
              romajiWeanSlot={
                shouldWeanRomaji ? (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => updatePreferences({ showRomaji: false })}
                    title="Tuần 4+: nên tắt Romaji để đọc thẳng chữ Kana"
                  >
                    <EyeOff aria-hidden width={14} height={14} />
                    Tắt Romaji
                  </button>
                ) : undefined
              }
              scoreBadgeSlot={
                result ? (
                  <span className="num" style={{ color: 'var(--ok)', fontSize: '0.8125rem', fontWeight: 700 }}>
                    Đã đạt {result.score}/{result.total}
                  </span>
                ) : undefined
              }
            />
          </div>

          {chapterOpen && (
            <nav
              ref={chapterRailRef}
              className="theater-chapter-rail"
              aria-label="Các bước trong bài"
            >
              {slides.map((s, idx) => {
                const active = idx === safeSlideIdx;
                const seen = visitedSlides.includes(idx);
                const hasDrill = Boolean(s.drill);
                return (
                  <button
                    key={s.id}
                    type="button"
                    className="theater-chapter-btn"
                    data-active={active ? 'true' : undefined}
                    data-done={seen ? 'true' : undefined}
                    onClick={() => goToSlide(idx)}
                  >
                    <span className="theater-chapter-btn__num">
                      {seen && !active ? <Check aria-hidden width={13} height={13} /> : idx + 1}
                    </span>
                    <span className="theater-chapter-btn__label">{s.title}</span>
                    {hasDrill && (
                      <span className="iv-rail-dot" title="Có câu bấm chọn phản xạ" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      )}

      {/* REFERENCE, VOCAB & QUIZ MODES INSIDE SPACIOUS STONE-PAPER SHEET */}
      {activeTab !== 'classroom' && (
        <main className="theater-reading-wrap">
          <div style={{ marginBottom: 18 }}>
            <div className="slide-counter">
              Chặng {stage.number}: {stage.title}
            </div>
            <h2 className="lesson__title" style={{ marginTop: 4 }}>{lesson.title}</h2>
            <p className="lesson__summary">{lesson.summary}</p>
            <div
              className="memory-anchor margin-callout margin-callout--ochre"
              role="note"
              aria-label="Công thức nhớ nhanh bài này"
            >
              <span className="margin-callout__label">Công thức nhớ nhanh bài này</span>
              <p className="margin-callout__text">{getLessonHook(lesson.id, lesson.summary)}</p>
            </div>
          </div>

          {lesson.checkpoint && !ready && (
            <p className="panel" style={{ marginBottom: 18 }}>
              Trạm kiểm tra này tổng hợp kiến thức của cả chặng <strong>{stage.title}</strong>. Bạn vẫn có thể thử sức
              ngay, nhưng nên học xong ít nhất 60% các bài trong chặng trước để nắm vững gốc.
            </p>
          )}

          {activeTab === 'reference' && (
            <div>
              <div className="goals">
                <h3>Mục tiêu nắm vững sau bài này</h3>
                <ul className="dot-list">
                  {lesson.goals.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>

              {lesson.blocks.map((b, i) => (
                <BlockView key={`${lesson.id}-${i}`} block={b} index={i} />
              ))}

              {lesson.takeaway && (
                <section className="takeaway" aria-labelledby="ghi-nho">
                  <h3 id="ghi-nho">Chốt cốt lõi cần nhớ</h3>
                  <p>{lesson.takeaway}</p>
                </section>
              )}
            </div>
          )}

          {activeTab === 'vocab' && (
            <section aria-label="Bảng từ vựng và âm đọc trong bài">
              {vocabEntries.length === 0 ? (
                <div className="desk-sheet desk-sheet--flat" style={{ display: 'grid', gap: 10 }}>
                  <p style={{ margin: 0, fontWeight: 600 }}>
                    Bài này tập trung kiểm tra tổng hợp theo tình huống, chưa có bảng từ vựng riêng.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => openStudyNotebook(defaultNbPageId)}
                    >
                      <BookOpen aria-hidden width={15} height={15} />
                      Mở Vở ghi chép đối chiếu
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => setActiveTab('quiz')}
                    >
                      Làm Bài tập kiểm tra
                    </button>
                  </div>
                </div>
              ) : (
                <div className="nb-table-wrap">
                  <table className="lesson-vocab-table">
                    <thead>
                      <tr>
                        <th scope="col">Từ / Cụm từ</th>
                        <th scope="col">Nghĩa Tiếng Việt & Ghi chú</th>
                        <th scope="col">Nghe & Lưu thẻ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vocabEntries.map((entry) => (
                        <tr key={entry.id}>
                          <td>
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 6 }}>
                              <strong
                                lang={entry.lang}
                                className={isCjkLang(entry.lang) ? 'jp' : undefined}
                                style={{ fontSize: '1rem' }}
                              >
                                {entry.term}
                              </strong>
                              <span className="muted" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                                {LANG_NAME_VI[entry.lang]}
                              </span>
                            </div>
                            {entry.reading && (
                              <div
                                className={entry.lang === 'en' ? 'ipa' : 'muted romaji-aid'}
                                style={{ fontSize: '0.8125rem', marginTop: 2 }}
                              >
                                {entry.reading}
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{entry.meaningVi}</div>
                            {entry.note && (
                              <div className="muted" style={{ fontSize: '0.8125rem', marginTop: 3 }}>
                                {entry.note}
                              </div>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                              <Audio text={entry.term} lang={entry.lang} slow />
                              <AddCard
                                card={{
                                  type: entry.lang === 'ja' ? 'ja' : entry.lang === 'en' ? 'en' : 'bilingual',
                                  front: entry.term,
                                  frontReading: entry.reading,
                                  frontLang: entry.lang,
                                  backVi: entry.meaningVi,
                                  nuanceNote: entry.note,
                                  source: lesson.title,
                                }}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === 'quiz' && (
            <Quiz
              key={`${lesson.id}-${attempt}-${wrongOnlyIds ? wrongOnlyIds.join(',') : 'all'}`}
              lesson={lesson}
              filterIds={wrongOnlyIds}
              onFinish={(score, total) => {
                if (!wrongOnlyIds) {
                  completeLesson(lesson.id, score, total);
                }
              }}
              onRetryAll={() => {
                setWrongOnlyIds(null);
                setAttempt((a) => a + 1);
              }}
              onRetryWrong={(ids) => {
                setWrongOnlyIds(ids);
                setAttempt((a) => a + 1);
              }}
              next={next}
            />
          )}

          <nav className="pager" aria-label="Chuyển bài trước hoặc bài sau">
            {prev ? (
              <a href={`#/bai/${encodeURIComponent(prev.id)}`}>
                <small>
                  <ArrowLeft aria-hidden width={14} height={14} style={{ verticalAlign: '-2px' }} /> Bài{' '}
                  {prev.displayNumber ?? prev.number}
                </small>
                <span>{prev.title}</span>
              </a>
            ) : (
              <span />
            )}
            {next && (
              <a href={`#/bai/${encodeURIComponent(next.id)}`}>
                <small>
                  Bài {next.displayNumber ?? next.number}{' '}
                  <ArrowRight aria-hidden width={14} height={14} style={{ verticalAlign: '-2px' }} />
                </small>
                <span>{next.title}</span>
              </a>
            )}
          </nav>
        </main>
      )}
    </div>
  );
}

const JA_CHAR_RE = /[\u3040-\u30ff\u4e00-\u9faf]/;
type QuizSourceFilter = 'all' | 'basic' | 'exam';

function isJpd113Question(q: QuizQuestion): boolean {
  return q.id.startsWith('jpd113-');
}

function Quiz({
  lesson,
  filterIds,
  onFinish,
  onRetryAll,
  onRetryWrong,
  next,
}: {
  lesson: Lesson;
  filterIds: string[] | null;
  onFinish: (score: number, total: number) => void;
  onRetryAll: () => void;
  onRetryWrong: (ids: string[]) => void;
  next?: Lesson;
}) {
  const [sourceFilter, setSourceFilter] = useState<QuizSourceFilter>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState<{ score: number; total: number } | null>(null);

  const examCount = useMemo(
    () => lesson.quiz.filter(isJpd113Question).length,
    [lesson.quiz]
  );
  const basicCount = lesson.quiz.length - examCount;
  const hasExamQuestions = examCount > 0;

  const questions = useMemo(() => {
    if (filterIds) return lesson.quiz.filter((q) => filterIds.includes(q.id));
    if (!hasExamQuestions || sourceFilter === 'all') return lesson.quiz;
    if (sourceFilter === 'exam') return lesson.quiz.filter(isJpd113Question);
    return lesson.quiz.filter((q) => !isJpd113Question(q));
  }, [filterIds, hasExamQuestions, lesson.quiz, sourceFilter]);

  const total = questions.length;
  const answered = questions.filter((q) => answers[q.id] !== undefined).length;
  const wrongIds = questions.filter((q) => answers[q.id] !== q.correctIndex).map((q) => q.id);
  const score = total - wrongIds.length;

  const switchFilter = (nextFilter: QuizSourceFilter) => {
    if (nextFilter === sourceFilter) return;
    setSourceFilter(nextFilter);
    setAnswers({});
    setFinished(null);
  };

  return (
    <section className="quiz" id="cau-hoi" aria-labelledby="cau-hoi-h" style={{ marginTop: 0 }}>
      <div className="quiz__head">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <h3 id="cau-hoi-h" className="block-title" style={{ margin: 0 }}>
            {filterIds
              ? `Luyện riêng ${total} câu vừa nhầm`
              : lesson.checkpoint
                ? 'Bài kiểm tra chốt chặng'
                : 'Tự kiểm tra cuối bài'}
          </h3>
          {filterIds && (
            <button type="button" className="text-btn" onClick={onRetryAll}>
              Quay lại toàn bộ {lesson.quiz.length} câu
            </button>
          )}
        </div>
        <span className="muted num" style={{ fontWeight: 700, fontSize: '0.875rem' }}>
          {answered}/{total} câu
        </span>
      </div>

      {!filterIds && hasExamQuestions && (
        <div className="quiz__filters" role="group" aria-label="Lọc nguồn câu hỏi kiểm tra">
          <button
            type="button"
            className="quiz__filter-btn"
            aria-pressed={sourceFilter === 'all'}
            data-active={sourceFilter === 'all' ? 'true' : undefined}
            onClick={() => switchFilter('all')}
          >
            Tất cả <span className="num">({lesson.quiz.length})</span>
          </button>
          <button
            type="button"
            className="quiz__filter-btn"
            aria-pressed={sourceFilter === 'basic'}
            data-active={sourceFilter === 'basic' ? 'true' : undefined}
            onClick={() => switchFilter('basic')}
          >
            Cơ bản <span className="num">({basicCount})</span>
          </button>
          <button
            type="button"
            className="quiz__filter-btn"
            aria-pressed={sourceFilter === 'exam'}
            data-active={sourceFilter === 'exam' ? 'true' : undefined}
            onClick={() => switchFilter('exam')}
          >
            Đề thi JPD113 <span className="num">({examCount})</span>
          </button>
        </div>
      )}

      {lesson.checkpoint && !filterIds && (
        <p className="prose-body" style={{ marginBottom: 12 }}>
          Gồm {total} câu đại diện cho các bài trong chặng. Nếu còn câu nhầm, bạn có thể bấm{' '}
          <strong>Luyện riêng câu sai</strong> ngay sau khi nộp để xoá lỗ hổng tức thì.
        </p>
      )}

      {questions.length === 0 ? (
        <p className="muted" style={{ margin: '12px 0 0', fontSize: '0.9rem' }}>
          Chưa có câu hỏi trong mục lọc này.
        </p>
      ) : (
        questions.map((q, n) => (
          <Question
            key={q.id}
            q={q}
            n={n + 1}
            chosen={answers[q.id]}
            onChoose={(i) => setAnswers((a) => ({ ...a, [q.id]: i }))}
          />
        ))
      )}

      {!finished && total > 0 && (
        <div className="finish">
          <button
            type="button"
            className="btn btn--primary"
            disabled={answered < total}
            onClick={() => {
              setFinished({ score, total });
              onFinish(score, total);
              requestAnimationFrame(() =>
                document.getElementById('ket-qua')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              );
            }}
          >
            {filterIds ? 'Kiểm tra kết quả ôn lại' : lesson.checkpoint ? 'Nộp bài kiểm tra' : 'Hoàn thành bài học'}
          </button>
          {answered < total && (
            <p className="muted" style={{ margin: 0, fontSize: '0.875rem' }}>
              Chọn đáp án cho cả {total} câu để chốt bài học.
            </p>
          )}
        </div>
      )}

      {finished && (
        <div className="plate result blur-swap" id="ket-qua" role="status" style={{ marginTop: 20 }}>
          <div className="result__body">
            <p className="result__title">
              {finished.score === finished.total
                ? 'Nắm chắc trọn vẹn bài này!'
                : finished.score / finished.total >= 0.6
                  ? 'Trạm học đã sáng, bạn có thể ôn riêng câu sai'
                  : 'Đã ghi nhận, nên luyện lại các câu sai trước khi đi tiếp'}
            </p>
            <p className="result__score num">
              Bạn trả lời đúng <strong>{finished.score}</strong> trên <strong>{finished.total}</strong> câu.
            </p>
            <div className="result__actions">
              {wrongIds.length > 0 && (
                <button
                  type="button"
                  className="btn btn--plate"
                  onClick={() => onRetryWrong(wrongIds)}
                >
                  <Filter aria-hidden />
                  Luyện riêng {wrongIds.length} câu sai
                </button>
              )}
              {next && (
                <a
                  className={`btn ${wrongIds.length === 0 ? 'btn--plate' : 'btn--ghost'}`}
                  style={wrongIds.length > 0 ? { color: 'var(--chalk)', border: '1px solid var(--plate-line)' } : undefined}
                  href={`#/bai/${encodeURIComponent(next.id)}`}
                >
                  Sang bài {next.number}: {next.title.length > 34 ? `${next.title.slice(0, 32)}…` : next.title}
                </a>
              )}
              <a className="btn btn--ghost" href="#/" style={{ color: 'var(--chalk)' }}>
                Về Hôm nay
              </a>
              <button
                type="button"
                className="btn btn--ghost"
                style={{ color: 'var(--chalk-2)' }}
                onClick={onRetryAll}
              >
                <RotateCcw aria-hidden /> Làm lại từ đầu
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Question({
  q,
  n,
  chosen,
  onChoose,
}: {
  q: QuizQuestion;
  n: number;
  chosen?: number;
  onChoose: (i: number) => void;
}) {
  const done = chosen !== undefined;
  const right = chosen === q.correctIndex;
  const sentenceHasJa = q.sentence ? JA_CHAR_RE.test(q.sentence) : false;
  const passageHasJa = q.passage ? JA_CHAR_RE.test(q.passage) : false;

  return (
    <fieldset
      className="question"
      style={{ border: 0, margin: 0, borderTop: '1px solid var(--rule)' }}
    >
      <legend
        className="question__prompt"
        style={{ padding: 0, float: 'left', width: '100%' }}
      >
        <span className="question__prompt-row">
          <span>
            <span className="num muted">{n}. </span>
            {q.prompt}
          </span>
          {q.sourceExam && (
            <span className="question__source">{q.sourceExam}</span>
          )}
        </span>
      </legend>
      <div style={{ clear: 'both' }} />
      {q.passage && (
        <div
          className={`question__passage${passageHasJa ? ' jp' : ''}`}
          lang={passageHasJa ? 'ja' : undefined}
        >
          {q.passage}
        </div>
      )}
      {q.imageUrl && (
        <figure className="question__figure">
          <img
            src={q.imageUrl}
            alt={q.imageAlt ?? 'Hình minh họa câu hỏi'}
            loading="lazy"
          />
          {q.imageAlt && (
            <figcaption className="question__figcaption">{q.imageAlt}</figcaption>
          )}
        </figure>
      )}
      {q.sentence && (
        <p
          className={`question__sentence${sentenceHasJa ? ' jp' : ''}`}
          lang={sentenceHasJa ? 'ja' : 'en'}
        >
          {q.sentence}
        </p>
      )}
      <div className="options">
        {q.options.map((o, i) => {
          const optHasJa = JA_CHAR_RE.test(o);
          const state = !done
            ? undefined
            : i === q.correctIndex
              ? 'right'
              : i === chosen
                ? 'wrong'
                : undefined;
          return (
            <button
              key={i}
              type="button"
              className="option"
              data-state={state}
              disabled={done}
              aria-pressed={chosen === i}
              onClick={() => onChoose(i)}
            >
              <span className="option__mark" aria-hidden>
                {state === 'right' ? (
                  <Check />
                ) : state === 'wrong' ? (
                  <X />
                ) : (
                  String.fromCharCode(65 + i)
                )}
              </span>
              <span
                className={`option__text${optHasJa ? ' jp' : ''}`}
                lang={optHasJa ? 'ja' : undefined}
              >
                {o}
              </span>
            </button>
          );
        })}
      </div>
      {done && (
        <p className="question__explain blur-swap" role="status">
          <Lightbulb aria-hidden style={{ color: right ? 'var(--ok)' : 'var(--red)' }} />
          <span>
            <strong style={{ color: right ? 'var(--ok)' : 'var(--red)' }}>
              {right ? 'Đúng. ' : 'Chưa đúng. '}
            </strong>
            {q.explanation}
          </span>
        </p>
      )}
    </fieldset>
  );
}

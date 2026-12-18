import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  ChevronDown,
  Download,
  EyeOff,
  Globe2,
  Lock,
  PackagePlus,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  isLanguageActive,
  setStudyPace,
  updatePreferences,
  usePreferences,
  type StudyPace,
} from '../app/preferences';
import {
  getProgress,
  replaceProgress,
  toggleWeekMilestone,
  useProgress,
  type CourseProgress,
} from '../app/progress';
import { getCardsSnapshot, replaceCards } from '../app/cards';
import { isUnlocked, nextLesson, overall, stageProgress } from '../app/plan';
import { STAGES, stageOf } from '../course/curriculum';
import {
  CURATED_EXPANSION_PACKS,
  addCustomUserLesson,
  getExpansionsState,
  removeCustomUserLesson,
  replaceExpansionsState,
  toggleExpansionPack,
  useExpansions,
  useScopedLessons,
} from '../course/customPacks';
import {
  LANGUAGE_BY_ID,
  LANGUAGE_CATALOG,
  formatActiveLanguagesLabel,
  formatActiveLanguagesNames,
} from '../course/languages';
import {
  DAILY_CLOSED_LOOP_STEPS,
  SUNDAY_REVIEW_RULE,
  WEEKLY_24_BLUEPRINT,
  getDisciplineRulesForLanguages,
  getFirstStepsForLanguages,
  getGoldenRulesForLanguages,
  getLessonHook,
  getStageMetaForLanguages,
} from '../course/newbieGuide';
import type { Lesson, StageId, StudyLanguageId, Track } from '../course/types';
import type { SrsCard } from '../types/learning';
import { openLanguageSwitcher } from '../ui/LanguageSwitcherModal';
import { SpringTabs } from '../ui/SpringTabs';
import { formatMinutes, trackLabel } from '../ui/primitives';

type RoadmapView = 'stages' | 'weeks24' | 'rules';
type FilterTrack = 'all' | Track;

const PACE_OPTIONS: readonly { id: StudyPace; label: string }[] = [
  { id: 'steady', label: '25 phút Không gấp' },
  { id: 'intensive', label: '90 phút Thực chiến' },
];

function cleanCopy(text: string): string {
  return text
    .replace(/\s*·\s*/g, ', ')
    .replace(/\s+—\s+/g, ', ')
    .replace(/\s*→\s*$/u, '')
    .trim();
}

export function RoadmapPage() {
  const lessons = useScopedLessons();
  const expansions = useExpansions();
  const progress = useProgress();
  const prefs = usePreferences();
  const reduceMotion = useReducedMotion();

  const [view, setView] = useState<RoadmapView>('stages');
  const [filter, setFilter] = useState<FilterTrack>('all');
  const [manualStages, setManualStages] = useState<StageId[] | null>(null);
  const [authorOpen, setAuthorOpen] = useState(false);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const enOn = isLanguageActive(prefs, 'en');
  const jaOn = isLanguageActive(prefs, 'ja');
  const showWeeks24Tab = enOn || jaOn;
  const effectiveView: RoadmapView =
    view === 'weeks24' && !showWeeks24Tab ? 'stages' : view;

  const activeModeLabel = formatActiveLanguagesLabel(
    prefs.activeLanguages,
    prefs.studyMode
  );
  const activeNamesVi = formatActiveLanguagesNames(prefs.activeLanguages);

  const next = nextLesson(progress, lessons);
  const currentStage = stageOf(next);
  const currentStageMeta = getStageMetaForLanguages(
    currentStage.id,
    prefs.activeLanguages
  );
  const ov = overall(progress, lessons);
  const stages = stageProgress(progress, lessons).filter((s) => s.total > 0);

  const firstSteps = useMemo(
    () => getFirstStepsForLanguages(prefs.activeLanguages, prefs.studyMode),
    [prefs.activeLanguages, prefs.studyMode]
  );
  const goldenRules = useMemo(
    () => getGoldenRulesForLanguages(prefs.activeLanguages),
    [prefs.activeLanguages]
  );
  const disciplineRules = useMemo(
    () => getDisciplineRulesForLanguages(prefs.activeLanguages),
    [prefs.activeLanguages]
  );

  const starterTierLangs = prefs.activeLanguages.filter(
    (id) => LANGUAGE_BY_ID[id].tier === 'starter'
  );

  const roadmapViewOptions = useMemo(() => {
    const weeksLabel =
      prefs.studyMode === 'single' && enOn
        ? 'Lịch 24 tuần thực chiến (CEFR B1)'
        : prefs.studyMode === 'single' && jaOn
          ? 'Lịch 24 tuần thực chiến (JLPT N5)'
          : 'Lịch 24 tuần thực chiến (N5 và B1)';
    return [
      { id: 'stages' as const, label: `Theo ${stages.length} chặng` },
      ...(showWeeks24Tab ? [{ id: 'weeks24' as const, label: weeksLabel }] : []),
      { id: 'rules' as const, label: 'Kỷ luật và phao nhớ gốc' },
    ];
  }, [enOn, jaOn, prefs.studyMode, showWeeks24Tab, stages.length]);

  const trackFilterOptions = useMemo(() => {
    if (prefs.studyMode === 'single') return [];
    const hasBothTrack = lessons.some((l) => l.checkpoint || l.track === 'both');
    return [
      { id: 'all' as FilterTrack, label: `Tất cả (${prefs.activeLanguages.length} nhánh)` },
      ...prefs.activeLanguages.map((id) => ({
        id: LANGUAGE_BY_ID[id].trackKey as FilterTrack,
        label: LANGUAGE_BY_ID[id].nameVi,
      })),
      ...(hasBothTrack
        ? [{ id: 'both' as FilterTrack, label: 'Hội tụ và kiểm tra' }]
        : []),
    ];
  }, [lessons, prefs.activeLanguages, prefs.studyMode]);

  const effectiveFilter: FilterTrack =
    prefs.studyMode === 'single' ||
    !trackFilterOptions.some((o) => o.id === filter)
      ? 'all'
      : filter;

  const openStageIds: StageId[] = manualStages ?? [next.stage];
  const allExpanded = stages.every(({ stage }) => openStageIds.includes(stage.id));

  const toggleStage = (stageId: StageId) => {
    setManualStages((prev) => {
      const current = prev ?? [next.stage];
      return current.includes(stageId)
        ? current.filter((id) => id !== stageId)
        : [...current, stageId];
    });
  };

  const toggleAllStages = () => {
    if (allExpanded) {
      setManualStages([next.stage]);
    } else {
      setManualStages(stages.map(({ stage }) => stage.id));
    }
  };

  const starterDoneCount = firstSteps.filter((s) =>
    Boolean(progress.completed[s.lessonId])
  ).length;
  const checkedWeeks = progress.checkedWeeks ?? [];

  const scopedWeeks = useMemo(
    () =>
      WEEKLY_24_BLUEPRINT.map((w) => ({
        ...w,
        scopedLessonIds: w.lessonIds.filter((lid) =>
          lessons.some((l) => l.id === lid)
        ),
      })).filter((w) => w.scopedLessonIds.length > 0),
    [lessons]
  );
  const totalWeeks = scopedWeeks.length || 24;
  const checkedScopedCount = scopedWeeks.filter((w) =>
    checkedWeeks.includes(w.week)
  ).length;

  const exportBackup = () => {
    const payload = {
      app: 'coti-haha',
      exportedAt: new Date().toISOString(),
      progress: getProgress(),
      cards: getCardsSnapshot(),
      expansions: getExpansionsState(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coti-haha-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Đã tải tệp sao lưu (.json) gồm tiến độ, mốc tuần, thẻ ôn SRS và bài bổ sung.');
  };

  const importBackup = async (file: File) => {
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw) as {
        progress?: CourseProgress;
        cards?: SrsCard[];
        expansions?: ReturnType<typeof getExpansionsState>;
      };
      if (parsed.progress) replaceProgress(parsed.progress);
      if (Array.isArray(parsed.cards)) replaceCards(parsed.cards);
      if (parsed.expansions) replaceExpansionsState(parsed.expansions);
      setBackupMsg('Đã khôi phục thành công toàn bộ dữ liệu học tập.');
    } catch {
      setBackupMsg('Tệp không đúng định dạng sao lưu JSON của Coti Haha.');
    }
  };

  const renderLessonRow = (l: Lesson) => {
    const result = progress.completed[l.id];
    const state = result
      ? 'done'
      : l.id === next.id
        ? 'now'
        : !isUnlocked(l, progress, lessons)
          ? 'locked'
          : 'todo';
    const isUserAuthored = l.id.startsWith('tu-them-');
    const hookText = cleanCopy(getLessonHook(l.id, l.summary));
    const numToDisplay = l.displayNumber ?? l.number;
    const indexText = l.checkpoint ? 'KT' : String(numToDisplay).padStart(2, '0');

    const statusText =
      state === 'done'
        ? `${result!.score}/${result!.total} đúng`
        : state === 'now'
          ? 'Học tiếp'
          : state === 'locked'
            ? 'Chưa mở'
            : `${l.minutes} phút`;

    return (
      <li key={l.id} className="roadmap-ledger-item">
        <a
          href={`#/bai/${encodeURIComponent(l.id)}`}
          className="ledger-row"
          data-state={state}
          aria-current={state === 'now' ? 'step' : undefined}
        >
          <span className="ledger-row__index">{indexText}</span>
          <span className="ledger-row__main">
            <span className="ledger-row__title">{l.title}</span>
            <span className="ledger-row__note">{hookText}</span>
          </span>
          <span className="ledger-row__meta">
            {state === 'locked' && (
              <Lock aria-hidden width={12} height={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
            )}
            {statusText}
          </span>
        </a>

        {isUserAuthored && (
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            aria-label={`Xoá bài tự thêm ${l.title}`}
            onClick={() => removeCustomUserLesson(l.id)}
          >
            <Trash2 aria-hidden />
          </button>
        )}
      </li>
    );
  };

  const accordionMotion = reduceMotion
    ? { duration: 0 }
    : { duration: 0.22, ease: [0.23, 1, 0.32, 1] as const };

  return (
    <div className="roadmap-stack">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">
            Lộ trình {lessons.length} bài {activeNamesVi}
          </h1>
          <p className="page-sub">
            Chế độ <strong>{activeModeLabel}</strong>: chia gọn theo từng chặng với câu neo ghi nhớ một dòng, giữ
            nguyên tiến độ khi chuyển đổi giữa sáu ngôn ngữ.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={openLanguageSwitcher}
          >
            <Globe2 aria-hidden />
            Đổi ngôn ngữ
          </button>
          <span className="muted num" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
            {ov.done}/{ov.total} bài, còn khoảng {formatMinutes(ov.minutesLeft)}
          </span>
        </div>
      </div>

      {/* HELPFUL STARTER-TIER MARGIN NOTE WHEN ZH / KO / DE / FR IS ACTIVE */}
      {starterTierLangs.length > 0 && (
        <div className="margin-callout margin-callout--ochre" role="status">
          <span className="margin-callout__label">
            Gói nền móng {starterTierLangs.map((id) => LANGUAGE_BY_ID[id].nameVi).join(', ')}
          </span>
          <p className="margin-callout__text" style={{ fontSize: '0.875rem' }}>
            Đã mở sẵn 3 chặng khởi động cốt lõi (Âm và chữ, Khung câu, Giao tiếp và bẫy nghĩa), bảng phát âm tương
            tác và phòng dịch đa ngôn ngữ.{' '}
            <a
              href={`#/am-va-chu/${starterTierLangs[0]}`}
              style={{ color: 'var(--cobalt)', fontWeight: 600 }}
            >
              Mở bảng âm {LANGUAGE_BY_ID[starterTierLangs[0]].shortVi}
            </a>
          </p>
        </div>
      )}

      {/* TOP VIEW SWITCHER */}
      <div className="roadmap-view-bar">
        <SpringTabs
          options={roadmapViewOptions}
          value={effectiveView}
          onChange={setView}
          ariaLabel="Chế độ xem lộ trình học"
        />
      </div>

      {/* ====================================================================
          VIEW 1: THEO CHẶNG (BORDERLESS SYLLABUS LEDGER)
          ==================================================================== */}
      {effectiveView === 'stages' && (
        <>
          {/* SECTION A — 3 BƯỚC KHỞI ĐỘNG (HAIRLINE 3-COLUMN STRIP) */}
          <section className="desk-sheet desk-sheet--flat" aria-labelledby="starter-steps-title">
            <div className="card__head" style={{ marginBottom: 12 }}>
              <div>
                <h2 id="starter-steps-title" className="section-title">
                  Ba bước khởi động ({activeModeLabel})
                </h2>
                <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.84rem' }}>
                  Đi thẳng theo thứ tự 1, 2, 3 để nắm mặt chữ, chuẩn âm gốc và ráp khung câu ngay buổi đầu.
                </p>
              </div>
              <span className="muted num" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                Đã xong {starterDoneCount}/3 bước đầu
              </span>
            </div>

            <div className="welcome-dayone-strip">
              {firstSteps.map((item) => {
                const lesson = lessons.find((l) => l.id === item.lessonId);
                const result = progress.completed[item.lessonId];
                const isDone = Boolean(result);
                const isCurrent = next.id === item.lessonId;

                return (
                  <a
                    key={`${item.step}-${item.lessonId}`}
                    href={`#/bai/${encodeURIComponent(item.lessonId)}`}
                    className="welcome-dayone-col roadmap-dayone-link"
                    data-done={isDone}
                    data-current={isCurrent}
                  >
                    <div className="welcome-dayone-col__head">
                      <span className="welcome-dayone-col__num num">
                        {String(item.step).padStart(2, '0')}
                      </span>
                      <span className="muted num" style={{ fontSize: '0.8125rem' }}>
                        {isDone
                          ? `Đã xong ${result!.score}/${result!.total}`
                          : lesson
                            ? `${lesson.minutes} phút`
                            : ''}
                      </span>
                    </div>
                    <div className="welcome-dayone-col__badge">{cleanCopy(item.badge)}</div>
                    <h3 className="welcome-dayone-col__title">{cleanCopy(item.title)}</h3>
                    <p className="welcome-dayone-col__why">{cleanCopy(item.whyFirst)}</p>
                    <span className="welcome-inline-action">
                      {isDone ? 'Xem lại bài' : 'Mở học ngay'}
                    </span>
                  </a>
                );
              })}
            </div>
          </section>

          {/* SECTION C — PROGRESSIVE ACCORDION STAGE LEDGER */}
          <div className="roadmap-toolbar">
            <div>
              <h2 className="section-title">{stages.length} chặng học theo thứ tự</h2>
              <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.825rem' }}>
                Mặc định chỉ mở Chặng {currentStage.number} ({currentStageMeta.weeksLabel}) để bạn tập trung.
              </p>
            </div>

            <div className="roadmap-toolbar__controls">
              {prefs.studyMode === 'bilingual' && trackFilterOptions.length > 0 && (
                <SpringTabs
                  options={trackFilterOptions}
                  value={effectiveFilter}
                  onChange={setFilter}
                  ariaLabel="Chế độ xem nhánh ngôn ngữ"
                  size="sm"
                />
              )}
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={toggleAllStages}
              >
                {allExpanded ? 'Thu gọn từng chặng' : 'Mở tất cả chặng'}
              </button>
            </div>
          </div>

          <div className="stage-sections" aria-label={`Chi tiết ${stages.length} chặng học`}>
            {stages.map(({ stage, lessons: stageLessons, done, total }) => {
              const meta = getStageMetaForLanguages(stage.id, prefs.activeLanguages);
              const isCurrent = stage.id === next.stage;
              const isExpanded = openStageIds.includes(stage.id);
              const allStageDone = done === total && total > 0;
              const pct = total ? Math.round((done / total) * 100) : 0;

              const perLanguageTracks = prefs.activeLanguages
                .map((langId) => {
                  const cfg = LANGUAGE_BY_ID[langId];
                  const trackLessons = stageLessons.filter(
                    (l) => !l.checkpoint && l.track === cfg.trackKey
                  );
                  return { cfg, trackLessons };
                })
                .filter((g) => g.trackLessons.length > 0);

              const sharedAndCheckpoints = stageLessons.filter(
                (l) => l.checkpoint || l.track === 'both'
              );

              const filteredFlat =
                effectiveFilter === 'all'
                  ? stageLessons
                  : effectiveFilter === 'both'
                    ? sharedAndCheckpoints
                    : stageLessons.filter(
                        (l) =>
                          l.track === effectiveFilter ||
                          ((effectiveFilter === 'en' || effectiveFilter === 'jp') &&
                            l.track === 'both')
                      );

              if (effectiveFilter !== 'all' && filteredFlat.length === 0) return null;

              return (
                <section
                  key={stage.id}
                  id={`chang-${stage.number}`}
                  className="stage-accordion"
                  data-expanded={isExpanded}
                  data-current={isCurrent}
                  aria-label={`Chặng ${stage.number}: ${stage.title}`}
                >
                  <button
                    type="button"
                    className="stage-accordion__trigger"
                    aria-expanded={isExpanded}
                    aria-controls={`stage-panel-${stage.id}`}
                    onClick={() => toggleStage(stage.id)}
                  >
                    <span className="stage-accordion__main">
                      <span className="stage-accordion__badges">
                        <span className={`tag ${allStageDone ? 'tag--ok' : isCurrent ? 'tag--both' : 'tag--line'}`}>
                          Chặng {stage.number}/{stages.length}
                        </span>
                        <span className="muted num" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                          {meta.weeksLabel}
                        </span>
                        <span className="muted" style={{ fontSize: '0.8125rem' }}>
                          {cleanCopy(meta.shortGoal)}
                        </span>
                      </span>

                      <span className="stage-accordion__title">
                        Chặng {stage.number}: {stage.title}
                      </span>

                      <span className="stage-accordion__quant">{cleanCopy(meta.quantTargetVi)}</span>

                      <span className="stage-accordion__memory">
                        <strong>Chìa khoá nhớ:</strong> {cleanCopy(meta.memoryRule)}
                      </span>

                      <span className="margin-callout margin-callout--ok">
                        <span className="margin-callout__label">Mốc đạt chuẩn</span>
                        <span className="margin-callout__text" style={{ fontSize: '0.84rem' }}>
                          {cleanCopy(meta.passGateVi)}
                        </span>
                      </span>
                    </span>

                    <span className="stage-accordion__right">
                      <span className="stage-accordion__stats">
                        <span className="num" style={{ fontSize: '0.875rem', fontWeight: 700, color: allStageDone ? 'var(--ok)' : 'var(--ink)' }}>
                          {done}/{total} bài
                        </span>
                        <span className="muted num" style={{ fontSize: '0.75rem', fontWeight: 500 }}>
                          khoảng {formatMinutes(stageLessons.reduce((a, l) => a + l.minutes, 0))}
                        </span>
                        <span className="meter" style={{ width: 88, marginTop: 2 }} aria-hidden>
                          <span
                            className={`meter__fill ${allStageDone ? 'meter__fill--ok' : ''}`}
                            style={{ display: 'block', width: `${Math.max(done > 0 ? 12 : 0, pct)}%` }}
                          />
                        </span>
                      </span>
                      <ChevronDown aria-hidden className="stage-accordion__chev" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id={`stage-panel-${stage.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={accordionMotion}
                        style={{ overflow: 'hidden' }}
                      >
                        <div className="stage-accordion__body">
                          {prefs.studyMode === 'single' ? (
                            <ol className="ledger-list">
                              {stageLessons.map(renderLessonRow)}
                            </ol>
                          ) : effectiveFilter === 'all' ? (
                            <div
                              className={`track-columns${
                                perLanguageTracks.length <= 1 ? ' track-columns--single' : ''
                              }`}
                            >
                              {perLanguageTracks.map(({ cfg, trackLessons }) => (
                                <div key={cfg.id} className="track-col">
                                  <div className="track-col__head">
                                    <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--ink)' }}>
                                      Nhánh {cfg.nameVi} ({cfg.levelRange})
                                    </span>
                                    <span className="muted num" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                                      {trackLessons.length} bài
                                    </span>
                                  </div>
                                  <ol className="ledger-list">
                                    {trackLessons.map(renderLessonRow)}
                                  </ol>
                                </div>
                              ))}

                              {sharedAndCheckpoints.length > 0 && (
                                <div className="track-col track-col--full">
                                  <div className="track-col__head">
                                    <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--ink)' }}>
                                      Hội tụ song ngữ và kiểm tra chốt chặng
                                    </span>
                                    <span className="muted num" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                                      {sharedAndCheckpoints.length} bài
                                    </span>
                                  </div>
                                  <ol className="ledger-list">
                                    {sharedAndCheckpoints.map(renderLessonRow)}
                                  </ol>
                                </div>
                              )}
                            </div>
                          ) : (
                            <ol className="ledger-list">
                              {filteredFlat.map(renderLessonRow)}
                            </ol>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </section>
              );
            })}
          </div>
        </>
      )}

      {/* ====================================================================
          VIEW 2: LỊCH 24 TUẦN THỰC CHIẾN (HAIRLINE LEDGER)
          ==================================================================== */}
      {effectiveView === 'weeks24' && showWeeks24Tab && (
        <>
          <section className="desk-sheet desk-sheet--flat" aria-labelledby="weeks24-title">
            <div className="card__head" style={{ marginBottom: 10 }}>
              <div>
                <h2 id="weeks24-title" className="section-title">
                  Bản đồ hành động theo tuần ({activeModeLabel})
                </h2>
                <p className="muted" style={{ margin: '3px 0 0', fontSize: '0.84rem' }}>
                  Đánh dấu từng tuần khi bạn đạt đầu ra thực tế, hoặc bấm thẳng vào bài học tương ứng.
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                <SpringTabs
                  options={PACE_OPTIONS}
                  value={prefs.studyPace}
                  onChange={setStudyPace}
                  ariaLabel="Nhịp học mỗi ngày"
                  size="sm"
                />
                <span className="muted num" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                  {checkedScopedCount}/{totalWeeks} tuần đạt chuẩn
                </span>
              </div>
            </div>

            <div className="meter" aria-hidden>
              <div
                className="meter__fill meter__fill--ok"
                style={{
                  width: `${Math.min(100, Math.round((checkedScopedCount / totalWeeks) * 100))}%`,
                }}
              />
            </div>
          </section>

          {STAGES.map((stage) => {
            const meta = getStageMetaForLanguages(stage.id, prefs.activeLanguages);
            const stageWeeks = scopedWeeks.filter((w) => w.stageId === stage.id);
            if (stageWeeks.length === 0) return null;
            const stageChecked = stageWeeks.filter((w) => checkedWeeks.includes(w.week)).length;

            return (
              <section
                key={stage.id}
                className="weeks-stage-group"
                aria-labelledby={`weeks-stage-${stage.id}`}
              >
                <header className="weeks-stage-group__head">
                  <div style={{ display: 'grid', gap: 4 }}>
                    <div className="muted num" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                      {meta.weeksLabel}, {stageChecked}/{stageWeeks.length} tuần xong
                    </div>
                    <h3
                      id={`weeks-stage-${stage.id}`}
                      style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.018em' }}
                    >
                      Chặng {stage.number}: {stage.title}
                    </h3>
                    <span className="stage-accordion__quant">{cleanCopy(meta.quantTargetVi)}</span>
                  </div>
                  <div className="margin-callout margin-callout--ok">
                    <span className="margin-callout__label">Mốc đạt chuẩn</span>
                    <span className="margin-callout__text" style={{ fontSize: '0.84rem' }}>
                      {cleanCopy(meta.passGateVi)}
                    </span>
                  </div>
                </header>

                <ol className="ledger-list">
                  {stageWeeks.map((w) => {
                    const checked = checkedWeeks.includes(w.week);
                    return (
                      <li key={w.week} className="ledger-row week-ledger-row" data-state={checked ? 'done' : 'todo'}>
                        <button
                          type="button"
                          className="week-check-btn"
                          aria-pressed={checked}
                          aria-label={
                            checked
                              ? `Bỏ đánh dấu hoàn thành Tuần ${w.week}`
                              : `Đánh dấu hoàn thành Tuần ${w.week}`
                          }
                          onClick={() => toggleWeekMilestone(w.week)}
                        >
                          <Check aria-hidden />
                        </button>

                        <div className="ledger-row__main">
                          <div className="ledger-row__title">
                            <span className="muted num" style={{ marginRight: 8, fontSize: '0.84rem' }}>
                              Tuần {String(w.week).padStart(2, '0')}
                            </span>
                            {prefs.studyMode === 'single'
                              ? w.scopedLessonIds
                                  .map((lid) => lessons.find((l) => l.id === lid)?.title)
                                  .filter(Boolean)
                                  .join(' và ')
                              : cleanCopy(w.title)}
                          </div>
                          <div className="ledger-row__note">
                            {prefs.studyMode === 'bilingual' && enOn && jaOn
                              ? cleanCopy(w.taskVi)
                              : w.scopedLessonIds
                                  .map((lid) => {
                                    const l = lessons.find((x) => x.id === lid);
                                    return l ? cleanCopy(getLessonHook(l.id, l.summary)) : '';
                                  })
                                  .filter(Boolean)[0] ?? cleanCopy(w.taskVi)}
                          </div>

                          <div className="welcome-preview-links" style={{ marginTop: 6 }}>
                            {w.scopedLessonIds.map((lid) => {
                              const lesson = lessons.find((l) => l.id === lid);
                              const isDone = Boolean(progress.completed[lid]);
                              if (!lesson) return null;
                              return (
                                <a
                                  key={lid}
                                  href={`#/bai/${encodeURIComponent(lid)}`}
                                  className="welcome-preview-link"
                                  style={isDone ? { color: 'var(--ok)' } : undefined}
                                >
                                  {isDone && <Check aria-hidden width={12} height={12} style={{ verticalAlign: '-1px', marginRight: 3 }} />}
                                  Bài {lesson.displayNumber ?? lesson.number}: {lesson.title}
                                </a>
                              );
                            })}
                          </div>
                        </div>

                        <span className="ledger-row__meta">
                          {jaOn ? `Kanji ${w.kanjiTarget}` : `${w.scopedLessonIds.length} bài`}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </>
      )}

      {/* ====================================================================
          VIEW 3: 4 KỶ LUẬT & PHAO NHỚ GỐC
          ==================================================================== */}
      {effectiveView === 'rules' && (
        <>
          <section className="desk-sheet desk-sheet--flat" aria-labelledby="disciplines-title">
            <div className="card__head">
              <h2 id="disciplines-title" className="section-title">
                Bốn kỷ luật hành động chống học vẹt ({activeModeLabel})
              </h2>
            </div>

            <ol className="ledger-list">
              {disciplineRules.map((d) => (
                <li key={d.id} className="ledger-row" style={{ gridTemplateColumns: '40px minmax(0, 1fr) auto' }}>
                  <span className="ledger-row__index">{String(d.number).padStart(2, '0')}</span>
                  <div className="ledger-row__main">
                    <span className="ledger-row__title">{cleanCopy(d.title)}</span>
                    <span className="ledger-row__note">{cleanCopy(d.ruleVi)}</span>
                    <div className="margin-callout margin-callout--ochre" style={{ marginTop: 6 }}>
                      <span className="margin-callout__label">Áp dụng ngay</span>
                      <span className="margin-callout__text" style={{ fontSize: '0.84rem' }}>
                        {cleanCopy(d.actionTipVi)}
                      </span>
                    </div>
                  </div>
                  {d.number === 1 && jaOn ? (
                    <button
                      type="button"
                      className={`btn btn--sm ${prefs.showRomaji ? 'btn--primary' : 'btn--secondary'}`}
                      onClick={() => updatePreferences({ showRomaji: !prefs.showRomaji })}
                    >
                      <EyeOff aria-hidden width={13} height={13} />
                      {prefs.showRomaji ? 'Tắt Romaji' : 'Đã tắt Romaji'}
                    </button>
                  ) : (
                    <span />
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section className="desk-sheet desk-sheet--flat" aria-labelledby="closed-loop-title">
            <div className="card__head">
              <div>
                <h2 id="closed-loop-title" className="section-title">
                  Quy trình bốn bước khép kín mỗi ngày
                </h2>
                <p className="muted" style={{ margin: '3px 0 0', fontSize: '0.825rem' }}>
                  Chuyển đổi linh hoạt giữa nhịp thư thả mỗi ngày và nhịp thực chiến chuyên sâu.
                </p>
              </div>

              <SpringTabs
                options={PACE_OPTIONS}
                value={prefs.studyPace}
                onChange={setStudyPace}
                ariaLabel="Chọn quỹ thời gian học mỗi ngày"
                size="sm"
              />
            </div>

            <ol className="ledger-list">
              {DAILY_CLOSED_LOOP_STEPS.map((step) => {
                const mins =
                  prefs.studyPace === 'intensive' ? step.intensiveMinutes : step.steadyMinutes;
                const stepTitle =
                  step.order === 2 && !jaOn
                    ? 'Nạp bài mới và từ vựng trong câu'
                    : step.title;
                const stepHow =
                  step.order === 2 && !jaOn
                    ? 'Nắm công thức nhớ một dòng, xem ví dụ chuẩn ngữ cảnh và lưu cụm từ thực tế vào thẻ ôn.'
                    : step.howVi;
                return (
                  <li key={step.order} className="ledger-row">
                    <span className="ledger-row__index">{String(step.order).padStart(2, '0')}</span>
                    <div className="ledger-row__main">
                      <span className="ledger-row__title">{stepTitle}</span>
                      <span className="ledger-row__note">{stepHow}</span>
                    </div>
                    <span className="ledger-row__meta">{mins}</span>
                  </li>
                );
              })}
            </ol>

            <div className="margin-callout margin-callout--ok" style={{ marginTop: 14 }}>
              <span className="margin-callout__label">
                {SUNDAY_REVIEW_RULE.title} ({prefs.studyPace === 'intensive'
                  ? SUNDAY_REVIEW_RULE.intensiveMinutes
                  : SUNDAY_REVIEW_RULE.steadyMinutes})
              </span>
              <p className="margin-callout__text" style={{ fontSize: '0.875rem' }}>
                {SUNDAY_REVIEW_RULE.ruleVi}
              </p>
            </div>
          </section>

          <section className="desk-sheet desk-sheet--flat" aria-labelledby="golden-rules-title">
            <div className="card__head" style={{ marginBottom: 10 }}>
              <h2 id="golden-rules-title" className="section-title">
                Phao nhớ nhanh bốn quy tắc ngữ pháp gốc
              </h2>
            </div>

            <ol className="ledger-list">
              {goldenRules.map((rule) => {
                const cleanEn = rule.formulaEn?.replace(/^EN:\s*/i, '');
                const cleanJp = rule.formulaJp?.replace(/^JP:\s*/i, '');
                const singleLangBadge =
                  prefs.studyMode === 'single'
                    ? LANGUAGE_BY_ID[prefs.activeLanguages[0]].badgeCode
                    : 'EN';

                return (
                  <li key={rule.id} className="ledger-row" style={{ gridTemplateColumns: '40px minmax(0, 1fr)' }}>
                    <span className="ledger-row__index">{String(rule.number).padStart(2, '0')}</span>
                    <div className="ledger-row__main" style={{ gap: 6 }}>
                      <span className="ledger-row__title">{cleanCopy(rule.title)}</span>
                      {(cleanEn || cleanJp) && (
                        <div className="formula-pills">
                          {cleanEn && (
                            <div className="formula-pill formula-pill--en">
                              <span className="formula-pill__lang">{singleLangBadge}</span>
                              <span>{cleanEn}</span>
                            </div>
                          )}
                          {cleanJp && (
                            <div className="formula-pill formula-pill--jp">
                              <span className="formula-pill__lang">
                                {prefs.studyMode === 'single'
                                  ? LANGUAGE_BY_ID[prefs.activeLanguages[0]].badgeCode
                                  : 'JP'}
                              </span>
                              <span lang={jaOn ? 'ja' : undefined}>{cleanJp}</span>
                            </div>
                          )}
                        </div>
                      )}
                      <span className="ledger-row__note">{cleanCopy(rule.ruleVi)}</span>
                      <span className="muted" style={{ fontSize: '0.8125rem' }}>
                        <strong>Ví dụ:</strong> {cleanCopy(rule.exampleVi)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      )}

      {/* COLLAPSIBLE MODULAR EXPANSION STUDIO & BACKUP AT BOTTOM */}
      <details className="card expansion-drawer">
        <summary className="expansion-drawer__summary">
          <div style={{ display: 'grid', gap: 2 }}>
            <span
              className="section-title"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <PackagePlus aria-hidden width={18} height={18} style={{ color: 'var(--ink)' }} />
              Kho bổ sung nội dung và sao lưu dữ liệu
            </span>
            <span className="muted" style={{ fontSize: '0.8125rem' }}>
              Bật thêm gói chủ đề mở rộng, tự soạn bài riêng (6 ngôn ngữ) hoặc sao lưu tiến độ (.json)
            </span>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <span className="muted num" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
              +{expansions.enabledPackIds.length + expansions.userLessons.length} bài mở thêm
            </span>
            <ChevronDown aria-hidden className="expansion-drawer__chev" />
          </div>
        </summary>

        <div className="expansion-drawer__body">
          {(enOn || jaOn) && (
            <>
              <p className="muted" style={{ margin: '0 0 14px', fontSize: '0.875rem' }}>
                Đi chắc các bài nền tảng trước, rồi bật thêm từng chủ đề thực tế dưới đây khi cần.
              </p>

              <div className="expansion-packs-grid" style={{ marginBottom: 16 }}>
                {CURATED_EXPANSION_PACKS.map((pack) => {
                  const active = expansions.enabledPackIds.includes(pack.id);
                  return (
                    <div
                      key={pack.id}
                      className="well"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <span className="muted num" style={{ fontSize: '0.75rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                          Chặng {pack.stage.slice(1)}, {pack.minutes} phút
                        </span>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{pack.title}</div>
                        <div className="muted" style={{ fontSize: '0.8125rem', marginTop: 4 }}>
                          {pack.description}
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`btn btn--sm ${active ? 'btn--secondary' : 'btn--primary'}`}
                        aria-pressed={active}
                        onClick={() => toggleExpansionPack(pack.id)}
                      >
                        {active ? (
                          <>
                            <Check aria-hidden /> Đã gắn vào lộ trình
                          </>
                        ) : (
                          <>
                            <Plus aria-hidden /> Bật thêm gói này
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div
            style={{
              paddingTop: enOn || jaOn ? 16 : 0,
              borderTop: enOn || jaOn ? '1px solid var(--rule)' : undefined,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              aria-expanded={authorOpen}
              onClick={() => setAuthorOpen((v) => !v)}
            >
              <Plus aria-hidden />
              {authorOpen ? 'Đóng khung tự soạn bài' : 'Tự soạn bài riêng (6 ngôn ngữ)'}
            </button>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className="btn btn--secondary btn--sm" onClick={exportBackup}>
                <Download aria-hidden /> Tải bản sao lưu (.json)
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => fileRef.current?.click()}
              >
                <Upload aria-hidden /> Khôi phục từ tệp
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void importBackup(f);
                  e.currentTarget.value = '';
                }}
              />
            </div>
          </div>

          {backupMsg && (
            <p role="status" className="muted" style={{ margin: '10px 0 0', fontSize: '0.8125rem' }}>
              {backupMsg}
            </p>
          )}

          {authorOpen && (
            <CustomLessonAuthorForm
              defaultLang={prefs.activeLanguages[0] ?? 'en'}
              onSaved={() => setAuthorOpen(false)}
            />
          )}
        </div>
      </details>
    </div>
  );
}

function CustomLessonAuthorForm({
  defaultLang,
  onSaved,
}: {
  defaultLang: StudyLanguageId;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState('');
  const [stage, setStage] = useState<StageId>('s3');
  const [langId, setLangId] = useState<StudyLanguageId>(defaultLang);
  const [foreignSentence, setForeignSentence] = useState('');
  const [foreignReading, setForeignReading] = useState('');
  const [viNatural, setViNatural] = useState('');
  const [viLiteralTrap, setViLiteralTrap] = useState('');
  const [whyNote, setWhyNote] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const selectedCfg = LANGUAGE_BY_ID[langId];

  return (
    <form
      className="well blur-swap form-grid"
      style={{ marginTop: 14 }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim() || !viNatural.trim() || !foreignSentence.trim()) {
          setErr('Cần có Tiêu đề, Câu mẫu ngoại ngữ và Nghĩa Tiếng Việt chuẩn.');
          return;
        }
        const track: Track = selectedCfg.trackKey;
        const id = addCustomUserLesson({
          title,
          summary: `Bài tự bổ sung (${selectedCfg.nameVi}): ${viNatural.trim()}`,
          stage,
          track,
          en: langId === 'en' ? foreignSentence : undefined,
          enIpa: langId === 'en' ? foreignReading : undefined,
          jp: langId === 'ja' ? foreignSentence : undefined,
          romaji: langId === 'ja' ? foreignReading : undefined,
          targetLang: langId !== 'en' && langId !== 'ja' ? langId : undefined,
          targetText: langId !== 'en' && langId !== 'ja' ? foreignSentence : undefined,
          targetReading: langId !== 'en' && langId !== 'ja' ? foreignReading : undefined,
          viNatural,
          viLiteralTrap,
          whyNote,
        });
        onSaved();
        window.location.hash = `#/bai/${encodeURIComponent(id)}`;
      }}
    >
      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
        Tạo bài học nhỏ vào lộ trình cá nhân
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
        <div>
          <label className="field-label" htmlFor="cl-title">
            Tên bài học
          </label>
          <input
            id="cl-title"
            className="input"
            value={title}
            placeholder="VD: Hỏi mật khẩu Wi-Fi ở quán"
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="cl-lang">
            Ngôn ngữ bài học
          </label>
          <select
            id="cl-lang"
            className="select"
            style={{ width: '100%' }}
            value={langId}
            onChange={(e) => setLangId(e.target.value as StudyLanguageId)}
          >
            {LANGUAGE_CATALOG.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameVi} ({c.nativeName})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="cl-stage">
            Gắn vào chặng
          </label>
          <select
            id="cl-stage"
            className="select"
            style={{ width: '100%' }}
            value={stage}
            onChange={(e) => setStage(e.target.value as StageId)}
          >
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                Chặng {s.number}: {s.title}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="cl-foreign">
          Câu mẫu {selectedCfg.nameVi}
        </label>
        <input
          id="cl-foreign"
          className="input"
          lang={langId}
          value={foreignSentence}
          placeholder={`Nhập câu ${selectedCfg.nameVi} cần học…`}
          onChange={(e) => setForeignSentence(e.target.value)}
        />
      </div>
      <div>
        <label className="field-label" htmlFor="cl-reading">
          Phiên âm ({selectedCfg.romanizationLabel ?? 'cách đọc'}, tuỳ chọn)
        </label>
        <input
          id="cl-reading"
          className="input"
          value={foreignReading}
          placeholder="VD: IPA, Pinyin, Romaji, Romaja…"
          onChange={(e) => setForeignReading(e.target.value)}
        />
      </div>
      <div>
        <label className="field-label" htmlFor="cl-vi">
          Nghĩa Tiếng Việt tự nhiên
        </label>
        <input
          id="cl-vi"
          className="input"
          value={viNatural}
          placeholder="VD: Cho tôi xin mật khẩu Wi-Fi được không ạ?"
          onChange={(e) => setViNatural(e.target.value)}
        />
      </div>
      <div>
        <label className="field-label" htmlFor="cl-trap">
          Bẫy hiểu sai cần tránh (tuỳ chọn)
        </label>
        <input
          id="cl-trap"
          className="input"
          value={viLiteralTrap}
          placeholder="VD: Nghĩa ghép từng chữ dễ bị hiểu lệch"
          onChange={(e) => setViLiteralTrap(e.target.value)}
        />
      </div>
      <div>
        <label className="field-label" htmlFor="cl-why">
          Ghi chú ngữ pháp ngắn (tuỳ chọn)
        </label>
        <input
          id="cl-why"
          className="input"
          value={whyNote}
          placeholder="VD: Công thức hoặc ngữ cảnh lịch sự cần nhớ."
          onChange={(e) => setWhyNote(e.target.value)}
        />
      </div>
      {err && (
        <p role="alert" style={{ margin: 0, color: 'var(--red)', fontSize: '0.8125rem' }}>
          {err}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn--primary btn--sm">
          Lưu và mở bài vừa tạo
        </button>
      </div>
    </form>
  );
}

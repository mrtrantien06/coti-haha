import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  EyeOff,
  Globe2,
  Layers,
  Search,
  TriangleAlert,
} from 'lucide-react';
import {
  isLanguageActive,
  setStudyPace,
  updatePreferences,
  usePreferences,
  type StudyPace,
} from '../app/preferences';
import { markTask, todayKey, useProgress } from '../app/progress';
import { useAuth } from '../app/auth';
import { dueCount, useCards } from '../app/cards';
import {
  bridgeOfTheDay,
  nextLesson,
  overall,
  stageProgress,
  trapOfTheDay,
} from '../app/plan';
import { stageOf } from '../course/curriculum';
import { useScopedLessons } from '../course/customPacks';
import {
  LANGUAGE_BY_ID,
  POLYGLOT_PHONETICS_BOARDS,
  formatActiveLanguagesLabel,
  trackToLanguageId,
} from '../course/languages';
import {
  DAILY_CLOSED_LOOP_STEPS,
  SUNDAY_REVIEW_RULE,
  getGoldenRulesForLanguages,
  getLessonHook,
  getStageMetaForLanguages,
} from '../course/newbieGuide';
import { getNotebookPagesForContext } from '../course/notebookData';
import type { StudyLanguageId } from '../course/types';
import { BridgeCard } from '../ui/Blocks';
import { openLanguageSwitcher } from '../ui/LanguageSwitcherModal';
import { openQuickLookup } from '../ui/QuickLookupModal';
import { SpringTabs } from '../ui/SpringTabs';
import { openStudyNotebook } from '../ui/StudyNotebookDrawer';
import {
  AddCard,
  Audio,
  formatMinutes,
  highlight,
  isCjkLang,
  trackLabel,
} from '../ui/primitives';

const TODAY_PACE_TABS: readonly { id: StudyPace; label: string }[] = [
  { id: 'steady', label: 'Nhịp 25′ Không gấp' },
  { id: 'intensive', label: 'Nhịp 90′ Chuẩn 24 tuần' },
];

export function TodayPage() {
  const lessons = useScopedLessons();
  const progress = useProgress();
  const prefs = usePreferences();
  const auth = useAuth();
  const cards = useCards();
  const [quickQuery, setQuickQuery] = useState('');

  const due = dueCount(cards);
  const next = nextLesson(progress, lessons);
  const nextNum = next.displayNumber ?? next.number;
  const stage = stageOf(next);
  const stageMeta = getStageMetaForLanguages(stage.id, prefs.activeLanguages);
  const stages = stageProgress(progress, lessons).filter((s) => s.total > 0);
  const ov = overall(progress, lessons);

  const defaultNbPageId = useMemo(
    () =>
      getNotebookPagesForContext(prefs.activeLanguages, stage.id, next.id)
        .defaultPageId,
    [prefs.activeLanguages, stage.id, next.id]
  );

  const enOn = isLanguageActive(prefs, 'en');
  const jaOn = isLanguageActive(prefs, 'ja');
  const activeModeLabel = formatActiveLanguagesLabel(
    prefs.activeLanguages,
    prefs.studyMode
  );

  const trap = trapOfTheDay(prefs.activeLanguages);
  const bridge = bridgeOfTheDay();
  const goldenRules = getGoldenRulesForLanguages(prefs.activeLanguages);

  const isSunday = new Date().getDay() === 0;
  const shouldWeanRomaji =
    jaOn &&
    (next.track === 'jp' || next.track === 'both' || !enOn) &&
    prefs.showRomaji &&
    (next.id === 'cai-romaji-kanji-so' || next.stage !== 's1');

  const nextLangId = trackToLanguageId(next.track);
  const alternateTrackLesson =
    prefs.studyMode === 'bilingual'
      ? lessons.find((l) => {
          if (l.checkpoint || progress.completed[l.id] || l.id === next.id) return false;
          const lid = trackToLanguageId(l.track);
          return lid !== null && lid !== nextLangId && prefs.activeLanguages.includes(lid);
        })
      : undefined;

  const countForLang = (langId: StudyLanguageId) => {
    const cfg = LANGUAGE_BY_ID[langId];
    const matching = lessons.filter(
      (l) =>
        l.track === cfg.trackKey ||
        (l.track === 'both' && (langId === 'en' || langId === 'ja'))
    );
    const done = matching.filter((l) => progress.completed[l.id]).length;
    return { done, total: matching.length };
  };

  const finishedLoopStep = (order: 1 | 2 | 3 | 4) => {
    const taskId = `loop-${order}`;
    if (progress.today.done.includes(taskId)) return true;
    if (order === 1) return due === 0 && progress.today.done.includes('review');
    if (order === 2 || order === 4) {
      const r = progress.completed[next.id];
      return Boolean(r && todayKey(new Date(r.at)) === todayKey());
    }
    return false;
  };

  const loopDoneCount = DAILY_CLOSED_LOOP_STEPS.filter((s) =>
    finishedLoopStep(s.order)
  ).length;
  const resumed = progress.lastLessonId === next.id && !progress.completed[next.id];

  const stepTargetHref = (order: 1 | 2 | 3 | 4) => {
    if (order === 1) return '#/on-tap';
    if (order === 2) return `#/bai/${encodeURIComponent(next.id)}`;
    if (order === 3) return '#cau-bay';
    return `#/bai/${encodeURIComponent(next.id)}`;
  };

  const scriptHrefForLang = (langId: StudyLanguageId) =>
    langId === 'ja' ? '#/am-va-chu/hiragana' : `#/am-va-chu/${langId}`;

  const primaryPolyBoard = POLYGLOT_PHONETICS_BOARDS[prefs.activeLanguages[0]];
  const firstName = auth.user?.name.trim().split(/\s+/).slice(-1)[0] ?? '';

  return (
    <div className="today-workspace">
      <h1 className="sr-only">Bàn học hôm nay</h1>

      {auth.user && (
        <p className="today-greeting">
          Chào <strong>{firstName || auth.user.name}</strong>, bài học hôm nay đã sẵn sàng (đã hoàn thành{' '}
          <span className="num">
            {ov.done}/{ov.total}
          </span>{' '}
          bài).
        </p>
      )}

      {/* BAND 1: CALM EDITORIAL FOCUS BAND (7fr Primary Sheet / 5fr 5-Stage Ledger) */}
      <div className="today-focus-band">
        <div className="today-desk-grid">
          <section className="desk-sheet today-primary-sheet" aria-labelledby="hero-next-title">
            <div className="today-primary-sheet__meta">
              <span>
                Chặng {stage.number}/{stages.length} ({stageMeta.weeksLabel})
              </span>
              <span>
                Bài {nextNum}/{lessons.length}
              </span>
              <span>{trackLabel(next.track)}</span>
              <span className="num">{next.minutes} phút</span>
            </div>

            <h2 id="hero-next-title" className="today-primary-sheet__title">
              {next.title}
            </h2>
            <p className="today-primary-sheet__summary">{next.summary}</p>

            <div className="margin-callout margin-callout--ochre">
              <span className="margin-callout__label">Ghi nhớ nhanh</span>
              <p className="margin-callout__text">{getLessonHook(next.id, next.summary)}</p>
            </div>

            <div className="today-primary-sheet__actions">
              <a
                className="btn btn--primary"
                href={`#/bai/${encodeURIComponent(next.id)}`}
              >
                {resumed ? `Tiếp tục Bài ${nextNum}` : `Học Bài ${nextNum}`}
              </a>

              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => openStudyNotebook(defaultNbPageId)}
              >
                <BookOpen aria-hidden width={16} height={16} />
                Mở Vở ghi
              </button>
            </div>

            {alternateTrackLesson && (
              <div style={{ marginTop: 10 }}>
                <a
                  className="text-btn"
                  style={{
                    border: 0,
                    background: 'transparent',
                    padding: '4px 0',
                    boxShadow: 'none',
                    color: 'var(--ink-2)',
                    fontSize: '0.84rem',
                  }}
                  href={`#/bai/${encodeURIComponent(alternateTrackLesson.id)}`}
                >
                  Hoặc chuyển nhánh {trackLabel(alternateTrackLesson.track)}: Bài{' '}
                  {alternateTrackLesson.displayNumber ?? alternateTrackLesson.number}
                </a>
              </div>
            )}
          </section>

          <aside className="desk-sheet desk-sheet--flat today-rail-sheet" aria-label="Tiến độ lộ trình đang chọn">
            <div className="today-rail-sheet__head">
              <div>
                <div className="desk-sheet__kicker" style={{ marginBottom: 2 }}>
                  {activeModeLabel}
                </div>
                <div className="muted num" style={{ fontSize: '0.8125rem' }}>
                  {ov.done}/{ov.total} bài, còn khoảng {formatMinutes(ov.minutesLeft)}
                </div>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={openLanguageSwitcher}
              >
                <Globe2 aria-hidden /> Đổi chế độ học
              </button>
            </div>

            <ol className="ledger-list">
              {stages.map((s) => {
                const isCurrent = s.stage.id === stage.id;
                const allDone = s.done === s.total && s.total > 0;
                return (
                  <li key={s.stage.id}>
                    <a
                      href="#/lo-trinh"
                      className="ledger-row today-stage-row"
                      data-state={allDone ? 'done' : isCurrent ? 'now' : 'todo'}
                    >
                      <span className="ledger-row__index">
                        {allDone ? <Check aria-hidden width={14} height={14} /> : String(s.stage.number).padStart(2, '0')}
                      </span>
                      <span className="ledger-row__main">
                        <span className="ledger-row__title">{s.stage.title}</span>
                      </span>
                      <span className="ledger-row__meta">
                        {s.done}/{s.total}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>

        {shouldWeanRomaji && (
          <div className="today-wean-line" role="region" aria-label="Nhắc kỷ luật tắt Romaji">
            <span>
              <strong>Kỷ luật Tuần 4+:</strong> Đã qua giai đoạn làm quen, nên tắt Romaji để nhận diện thẳng chữ Kana.
            </span>
            <button
              type="button"
              className="text-btn"
              onClick={() => updatePreferences({ showRomaji: false })}
            >
              <EyeOff aria-hidden width={14} height={14} />
              Tắt Romaji ngay
            </button>
          </div>
        )}
      </div>

      {/* BAND 2: LOWER DESK GRID (4-Step Daily Ledger / Quick Lookup + Active Languages + SRS) */}
      <div className="today-desk-grid">
        <section aria-labelledby="plan-title" style={{ minWidth: 0 }}>
          <div className="desk-section-head">
            <div>
              <h2 id="plan-title" className="section-title" style={{ fontSize: '1.125rem' }}>
                Quy trình 4 bước hôm nay
              </h2>
              <span className="muted num" style={{ fontSize: '0.8125rem' }}>
                Đã xong {loopDoneCount}/4 bước
              </span>
            </div>
            <SpringTabs
              options={TODAY_PACE_TABS}
              value={prefs.studyPace}
              onChange={setStudyPace}
              ariaLabel="Chọn nhịp học mỗi ngày"
              size="sm"
            />
          </div>

          {isSunday && (
            <div className="margin-callout margin-callout--ok" style={{ marginBottom: 12 }}>
              <span className="margin-callout__label">
                {SUNDAY_REVIEW_RULE.title} ({prefs.studyPace === 'intensive'
                  ? SUNDAY_REVIEW_RULE.intensiveMinutes
                  : SUNDAY_REVIEW_RULE.steadyMinutes})
              </span>
              <p className="margin-callout__text" style={{ fontSize: '0.875rem' }}>
                {SUNDAY_REVIEW_RULE.ruleVi}
              </p>
            </div>
          )}

          <ol className="ledger-list">
            {DAILY_CLOSED_LOOP_STEPS.map((step) => {
              const taskId = `loop-${step.order}`;
              const done = finishedLoopStep(step.order);
              const mins =
                prefs.studyPace === 'intensive' ? step.intensiveMinutes : step.steadyMinutes;
              const href = stepTargetHref(step.order);
              const stepTitle =
                step.order === 2 && !jaOn
                  ? 'Nạp bài mới và từ vựng trong câu'
                  : step.title;
              const stepHow =
                step.order === 2 && !jaOn
                  ? 'Nắm công thức nhớ một dòng, xem ví dụ chuẩn ngữ cảnh và lưu cụm từ thực tế vào thẻ ôn.'
                  : step.howVi;

              return (
                <li key={step.order} className="ledger-row today-loop-row" data-state={done ? 'done' : 'todo'}>
                  <button
                    type="button"
                    className="plan__check"
                    aria-pressed={done}
                    aria-label={
                      done ? `Bỏ đánh dấu: ${stepTitle}` : `Đánh dấu đã xong: ${stepTitle}`
                    }
                    onClick={() => markTask(taskId, !done)}
                  >
                    <Check aria-hidden />
                  </button>
                  <div className="ledger-row__main">
                    {step.order === 3 ? (
                      <a
                        className="ledger-row__title"
                        style={{ textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--ink-3)' : 'var(--ink)' }}
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          document
                            .getElementById('cau-bay')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                      >
                        {String(step.order).padStart(2, '0')} {stepTitle}
                      </a>
                    ) : (
                      <a
                        className="ledger-row__title"
                        style={{ textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--ink-3)' : 'var(--ink)' }}
                        href={href}
                      >
                        {String(step.order).padStart(2, '0')} {stepTitle}
                      </a>
                    )}
                    <span className="ledger-row__note">{stepHow}</span>
                  </div>
                  <span className="ledger-row__meta">{mins}</span>
                </li>
              );
            })}
          </ol>

          {!isSunday && (
            <p className="muted" style={{ margin: '10px 0 0', fontSize: '0.8125rem' }}>
              <strong style={{ color: 'var(--ok)' }}>{SUNDAY_REVIEW_RULE.title}:</strong>{' '}
              {SUNDAY_REVIEW_RULE.ruleVi}
            </p>
          )}
        </section>

        {/* Right Desk Column: Unified Quick Lookup (Ctrl+K) + Active Language Foundations + SRS */}
        <div style={{ display: 'grid', gap: 20, alignContent: 'start', minWidth: 0 }}>
          <section aria-labelledby="quick-tools-h" className="desk-sheet desk-sheet--flat" style={{ display: 'grid', gap: 14 }}>
            <h2 id="quick-tools-h" className="section-title" style={{ margin: 0 }}>
              Tra cứu và Ôn thẻ SM-2
            </h2>

            <form
              className="today-lookup-bar"
              onSubmit={(e) => {
                e.preventDefault();
                if (!quickQuery.trim()) {
                  openQuickLookup();
                  return;
                }
                window.location.hash = `#/dich?q=${encodeURIComponent(quickQuery.trim())}`;
              }}
            >
              <label htmlFor="quick-trans-in" className="sr-only">
                Nhập câu cần dịch sát nghĩa
              </label>
              <input
                id="quick-trans-in"
                className="input"
                value={quickQuery}
                placeholder={`Gõ câu ${prefs.activeLanguages
                  .map((id) => LANGUAGE_BY_ID[id].shortVi)
                  .join(', ')} hoặc Việt...`}
                onChange={(e) => setQuickQuery(e.target.value)}
              />
              <button
                type="button"
                className="kbd-cap"
                onClick={openQuickLookup}
                title="Mở hộp thoại tra nhanh Ctrl+K"
                aria-label="Mở hộp thoại tra nhanh Ctrl+K"
              >
                Ctrl K
              </button>
              <button type="submit" className="btn btn--primary btn--sm">
                Tra
              </button>
            </form>

            <div className="today-srs-row">
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                  {due > 0 ? `${due} thẻ đến hạn ôn hôm nay` : 'Đã ôn hết thẻ hôm nay'}
                </div>
                <div className="muted" style={{ fontSize: '0.8125rem' }}>
                  Đọc to thành tiếng trước khi lật thẻ
                </div>
              </div>
              <a className="btn btn--secondary btn--sm" href="#/on-tap">
                <Layers aria-hidden /> Mở bộ thẻ ({due})
              </a>
            </div>
          </section>

          <section aria-labelledby="foundations-h" style={{ minWidth: 0 }}>
            <h2 id="foundations-h" className="section-title" style={{ fontSize: '1.125rem', marginBottom: 8 }}>
              {prefs.studyMode === 'single'
                ? `Nền móng ${LANGUAGE_BY_ID[prefs.activeLanguages[0]].nameVi}`
                : 'Nền móng các ngôn ngữ đang chọn'}
            </h2>
            <div className="ledger-list">
              {prefs.activeLanguages.map((langId, i) => {
                const cfg = LANGUAGE_BY_ID[langId];
                const stats = countForLang(langId);
                return (
                  <a
                    key={langId}
                    className="ledger-row"
                    href={scriptHrefForLang(langId)}
                  >
                    <span className="ledger-row__index">{String(i + 1).padStart(2, '0')}</span>
                    <span className="ledger-row__main">
                      <span className="ledger-row__title">
                        {cfg.nameVi} ({cfg.levelRange})
                      </span>
                      <span className="ledger-row__note">{cfg.scriptSummaryVi}</span>
                    </span>
                    <span className="ledger-row__meta">
                      {langId === 'ja'
                        ? `${progress.knownKana.length}/46 Kana`
                        : `${stats.done}/${stats.total} bài`}
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* BAND 3: LANGUAGE-SCOPED PRACTICE & RULES */}
      <div className="xray-grid" id="cau-bay">
        {enOn || jaOn ? (
          <>
            <section className="desk-sheet desk-sheet--flat" aria-labelledby="trap-title">
              <div className="card__head" style={{ marginBottom: 8 }}>
                <h2 id="trap-title" className="section-title">
                  Bẫy hiểu sai nghĩa hôm nay
                </h2>
                <span className="tag tag--red">Chống dịch từng chữ</span>
              </div>

              <div className="trap-card__source">
                <span
                  className={trap.lang === 'ja' ? 'jp' : undefined}
                  lang={trap.lang === 'ja' ? 'ja' : 'en'}
                  style={{ fontSize: '1.1875rem' }}
                >
                  {highlight(trap.sentence, trap.highlight)}
                </span>
                <Audio text={trap.sentence} lang={trap.lang === 'ja' ? 'ja' : 'en'} slow />
              </div>
              <p
                className={trap.lang === 'en' ? 'ipa' : 'muted romaji-aid'}
                style={{ margin: '4px 0 0', fontSize: '0.875rem' }}
              >
                {trap.reading}
              </p>

              <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
                <div className="margin-callout margin-callout--red">
                  <span className="margin-callout__label">
                    <TriangleAlert aria-hidden width={13} height={13} style={{ verticalAlign: '-2px' }} /> Dịch từng chữ (sai)
                  </span>
                  <p className="margin-callout__text">{trap.wrongIdeaVi}</p>
                </div>
                <div className="margin-callout margin-callout--ok">
                  <span className="margin-callout__label">
                    <CheckCircle2 aria-hidden width={13} height={13} style={{ verticalAlign: '-2px' }} /> Nghĩa chuẩn thực tế
                  </span>
                  <p className="margin-callout__text" style={{ fontWeight: 600 }}>
                    {trap.rightMeaningVi}
                  </p>
                </div>
              </div>

              <p className="trap-card__why">{trap.explanationVi}</p>

              {isLanguageActive(prefs, trap.companionLang) ? (
                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 12,
                    borderTop: '1px solid var(--rule)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <div className="muted" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                      Cùng ý này trong {trap.companionLang === 'ja' ? 'Tiếng Nhật' : 'Tiếng Anh'}:
                    </div>
                    <span
                      className={trap.companionLang === 'ja' ? 'jp' : undefined}
                      lang={trap.companionLang === 'ja' ? 'ja' : 'en'}
                      style={{ fontWeight: 700 }}
                    >
                      {trap.companionText}
                    </span>{' '}
                    <span
                      className={trap.companionLang === 'ja' ? 'muted romaji-aid' : 'ipa'}
                      style={{ fontSize: '0.8125rem' }}
                    >
                      ({trap.companionReading})
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Audio
                      text={trap.companionText}
                      lang={trap.companionLang === 'ja' ? 'ja' : 'en'}
                      slow
                    />
                    <AddCard
                      card={{
                        type: 'trap',
                        front: trap.sentence,
                        frontReading: trap.reading,
                        frontLang: trap.lang === 'ja' ? 'ja' : 'en',
                        backVi: trap.rightMeaningVi,
                        nuanceNote: trap.explanationVi,
                        exampleJp: trap.companionLang === 'ja' ? trap.companionText : undefined,
                        exampleEn: trap.companionLang === 'en' ? trap.companionText : undefined,
                        source: 'Câu bẫy hôm nay',
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: 12 }}>
                  <AddCard
                    card={{
                      type: 'trap',
                      front: trap.sentence,
                      frontReading: trap.reading,
                      frontLang: trap.lang === 'ja' ? 'ja' : 'en',
                      backVi: trap.rightMeaningVi,
                      nuanceNote: trap.explanationVi,
                      source: 'Câu bẫy hôm nay',
                    }}
                  />
                </div>
              )}
            </section>

            {enOn && jaOn ? (
              <section className="desk-sheet desk-sheet--flat" aria-labelledby="bridge-today-h">
                <div className="card__head" style={{ marginBottom: 8 }}>
                  <h2 id="bridge-today-h" className="section-title">
                    Soi khung câu Anh (S–V–O) và Nhật (S–O–V)
                  </h2>
                </div>
                <BridgeCard b={bridge} />
              </section>
            ) : (
              <section className="desk-sheet desk-sheet--flat" aria-labelledby="focused-rules-h">
                <h2 id="focused-rules-h" className="section-title" style={{ marginBottom: 10 }}>
                  Bốn quy tắc gốc ({activeModeLabel})
                </h2>
                <ol className="ledger-list">
                  {goldenRules.map((r) => (
                    <li key={r.id} className="ledger-row" style={{ gridTemplateColumns: '32px minmax(0, 1fr)' }}>
                      <span className="ledger-row__index" style={{ paddingLeft: 0 }}>
                        {String(r.number).padStart(2, '0')}
                      </span>
                      <div className="ledger-row__main">
                        <span className="ledger-row__title">{r.title}</span>
                        <span className="ledger-row__note">{r.ruleVi}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </>
        ) : (
          <>
            <section className="desk-sheet desk-sheet--flat" aria-labelledby="poly-rules-h">
              <h2 id="poly-rules-h" className="section-title" style={{ marginBottom: 10 }}>
                Bốn quy tắc gốc ({activeModeLabel})
              </h2>
              <ol className="ledger-list">
                {goldenRules.map((r) => (
                  <li key={r.id} className="ledger-row" style={{ gridTemplateColumns: '32px minmax(0, 1fr)' }}>
                    <span className="ledger-row__index" style={{ paddingLeft: 0 }}>
                      {String(r.number).padStart(2, '0')}
                    </span>
                    <div className="ledger-row__main">
                      <span className="ledger-row__title">{r.title}</span>
                      <span className="ledger-row__note">{r.ruleVi}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {primaryPolyBoard && (
              <section className="desk-sheet desk-sheet--flat" aria-labelledby="poly-phonetics-today-h">
                <div className="card__head" style={{ marginBottom: 8 }}>
                  <h2 id="poly-phonetics-today-h" className="section-title">
                    {primaryPolyBoard.title}
                  </h2>
                  <a
                    className="text-btn"
                    href={scriptHrefForLang(primaryPolyBoard.lang)}
                  >
                    Mở bảng đầy đủ
                  </a>
                </div>
                <p className="muted" style={{ margin: '0 0 10px', fontSize: '0.84rem' }}>
                  {primaryPolyBoard.goldenRuleVi}
                </p>
                <ol className="ledger-list">
                  {primaryPolyBoard.groups[0]?.items.slice(0, 4).map((item, idx) => (
                    <li key={item.id} className="ledger-row" style={{ alignItems: 'center' }}>
                      <span className="ledger-row__index">{String(idx + 1).padStart(2, '0')}</span>
                      <div className="ledger-row__main">
                        <div className="ledger-row__title">
                          <span style={{ color: 'var(--cobalt)' }}>{item.symbol}</span>{' '}
                          <span
                            lang={primaryPolyBoard.lang}
                            className={isCjkLang(primaryPolyBoard.lang) ? 'jp' : undefined}
                          >
                            {item.example}
                          </span>{' '}
                          <span className="ipa">({item.exampleReading})</span>
                        </div>
                        <span className="ledger-row__note">
                          {item.meaningVi}, {item.tipVi}
                        </span>
                      </div>
                      <Audio text={item.example} lang={primaryPolyBoard.lang} slow />
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

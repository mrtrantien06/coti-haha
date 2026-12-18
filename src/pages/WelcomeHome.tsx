import { useEffect, useMemo, useState } from 'react';
import { Globe2, Moon, Sun } from 'lucide-react';
import { enterGuestWorkspace, signInWithGoogle, useAuth } from '../app/auth';
import {
  setStudyPace,
  setStudySelection,
  toggleTheme,
  usePreferences,
  type StudyPace,
} from '../app/preferences';
import { LANGUAGE_BY_ID } from '../course/languages';
import { DAILY_CLOSED_LOOP_STEPS, SUNDAY_REVIEW_RULE } from '../course/newbieGuide';
import { getNotebookPagesForContext } from '../course/notebookData';
import { HERO_STUDY_DESK_ART, getSceneArtForLang } from '../course/sceneArt';
import type { StudyLanguageId } from '../course/types';
import {
  WELCOME_ACCOUNT_BENEFITS,
  WELCOME_TRACK_PRESETS,
  getWelcomeInteractiveTrial,
  getWelcomeRoadmapBlueprint,
  getWelcomeTrapDemo,
  type WelcomeTrackPreset,
} from '../course/welcomeBlueprint';
import { openAuthDialog } from '../ui/AuthDialog';
import { BrandMark } from '../ui/BrandMark';
import { openLanguageSwitcher } from '../ui/LanguageSwitcherModal';
import { SpringTabs } from '../ui/SpringTabs';
import { openStudyNotebook } from '../ui/StudyNotebookDrawer';
import { Audio, formatMinutes, isCjkLang } from '../ui/primitives';

type StudioTabId = 'blank' | 'interlinear' | 'notebook';

const PACE_TABS: readonly { id: StudyPace; label: string }[] = [
  { id: 'steady', label: '25 phút Không gấp' },
  { id: 'intensive', label: '90 phút Chuẩn 24 tuần' },
];

const STUDIO_TABS: readonly { id: StudioTabId; label: string }[] = [
  { id: 'blank', label: 'Thử tránh bẫy' },
  { id: 'interlinear', label: 'Mổ câu' },
  { id: 'notebook', label: 'Vở ghi' },
];

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function isPresetActive(
  preset: WelcomeTrackPreset,
  mode: string,
  langs: readonly StudyLanguageId[]
): boolean {
  if (preset.mode !== mode) return false;
  if (preset.langs.length !== langs.length) return false;
  return preset.langs.every((l) => langs.includes(l));
}

function shortPresetLabel(preset: WelcomeTrackPreset): string {
  switch (preset.id) {
    case 'preset-bilingual-en-ja':
      return 'Anh–Nhật';
    case 'preset-single-ja':
      return 'Nhật';
    case 'preset-single-en':
      return 'Anh';
    case 'preset-single-zh':
      return 'Trung';
    case 'preset-single-ko':
      return 'Hàn';
    case 'preset-euro-de-fr':
      return 'Đức/Pháp';
    default:
      return preset.labelVi;
  }
}

function syntaxRoleKey(role: string): 'S' | 'V' | 'O' | undefined {
  if (/\(S\)/i.test(role) || /Chủ ngữ/i.test(role)) return 'S';
  if (/\(V2?\)/i.test(role) || /Động từ/i.test(role)) return 'V';
  if (/\(O\)/i.test(role) || /Tân ngữ/i.test(role)) return 'O';
  return undefined;
}

export function WelcomeHomePage() {
  const auth = useAuth();
  const prefs = usePreferences();
  const [studioTab, setStudioTab] = useState<StudioTabId>('blank');
  const [selectedBlankIdx, setSelectedBlankIdx] = useState<number | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);

  const blueprint = useMemo(
    () => getWelcomeRoadmapBlueprint(prefs.activeLanguages, prefs.studyMode),
    [prefs.activeLanguages, prefs.studyMode]
  );
  const trap = useMemo(() => getWelcomeTrapDemo(prefs.activeLanguages), [prefs.activeLanguages]);
  const trial = useMemo(
    () => getWelcomeInteractiveTrial(prefs.activeLanguages),
    [prefs.activeLanguages]
  );
  const notebookCtx = useMemo(
    () => getNotebookPagesForContext(prefs.activeLanguages),
    [prefs.activeLanguages]
  );
  const sceneArt = useMemo(() => getSceneArtForLang(trial.lang), [trial.lang]);

  useEffect(() => {
    setSelectedBlankIdx(null);
  }, [trial.id]);

  const firstLessonId = blueprint.dayOneSteps[0]?.lessonId;
  const firstName = auth.user?.name.trim().split(/\s+/).slice(-1)[0] ?? '';
  const jaOn = prefs.activeLanguages.includes('ja');
  const sampleNotebookPage = notebookCtx.pages[0];

  const startTrial = (lessonId?: string) => {
    enterGuestWorkspace();
    window.location.hash = lessonId ? `#/bai/${encodeURIComponent(lessonId)}` : '#/';
  };

  const blankAnswered = selectedBlankIdx !== null;
  const blankRight = selectedBlankIdx === trial.correctIndex;
  const blankSlotState = !blankAnswered ? undefined : blankRight ? 'right' : 'wrong';

  return (
    <div className="welcome" data-translatable>
      {/* SIMPLIFIED TOP EDITORIAL HEADER */}
      <header className="welcome-header">
        <a className="brand" href="#/gioi-thieu" aria-label="Coti Haha: Bàn học ngoại ngữ">
          <BrandMark />
          <span className="brand__text">
            <span className="brand__name">Coti Haha</span>
            <span className="brand__tag">Sổ tay ngoại ngữ từ gốc</span>
          </span>
        </a>

        <nav className="welcome-header__nav" aria-label="Các phần của trang giới thiệu">
          <a
            href="#phong-hoc-thu"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('phong-hoc-thu');
            }}
          >
            Học thử
          </a>
          <a
            href="#lo-trinh-nguoi-moi"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('lo-trinh-nguoi-moi');
            }}
          >
            Lộ trình
          </a>
          <button
            type="button"
            onClick={() => openStudyNotebook(notebookCtx.defaultPageId)}
          >
            Vở ghi
          </button>
        </nav>

        <div className="welcome-header__actions">
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            aria-label={prefs.theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            onClick={toggleTheme}
          >
            {prefs.theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
          </button>

          {auth.user ? (
            <a className="btn btn--primary btn--sm" href="#/">
              Vào bàn học của {firstName || auth.user.name}
            </a>
          ) : (
            <>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => openAuthDialog('login')}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => startTrial(firstLessonId)}
              >
                Bắt đầu học
              </button>
            </>
          )}
        </div>
      </header>

      <main className="welcome-main" id="main" tabIndex={-1} style={{ outline: 'none' }}>
        {/* SECTION 1: EDITORIAL COPY LEFT / ILLUSTRATED HERO SHOWCASE RIGHT */}
        <section className="welcome-hero welcome-hero--studio" aria-labelledby="welcome-title">
          <div className="welcome-hero__copy">
            <h1 id="welcome-title" className="welcome-hero__title">
              Học ngoại ngữ từ gốc rễ, hiểu đúng từng câu.
            </h1>
            <p className="welcome-hero__sub">{blueprint.subheadVi}</p>

            {/* Single-row segmented language preset bar */}
            <nav className="welcome-lang-bar" aria-label="Chọn nhanh ngôn ngữ học">
              {WELCOME_TRACK_PRESETS.map((preset) => {
                const active = isPresetActive(preset, prefs.studyMode, prefs.activeLanguages);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className="welcome-lang-tab"
                    aria-pressed={active}
                    data-active={active}
                    onClick={() => setStudySelection(preset.mode, [...preset.langs])}
                  >
                    {shortPresetLabel(preset)}
                  </button>
                );
              })}
              <button
                type="button"
                className="welcome-lang-tab welcome-lang-tab--more"
                onClick={openLanguageSwitcher}
                aria-label="Mở tuỳ chọn cả 6 ngôn ngữ"
              >
                <Globe2 aria-hidden width={13} height={13} />
                +
              </button>
            </nav>

            <div className="welcome-hero__ctas">
              <button type="button" className="btn btn--primary" onClick={() => startTrial(firstLessonId)}>
                Mở phòng học thử
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => openStudyNotebook(notebookCtx.defaultPageId)}
              >
                Xem Vở ghi mẫu
              </button>
            </div>

            <dl className="welcome-stats-strip">
              <div className="welcome-stat">
                <dt>Giáo trình cốt lõi</dt>
                <dd className="num">57 bài học</dd>
              </div>
              <div className="welcome-stat">
                <dt>Hệ ngôn ngữ</dt>
                <dd className="num">6 ngôn ngữ</dd>
              </div>
              <div className="welcome-stat">
                <dt>Lộ trình hoàn chỉnh</dt>
                <dd className="num">24 tuần chuẩn N5</dd>
              </div>
            </dl>
          </div>

          {/* RIGHT: ILLUSTRATED AMBIENT ART BACKDROP + ELEVATED SPECIMEN CARD */}
          <div id="phong-hoc-thu" className="hero-art-showcase">
            <img
              className="hero-art-backdrop"
              src={HERO_STUDY_DESK_ART.src}
              alt=""
              aria-hidden="true"
            />

            <div className="hero-specimen-card">
              <div className="hero-specimen-card__tabs" role="tablist" aria-label="Chế độ xem thử trong phòng học">
                {STUDIO_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    className="hero-specimen-card__tab"
                    aria-selected={studioTab === tab.id}
                    onClick={() => setStudioTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {studioTab === 'blank' && (
                <div className="hero-specimen-card__split">
                  <div className="blank-drill">
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <p className="blank-drill__kicker">{trial.kickerVi}</p>
                      <span className="tag">{LANGUAGE_BY_ID[trial.lang].nameVi}</span>
                    </div>

                    <p className="hand-sentence" lang={trial.lang}>
                      <span>{trial.sentenceBefore}</span>
                      <span className="blank-drill__slot" data-state={blankSlotState}>
                        {blankAnswered ? trial.options[selectedBlankIdx!] : '___'}
                      </span>
                      <span>{trial.sentenceAfter}</span>
                    </p>

                    <div className="theater-tiles" role="group" aria-label="Chọn từ đúng để điền vào chỗ trống">
                      {trial.options.map((opt, idx) => {
                        const isSelected = selectedBlankIdx === idx;
                        const choiceState = !blankAnswered
                          ? undefined
                          : idx === trial.correctIndex
                            ? 'right'
                            : isSelected
                              ? 'wrong'
                              : undefined;
                        return (
                          <button
                            key={opt}
                            type="button"
                            className="theater-tile"
                            data-selected={isSelected ? 'true' : undefined}
                            data-state={choiceState}
                            aria-pressed={isSelected}
                            onClick={() => setSelectedBlankIdx(idx)}
                          >
                            <kbd className="kbd-cap">{idx + 1}</kbd>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {blankAnswered ? (
                      <div
                        className={`margin-callout ${blankRight ? 'margin-callout--ok' : 'margin-callout--red'}`}
                        role="status"
                      >
                        <span className="margin-callout__label">
                          {blankRight ? 'Chuẩn xác' : 'Mắc bẫy dịch từng chữ'}
                        </span>
                        <p className="margin-callout__text">
                          {blankRight ? trial.okExplanationVi : trial.trapExplanationVi}
                        </p>
                      </div>
                    ) : (
                      <p className="muted" style={{ margin: 0, fontSize: '0.84rem' }}>
                        Bấm một thẻ từ phía trên để kiểm tra phản xạ tránh bẫy câu.
                      </p>
                    )}
                  </div>

                  <figure className="art-plate" style={{ margin: 0 }}>
                    <img src={sceneArt.src} alt={sceneArt.altVi} loading="eager" />
                    <figcaption className="art-plate__caption">{sceneArt.labelVi}</figcaption>
                  </figure>
                </div>
              )}

              {studioTab === 'interlinear' && (
                <div className="interlinear-specimen" style={{ padding: 0, border: 0 }}>
                  <div className="interlinear-specimen__head">
                    <div>
                      <div className="desk-sheet__kicker">{trap.badgeVi}</div>
                      <div className="interlinear-specimen__source-row">
                        <p
                          className={`interlinear-specimen__source${isCjkLang(trap.sourceLang) ? ' jp' : ''}`}
                          lang={trap.sourceLang}
                        >
                          {trap.sourceText}
                        </p>
                        <Audio text={trap.sourceText} lang={trap.sourceLang} slow />
                      </div>
                    </div>
                    <span className="tag">{LANGUAGE_BY_ID[trap.sourceLang].nameVi}</span>
                  </div>

                  <ul className="interlinear-tokens" aria-label="Mổ xẻ từng từ trong câu mẫu">
                    {trap.chunks.map((chunk, idx) => {
                      const roleKey = syntaxRoleKey(chunk.role);
                      return (
                        <li key={`${trap.id}-${idx}`} className="interlinear-token">
                          <span className="interlinear-token__reading">{chunk.reading}</span>
                          <span
                            className={`interlinear-token__surface${isCjkLang(trap.sourceLang) ? ' jp' : ''}`}
                            lang={trap.sourceLang}
                          >
                            {chunk.surface}
                          </span>
                          <span className="interlinear-token__role" data-role={roleKey}>
                            {chunk.role}
                          </span>
                          <span className="interlinear-token__gloss">{chunk.glossVi}</span>
                        </li>
                      );
                    })}
                  </ul>

                  {trap.companionText && trap.companionLang && (
                    <div className="interlinear-specimen__companion">
                      <span className="muted">Câu tương đương ({LANGUAGE_BY_ID[trap.companionLang].nameVi}):</span>
                      <strong
                        lang={trap.companionLang}
                        className={isCjkLang(trap.companionLang) ? 'jp' : undefined}
                      >
                        {trap.companionText}
                      </strong>
                      <Audio text={trap.companionText} lang={trap.companionLang} slow />
                    </div>
                  )}

                  <div className="interlinear-specimen__verdict">
                    <div className="margin-callout margin-callout--red">
                      <span className="margin-callout__label">Bẫy dịch từng chữ</span>
                      <p className="margin-callout__text">{trap.wrongLiteralVi}</p>
                    </div>
                    <div className="margin-callout margin-callout--ok">
                      <span className="margin-callout__label">Nghĩa thực tế</span>
                      <p className="margin-callout__text">{trap.naturalVi}</p>
                    </div>
                  </div>
                </div>
              )}

              {studioTab === 'notebook' && sampleNotebookPage && (
                <div style={{ display: 'grid', gap: 12, minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div>
                      <div className="num" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--red)' }}>
                        {sampleNotebookPage.pageNumber}
                      </div>
                      <h2 className="nb-sheet__title" style={{ margin: 0, fontSize: '1.125rem' }}>
                        {sampleNotebookPage.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => openStudyNotebook(sampleNotebookPage.id)}
                    >
                      Mở trọn cuốn Vở ghi
                    </button>
                  </div>

                  <div className="nb-callout nb-callout--ok">
                    {sampleNotebookPage.topRuleVi}
                  </div>

                  {sampleNotebookPage.columns && (
                    <div className="nb-table-wrap">
                      <table className="nb-table">
                        <thead>
                          <tr>
                            {sampleNotebookPage.columns.headers.map((h, i) => (
                              <th key={i} scope="col">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sampleNotebookPage.columns.rows.slice(0, 3).map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.cells.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  data-highlight={row.highlightCol === cIdx ? 'true' : undefined}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              <footer className="hero-specimen-card__foot">
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, minWidth: 0, flex: '1 1 240px' }}>
                  {studioTab === 'blank' && (
                    <>
                      <strong
                        lang={trial.lang}
                        className={isCjkLang(trial.lang) ? 'jp' : undefined}
                        style={{ fontSize: '0.9rem' }}
                      >
                        {trial.fullSentence}
                      </strong>
                      {trial.fullReading && (
                        <span className={trial.lang === 'en' ? 'ipa' : 'muted romaji-aid'} style={{ fontSize: '0.8125rem' }}>
                          {trial.fullReading}
                        </span>
                      )}
                      <Audio text={trial.fullSentence} lang={trial.lang} slow />
                    </>
                  )}
                  {studioTab === 'interlinear' && (
                    <>
                      <strong
                        lang={trap.sourceLang}
                        className={isCjkLang(trap.sourceLang) ? 'jp' : undefined}
                        style={{ fontSize: '0.9rem' }}
                      >
                        {trap.sourceText}
                      </strong>
                      {trap.sourceReading && (
                        <span className={trap.sourceLang === 'en' ? 'ipa' : 'muted romaji-aid'} style={{ fontSize: '0.8125rem' }}>
                          {trap.sourceReading}
                        </span>
                      )}
                      <Audio text={trap.sourceText} lang={trap.sourceLang} slow />
                    </>
                  )}
                  {studioTab === 'notebook' && sampleNotebookPage && (
                    <span className="muted" style={{ fontSize: '0.8125rem', fontWeight: 500 }}>
                      {sampleNotebookPage.pageNumber}: {sampleNotebookPage.title}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className="text-btn"
                  onClick={() => startTrial(firstLessonId)}
                >
                  Vào học bài này
                </button>
              </footer>
            </div>
          </div>
        </section>

        {/* SECTION 2: BORDERLESS HAIRLINE SYLLABUS LEDGER */}
        <section id="lo-trinh-nguoi-moi" className="welcome-section" aria-labelledby="roadmap-title">
          <div className="welcome-section__head">
            <div>
              <h2 id="roadmap-title" className="welcome-section__title">
                Lộ trình {blueprint.totalLessons} bài {blueprint.languagesNameVi}
              </h2>
              <p className="page-sub" style={{ marginTop: 4 }}>
                {blueprint.headlineVi}
              </p>
            </div>
            <div className="welcome-section__stats num">
              <span>{blueprint.stages.length} chặng học</span>
              <span>Khoảng {formatMinutes(blueprint.totalMinutes)}</span>
            </div>
          </div>

          {/* 3-Column Hairline Rule Strip for Day-1 Steps */}
          <div>
            <h3 className="welcome-subhead">Ba bước khởi động ngày đầu tiên</h3>
            <div className="welcome-dayone-strip">
              {blueprint.dayOneSteps.map((step) => (
                <div key={step.lessonId} className="welcome-dayone-col">
                  <div className="welcome-dayone-col__head">
                    <span className="welcome-dayone-col__num num">
                      {String(step.step).padStart(2, '0')}
                    </span>
                    <span className="muted num" style={{ fontSize: '0.8125rem' }}>
                      {step.minutes} phút
                    </span>
                  </div>
                  <div className="welcome-dayone-col__badge">{step.badge}</div>
                  <h4 className="welcome-dayone-col__title">{step.title}</h4>
                  <p className="welcome-dayone-col__why">{step.whyFirstVi}</p>
                  <button
                    type="button"
                    className="welcome-inline-action"
                    onClick={() => startTrial(step.lessonId)}
                  >
                    Mở học thử
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Borderless Hairline Syllabus Ledger */}
          <div>
            <h3 className="welcome-subhead">Các chặng học theo thứ tự</h3>
            <ol className="ledger-list">
              {blueprint.stages.map((stage) => (
                <li key={stage.stageId} className="ledger-row welcome-ledger-row">
                  <span className="ledger-row__index">
                    {String(stage.number).padStart(2, '0')}
                  </span>
                  <div className="ledger-row__main">
                    <div className="ledger-row__title">
                      Chặng {stage.number}: {stage.title}
                    </div>
                    <div className="ledger-row__note">{stage.plainGoalVi}</div>
                    <div className="margin-callout margin-callout--ok" style={{ marginTop: 6 }}>
                      <span className="margin-callout__label">Mốc đạt chuẩn</span>
                      <span className="margin-callout__text" style={{ fontSize: '0.875rem' }}>
                        {stage.passGateVi}
                      </span>
                    </div>
                    {stage.previewLessons.length > 0 && (
                      <div className="welcome-preview-links">
                        {stage.previewLessons.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            className="welcome-preview-link"
                            title={p.hookVi}
                            onClick={() => startTrial(p.id)}
                          >
                            Bài {p.number}: {p.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="ledger-row__meta">
                    {stage.weeksLabel}, {stage.lessonCount} bài
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* SECTION 3: DAILY CLOSED-LOOP LEDGER & ACCOUNT INVITATION BAND */}
        <section id="nhip-hoc" className="welcome-section welcome-split" aria-label="Nhịp học mỗi ngày và lưu tiến độ">
          <div>
            <div className="welcome-section__head" style={{ marginBottom: 12 }}>
              <h2 className="section-title" style={{ fontSize: '1.25rem' }}>
                Quy trình bốn bước mỗi ngày
              </h2>
              <SpringTabs
                options={PACE_TABS}
                value={prefs.studyPace}
                onChange={setStudyPace}
                ariaLabel="Xem trước nhịp học mỗi ngày"
                size="sm"
              />
            </div>

            <ol className="ledger-list">
              {DAILY_CLOSED_LOOP_STEPS.map((step) => {
                const title =
                  step.order === 2 && !jaOn ? 'Nạp bài mới và từ vựng trong câu' : step.title;
                const how =
                  step.order === 2 && !jaOn
                    ? 'Nắm công thức nhớ một dòng, xem ví dụ chuẩn ngữ cảnh và lưu cụm từ thực tế vào thẻ ôn.'
                    : step.howVi;
                return (
                  <li key={step.order} className="ledger-row">
                    <span className="ledger-row__index">
                      {String(step.order).padStart(2, '0')}
                    </span>
                    <div className="ledger-row__main">
                      <span className="ledger-row__title">{title}</span>
                      <span className="ledger-row__note">{how}</span>
                    </div>
                    <span className="ledger-row__meta">
                      {prefs.studyPace === 'intensive' ? step.intensiveMinutes : step.steadyMinutes}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="margin-callout margin-callout--ok" style={{ marginTop: 14 }}>
              <span className="margin-callout__label">{SUNDAY_REVIEW_RULE.title}</span>
              <p className="margin-callout__text" style={{ fontSize: '0.875rem' }}>
                {SUNDAY_REVIEW_RULE.ruleVi}
              </p>
            </div>
          </div>

          <div className="desk-sheet desk-sheet--flat">
            <div className="desk-sheet__kicker">Khi tạo tài khoản hoặc đăng nhập Google</div>
            <h2 className="desk-sheet__title">Giữ liền mạch từ bài học thử đầu tiên</h2>
            <ol className="ledger-list" style={{ marginTop: 14 }}>
              {WELCOME_ACCOUNT_BENEFITS.map((b, idx) => (
                <li key={b.id} className="ledger-row" style={{ gridTemplateColumns: '36px minmax(0, 1fr)' }}>
                  <span className="ledger-row__index" style={{ paddingLeft: 0 }}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="ledger-row__main">
                    <span className="ledger-row__title">{b.titleVi}</span>
                    <span className="ledger-row__note">{b.detailVi}</span>
                  </div>
                </li>
              ))}
            </ol>

            {!auth.user && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
                <button
                  type="button"
                  className="btn btn--secondary"
                  disabled={googleBusy}
                  onClick={async () => {
                    setGoogleBusy(true);
                    const outcome = await signInWithGoogle();
                    setGoogleBusy(false);
                    if (!outcome.ok) openAuthDialog('login');
                  }}
                >
                  {googleBusy ? 'Đang mở Google...' : 'Đăng nhập Google'}
                </button>
                <button type="button" className="btn btn--primary" onClick={() => openAuthDialog('signup')}>
                  Tạo tài khoản miễn phí
                </button>
                <button type="button" className="text-btn" onClick={() => startTrial(firstLessonId)}>
                  Học thử ngay không cần đăng nhập
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer__inner">
          <span>
            <strong>Coti Haha</strong>: Anh, Nhật, Trung, Hàn, Đức, Pháp giải thích sát nghĩa bằng Tiếng Việt.
          </span>
          <div className="footer__links">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              style={{ minHeight: 28, padding: '0 8px' }}
              onClick={() => openStudyNotebook(notebookCtx.defaultPageId)}
            >
              Vở ghi chép
            </button>
            <a href="#/dich" onClick={() => enterGuestWorkspace()}>
              Dịch sát nghĩa
            </a>
            <a href="#/ung-dung" onClick={() => enterGuestWorkspace()}>
              Ứng dụng Windows
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, Printer, X } from 'lucide-react';
import { usePreferences } from '../app/preferences';
import { useRoute } from '../app/router';
import { stageOf } from '../course/curriculum';
import { findScopedLessonById } from '../course/customPacks';
import {
  getNotebookPagesForContext,
  type NotebookTableColumnSet,
} from '../course/notebookData';
import { Audio, isCjkLang } from './primitives';

interface NotebookModalState {
  open: boolean;
  requestedPageId?: string;
}

let notebookState: NotebookModalState = { open: false };
const notebookListeners = new Set<() => void>();

function notifyNotebook() {
  notebookListeners.forEach((fn) => fn());
}

export function openStudyNotebook(pageId?: string) {
  notebookState = { open: true, requestedPageId: pageId };
  notifyNotebook();
}

export function closeStudyNotebook() {
  notebookState = { open: false, requestedPageId: notebookState.requestedPageId };
  notifyNotebook();
}

function useNotebookState(): NotebookModalState {
  return useSyncExternalStore(
    (fn) => {
      notebookListeners.add(fn);
      return () => notebookListeners.delete(fn);
    },
    () => notebookState,
    () => notebookState
  );
}

function NotebookTableBlock({ table }: { table: NotebookTableColumnSet }) {
  return (
    <div className="nb-sheet__band">
      {table.title && (
        <h3 className="section-title" style={{ margin: 0, fontSize: '0.9375rem' }}>
          {table.title}
        </h3>
      )}
      <div className="nb-table-wrap">
        <table className="nb-table">
          <thead>
            <tr>
              {table.headers.map((header, idx) => (
                <th key={idx} scope="col">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.cells.map((cell, cIdx) => {
                  const isHighlighted = row.highlightCol === cIdx;
                  const showNoteHere = Boolean(row.note) && cIdx === row.cells.length - 1;
                  return (
                    <td key={cIdx} data-highlight={isHighlighted ? 'true' : undefined}>
                      <div>{cell}</div>
                      {showNoteHere && (
                        <div className="muted" style={{ fontSize: '0.8125rem', marginTop: 4, fontWeight: 400 }}>
                          {row.note}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StudyNotebookDrawer() {
  const state = useNotebookState();
  const prefs = usePreferences();
  const route = useRoute();
  const reduceMotion = useReducedMotion();

  const currentLesson =
    route.name === 'lesson' ? findScopedLessonById(route.id) : undefined;
  const currentStageId = currentLesson ? stageOf(currentLesson).id : undefined;

  const { pages, defaultPageId } = useMemo(
    () =>
      getNotebookPagesForContext(
        prefs.activeLanguages,
        currentStageId,
        currentLesson?.id
      ),
    [prefs.activeLanguages, currentStageId, currentLesson?.id]
  );

  const [selectedPageId, setSelectedPageId] = useState<string>(defaultPageId);

  useEffect(() => {
    if (!state.open) return;
    const requested = state.requestedPageId;
    if (requested && pages.some((p) => p.id === requested)) {
      setSelectedPageId(requested);
    } else {
      setSelectedPageId(defaultPageId);
    }
  }, [state.open, state.requestedPageId, defaultPageId, pages]);

  useEffect(() => {
    if (!state.open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeStudyNotebook();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [state.open]);

  const activePage =
    pages.find((p) => p.id === selectedPageId) ??
    pages.find((p) => p.id === defaultPageId) ??
    pages[0];

  return (
    <AnimatePresence>
      {state.open && activePage && (
        <motion.div
          className="nb-backdrop"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeStudyNotebook();
          }}
        >
          <motion.section
            className="nb-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="nb-drawer-title"
            initial={reduceMotion ? false : { x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduceMotion ? undefined : { x: 28, opacity: 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: 'spring', bounce: 0.08, duration: 0.28 }
            }
          >
            <header className="nb-drawer__head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BookOpen aria-hidden width={18} height={18} style={{ color: 'var(--red)' }} />
                <div>
                  <h2 id="nb-drawer-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>
                    Vở ghi chép đối chiếu
                  </h2>
                  <p className="muted" style={{ margin: 0, fontSize: '0.8125rem' }}>
                    Bảng tóm tắt ngữ pháp cốt lõi để tra nhanh hoặc in ra giấy
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => window.print()}
                >
                  <Printer aria-hidden width={15} height={15} />
                  In sổ tay
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--sm"
                  aria-label="Đóng Vở ghi"
                  onClick={closeStudyNotebook}
                >
                  <X aria-hidden width={16} height={16} />
                </button>
              </div>
            </header>

            <div className="nb-drawer__body">
              <nav className="nb-rail" aria-label="Mục lục trang Vở ghi">
                {pages.map((page) => {
                  const selected = page.id === activePage.id;
                  return (
                    <button
                      key={page.id}
                      type="button"
                      className="nb-page-tab"
                      aria-selected={selected}
                      onClick={() => setSelectedPageId(page.id)}
                    >
                      <span className="nb-page-tab__num num">{page.pageNumber}</span>
                      <span className="nb-page-tab__title">{page.title}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="nb-sheet" key={activePage.id}>
                <div
                  className="nb-sheet__band"
                  style={{ borderTop: '2px solid var(--ink)' }}
                >
                  <div
                    className="num"
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: 700,
                      color: 'var(--red)',
                    }}
                  >
                    {activePage.pageNumber}
                  </div>
                  <h2 className="nb-sheet__title" style={{ margin: 0 }}>
                    {activePage.title}
                  </h2>
                  <p className="muted" style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.55 }}>
                    {activePage.subtitle}
                  </p>
                  <div className="nb-callout nb-callout--ok">
                    <strong>Nguyên tắc ghi nhớ:</strong> {activePage.topRuleVi}
                  </div>
                </div>

                {activePage.columns && <NotebookTableBlock table={activePage.columns} />}

                {activePage.secondaryColumns && (
                  <NotebookTableBlock table={activePage.secondaryColumns} />
                )}

                {activePage.traps.length > 0 && (
                  <div className="nb-sheet__band">
                    <h3 className="section-title" style={{ margin: 0, fontSize: '0.9375rem' }}>
                      Bẫy hay nhầm (Bút đỏ sửa lỗi)
                    </h3>
                    <div style={{ display: 'grid', gap: 12 }}>
                      {activePage.traps.map((trap, tIdx) => (
                        <div key={tIdx} className="nb-callout nb-callout--red">
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', alignItems: 'baseline' }}>
                            <span style={{ color: 'var(--red)', textDecoration: 'line-through', fontWeight: 600 }}>
                              {trap.wrong}
                            </span>
                            <span style={{ color: 'var(--ok)', fontWeight: 700 }}>
                              Sửa chuẩn: {trap.right}
                            </span>
                          </div>
                          <div className="muted" style={{ marginTop: 4, fontSize: '0.84rem' }}>
                            {trap.why}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activePage.quickExamples && activePage.quickExamples.length > 0 && (
                  <div className="nb-sheet__band">
                    <h3 className="section-title" style={{ margin: 0, fontSize: '0.9375rem' }}>
                      Câu mẫu nghe và đọc to
                    </h3>
                    <ol className="ledger-list">
                      {activePage.quickExamples.map((ex, eIdx) => (
                        <li
                          key={eIdx}
                          className="ledger-row"
                          style={{ alignItems: 'center' }}
                        >
                          <span className="ledger-row__index">
                            {String(eIdx + 1).padStart(2, '0')}
                          </span>
                          <div className="ledger-row__main">
                            <span
                              className={`ledger-row__title${isCjkLang(ex.lang) ? ' jp' : ''}`}
                              lang={ex.lang}
                            >
                              {ex.text}
                            </span>
                            {ex.reading && (
                              <span className={ex.lang === 'en' ? 'ipa' : 'muted romaji-aid'} style={{ fontSize: '0.8125rem' }}>
                                {ex.reading}
                              </span>
                            )}
                            <span className="ledger-row__note">{ex.vi}</span>
                          </div>
                          <div className="ledger-row__meta">
                            <Audio text={ex.text} lang={ex.lang} slow />
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

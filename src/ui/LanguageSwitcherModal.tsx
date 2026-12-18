import { useEffect, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Globe2, X } from 'lucide-react';
import {
  setBilingualLanguages,
  setSingleLanguage,
  setStudySelection,
  usePreferences,
} from '../app/preferences';
import { useScopedLessons } from '../course/customPacks';
import {
  LANGUAGE_CATALOG,
  formatActiveLanguagesLabel,
} from '../course/languages';
import type { StudyFocusMode, StudyLanguageId } from '../course/types';
import { SpringTabs } from './SpringTabs';

const STUDY_MODE_TABS: readonly { id: StudyFocusMode; label: string }[] = [
  { id: 'single', label: 'Học 1 ngôn ngữ (Tập trung)' },
  { id: 'bilingual', label: 'Học Song ngữ / Đa ngữ (Đối chiếu)' },
];

let modalOpenState = false;
const modalListeners = new Set<() => void>();

export function openLanguageSwitcher() {
  modalOpenState = true;
  modalListeners.forEach((fn) => fn());
}

export function closeLanguageSwitcher() {
  modalOpenState = false;
  modalListeners.forEach((fn) => fn());
}

function useGlobalSwitcherOpen(): boolean {
  return useSyncExternalStore(
    (fn) => {
      modalListeners.add(fn);
      return () => modalListeners.delete(fn);
    },
    () => modalOpenState,
    () => false
  );
}

export function LanguageSwitcherModal({
  open: controlledOpen,
  onClose: controlledClose,
}: {
  open?: boolean;
  onClose?: () => void;
} = {}) {
  const globalOpen = useGlobalSwitcherOpen();
  const open = controlledOpen ?? globalOpen;
  const onClose = controlledClose ?? closeLanguageSwitcher;

  const prefs = usePreferences();
  const scopedLessons = useScopedLessons();
  const reduceMotion = useReducedMotion();
  const [minTwoNotice, setMinTwoNotice] = useState(false);

  useEffect(() => {
    if (!open) {
      setMinTwoNotice(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const handleModeChange = (nextMode: StudyFocusMode) => {
    setMinTwoNotice(false);
    if (nextMode === 'single') {
      setSingleLanguage(prefs.activeLanguages[0] ?? 'en');
    } else {
      const current = prefs.activeLanguages;
      if (current.length >= 2) {
        setStudySelection('bilingual', current);
      } else {
        const first = current[0] ?? 'en';
        const second: StudyLanguageId = first === 'en' ? 'ja' : 'en';
        setStudySelection('bilingual', [first, second]);
      }
    }
  };

  const handlePickLanguage = (langId: StudyLanguageId) => {
    if (prefs.studyMode === 'single') {
      setMinTwoNotice(false);
      setSingleLanguage(langId);
      return;
    }

    const exists = prefs.activeLanguages.includes(langId);
    if (exists) {
      if (prefs.activeLanguages.length <= 2) {
        setMinTwoNotice(true);
        return;
      }
      setMinTwoNotice(false);
      setBilingualLanguages(prefs.activeLanguages.filter((id) => id !== langId));
    } else {
      setMinTwoNotice(false);
      setBilingualLanguages([...prefs.activeLanguages, langId]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="lang-modal-backdrop"
          data-no-translate
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.16 }}
          onClick={onClose}
        >
          <motion.div
            className="lang-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lang-modal-title"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 6 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: 'spring', bounce: 0.1, duration: 0.3 }
            }
            onClick={(e) => e.stopPropagation()}
          >
            <header className="lang-modal__head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <span className="lang-modal__icon" aria-hidden>
                  <Globe2 width={19} height={19} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <h2 id="lang-modal-title" className="section-title" style={{ fontSize: '1.125rem' }}>
                    Chọn chế độ học & Ngôn ngữ mục tiêu
                  </h2>
                  <p className="muted" style={{ margin: '2px 0 0', fontSize: '0.8125rem' }}>
                    Tiến độ từng bài luôn được giữ nguyên khi bạn đổi chế độ học bất kỳ lúc nào.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                aria-label="Đóng bảng chọn ngôn ngữ"
                onClick={onClose}
              >
                <X aria-hidden />
              </button>
            </header>

            <div className="lang-modal__body">
              {/* STEP 1: STUDY FOCUS MODE */}
              <div className="lang-modal__step">
                <div className="field-label" style={{ marginBottom: 8 }}>
                  Bước 1: Chọn chế độ tập trung
                </div>
                <SpringTabs
                  options={STUDY_MODE_TABS}
                  value={prefs.studyMode}
                  onChange={handleModeChange}
                  ariaLabel="Chọn chế độ học đơn ngữ hoặc song ngữ"
                  size="sm"
                />
                <p className="lang-modal__mode-desc">
                  {prefs.studyMode === 'single'
                    ? 'Chỉ hiện bài học, ví dụ, bảng âm và đề kiểm tra của đúng 1 ngôn ngữ bạn chọn.'
                    : 'Học song song từ 2 ngôn ngữ trở lên để so sánh khung câu.'}
                </p>
              </div>

              {/* STEP 2: 6 LANGUAGE CARDS */}
              <div className="lang-modal__step">
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  <span className="field-label" style={{ marginBottom: 0 }}>
                    {prefs.studyMode === 'single'
                      ? 'Bước 2: Chọn 1 ngôn ngữ bạn muốn học'
                      : 'Bước 2: Chọn từ 2 ngôn ngữ trở lên để đối chiếu'}
                  </span>
                  <span className="tag tag--both">
                    {formatActiveLanguagesLabel(prefs.activeLanguages, prefs.studyMode)}
                  </span>
                </div>

                {minTwoNotice && (
                  <p role="status" className="lang-modal__notice">
                    Chế độ Song ngữ / Đa ngữ cần ít nhất <strong>2 ngôn ngữ</strong>. Nếu muốn chỉ học 1 ngôn ngữ, hãy
                    bấm <strong>Học 1 ngôn ngữ (Tập trung)</strong> ở Bước 1.
                  </p>
                )}

                <div
                  className="lang-catalog-grid"
                  role={prefs.studyMode === 'single' ? 'radiogroup' : 'group'}
                  aria-label="Danh sách 6 ngôn ngữ"
                >
                  {LANGUAGE_CATALOG.map((lang) => {
                    const selected = prefs.activeLanguages.includes(lang.id);
                    const isFull = lang.tier === 'full';
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        role={prefs.studyMode === 'single' ? 'radio' : undefined}
                        aria-checked={prefs.studyMode === 'single' ? selected : undefined}
                        aria-pressed={prefs.studyMode === 'bilingual' ? selected : undefined}
                        className="lang-option-card"
                        data-selected={selected}
                        onClick={() => handlePickLanguage(lang.id)}
                      >
                        <div className="lang-option-card__top">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                            <span className="lang-code-pill">{lang.badgeCode}</span>
                            <div style={{ minWidth: 0 }}>
                              <div className="lang-option-card__name">
                                {lang.nameVi}{' '}
                                <span className="muted" style={{ fontWeight: 500 }}>
                                  ({lang.nativeName})
                                </span>
                              </div>
                            </div>
                          </div>
                          <span className="lang-option-card__check" aria-hidden>
                            {selected && <Check width={14} height={14} />}
                          </span>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          <span className={`tag ${isFull ? 'tag--ok' : 'tag--amber'}`}>
                            {isFull ? 'Lộ trình đầy đủ' : 'Gói nền móng'}
                          </span>
                          <span className="tag tag--line">{lang.levelRange}</span>
                        </div>

                        <div className="lang-option-card__meta">
                          <div>
                            <strong>Khung câu:</strong> {lang.syntaxOrder}
                          </div>
                          <div className="muted">{lang.scriptSummaryVi.replace(/\s*·\s*/g, ', ')}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <footer className="lang-modal__foot">
              <div className="lang-modal__summary">
                <strong className="num">{scopedLessons.length} bài</strong>
                <span className="muted">
                  {' '}
                  trong lộ trình {formatActiveLanguagesLabel(prefs.activeLanguages, prefs.studyMode)}
                </span>
              </div>
              <button type="button" className="btn btn--primary" onClick={onClose}>
                Hoàn tất và học ngay
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

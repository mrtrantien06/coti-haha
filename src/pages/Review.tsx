import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, Check, Keyboard, Layers, Trash2, Volume2 } from 'lucide-react';
import { addCard, gradeCard, removeCard, useCards } from '../app/cards';
import { isLanguageActive, usePreferences } from '../app/preferences';
import { LANGUAGE_BY_ID, LANGUAGE_CATALOG } from '../course/languages';
import type { StudyLanguageId } from '../course/types';
import { formatIntervalLabel, getDueCards } from '../lib/srs';
import { speak } from '../lib/speech';
import type { SrsCard } from '../types/learning';
import { SpringTabs } from '../ui/SpringTabs';
import {
  Audio,
  LANG_NAME_VI,
  isCjkLang,
  langTagClass,
} from '../ui/primitives';

type ReviewMode = 'flip' | 'typing';

const REVIEW_MODES = [
  { id: 'flip' as const, label: 'Lật thẻ phản xạ' },
  { id: 'typing' as const, label: 'Gõ chính tả chủ động', icon: <Keyboard aria-hidden /> },
];

const GRADES: { q: 0 | 2 | 3 | 5; keyHint: string; label: string; cls?: string }[] = [
  { q: 0, keyHint: '1', label: 'Quên', cls: 'grade--again' },
  { q: 2, keyHint: '2', label: 'Khó' },
  { q: 3, keyHint: '3', label: 'Nhớ' },
  { q: 5, keyHint: '4', label: 'Dễ' },
];

const CARD_PLACEHOLDER_BY_LANG: Record<StudyLanguageId, { front: string; reading: string }> = {
  en: { front: 'VD: look forward to meeting you', reading: 'VD: /lʊk ˈfɔː.wəd tuː/' },
  ja: { front: 'VD: 大丈夫です', reading: 'VD: daijōbu desu' },
  zh: { front: 'VD: 不好意思', reading: 'VD: bù hǎo yìsi' },
  ko: { front: 'VD: 잘 부탁드립니다', reading: 'VD: jal butak-deurimnida' },
  de: { front: 'VD: Entschuldigung', reading: 'VD: /ɛntˈʃʊldɪɡʊŋ/' },
  fr: { front: 'VD: Je voudrais un café', reading: 'VD: /ʒə vu.dʁɛ œ̃ ka.fe/' },
};

export function ReviewPage() {
  const cards = useCards();
  const due = useMemo(() => getDueCards(cards), [cards]);
  const [mode, setMode] = useState<ReviewMode>('flip');
  const [flipped, setFlipped] = useState(false);
  const [search, setSearch] = useState('');
  const card = due[0];

  const nextDue = useMemo(() => {
    const later = cards
      .filter((c) => c.nextReview > Date.now())
      .sort((a, b) => a.nextReview - b.nextReview)[0];
    return later ? new Date(later.nextReview) : null;
  }, [cards]);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cards;
    return cards.filter(
      (c) =>
        c.front.toLowerCase().includes(q) ||
        c.backVi.toLowerCase().includes(q) ||
        (c.source ?? '').toLowerCase().includes(q)
    );
  }, [cards, search]);

  useEffect(() => {
    if (!card || mode !== 'flip') return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea, select')) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (!flipped) setFlipped(true);
        return;
      }
      if ((e.key === 'a' || e.key === 'A') && card.frontLang !== 'vi') {
        e.preventDefault();
        speak(card.front, card.frontLang, 0.94);
        return;
      }
      if ((e.key === 's' || e.key === 'S') && card.frontLang !== 'vi') {
        e.preventDefault();
        speak(card.front, card.frontLang, 0.62);
        return;
      }
      if (flipped) {
        if (e.key === '1') {
          gradeCard(card.id, 0);
          setFlipped(false);
        } else if (e.key === '2') {
          gradeCard(card.id, 2);
          setFlipped(false);
        } else if (e.key === '3') {
          gradeCard(card.id, 3);
          setFlipped(false);
        } else if (e.key === '4') {
          gradeCard(card.id, 5);
          setFlipped(false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [card, flipped, mode]);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Ôn tập lặp lại ngắt quãng (SM-2)</h1>
          <p className="page-sub">
            Một hộp thẻ thống nhất cho cả 6 ngôn ngữ (Anh, Nhật, Trung, Hàn, Đức, Pháp) và các câu bẫy nghĩa. Chuyển
            sang <strong>Gõ chính tả chủ động</strong> để rèn viết từ gốc, hoặc dùng phím tắt{' '}
            <code>Space</code> (lật), <code>A</code> (nghe), <code>1–4</code> (chấm mức nhớ).
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <SpringTabs
            options={REVIEW_MODES}
            value={mode}
            onChange={(m) => {
              setMode(m);
              setFlipped(false);
            }}
            ariaLabel="Chọn chế độ ôn thẻ"
            size="sm"
          />
          <p className="meta" style={{ margin: 0 }}>
            <span className="num">
              <strong style={{ color: due.length ? 'var(--red)' : 'var(--ok)' }}>{due.length}</strong> đến hạn
            </span>
            <span className="num">· {cards.length} tổng</span>
          </p>
        </div>
      </div>

      <div className="review">
        <section className="card flash" aria-live="polite" aria-label="Thẻ đang ôn">
          {card ? (
            mode === 'flip' ? (
              <FlipCard
                key={`${card.id}-flip`}
                card={card}
                flipped={flipped}
                onFlip={() => setFlipped(true)}
                onGrade={(q) => {
                  gradeCard(card.id, q);
                  setFlipped(false);
                }}
              />
            ) : (
              <TypingRecallCard
                key={`${card.id}-type`}
                card={card}
                onGrade={(q) => {
                  gradeCard(card.id, q);
                  setFlipped(false);
                }}
              />
            )
          ) : (
            <div className="empty" style={{ width: '100%', marginBlock: 'auto' }}>
              <CalendarCheck aria-hidden />
              <p className="section-title">Bạn đã ôn sạch thẻ đến hạn hôm nay</p>
              <p className="muted" style={{ maxWidth: '46ch', margin: 0 }}>
                {nextDue
                  ? `Lượt ôn tiếp theo mở lúc ${nextDue.toLocaleString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      day: '2-digit',
                      month: '2-digit',
                    })}.`
                  : 'Trong lúc học bài, xem bảng âm hoặc tra Dịch sát nghĩa, bấm “Thêm vào thẻ ôn” để lưu về đây.'}
              </p>
              <a className="btn btn--secondary" href="#/">
                Quay về Hôm nay
              </a>
            </div>
          )}
        </section>

        <aside style={{ display: 'grid', gap: 16 }}>
          <NewCardForm />
          <section className="card card--tight" aria-labelledby="all-cards">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h2
                id="all-cards"
                className="section-title"
                style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <Layers aria-hidden width={17} height={17} /> Kho thẻ của bạn ({cards.length})
              </h2>
            </div>
            {cards.length > 4 && (
              <div style={{ marginTop: 10 }}>
                <input
                  className="input"
                  style={{ height: 38, fontSize: '0.875rem' }}
                  value={search}
                  placeholder="Tìm nhanh trong kho thẻ…"
                  aria-label="Tìm trong kho thẻ"
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            )}
            <ul className="card-list">
              {filteredCards.map((c) => (
                <li key={c.id}>
                  <span className="card-list__text">
                    <strong lang={c.frontLang} className={isCjkLang(c.frontLang) ? 'jp' : undefined}>
                      {c.front}
                    </strong>
                    <span>
                      {c.frontLang !== 'vi' && `[${LANGUAGE_BY_ID[c.frontLang]?.badgeCode ?? c.frontLang.toUpperCase()}] `}
                      {c.backVi}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    aria-label={`Xoá thẻ ${c.front}`}
                    onClick={() => removeCard(c.id)}
                  >
                    <Trash2 aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

function FlipCard({
  card,
  flipped,
  onFlip,
  onGrade,
}: {
  card: SrsCard;
  flipped: boolean;
  onFlip: () => void;
  onGrade: (q: 0 | 2 | 3 | 5) => void;
}) {
  const prefs = usePreferences();
  const lang = card.frontLang;
  const tagCls = lang === 'vi' ? 'tag--both' : langTagClass(lang);
  return (
    <>
      <div style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          {card.source ? <span className="tag">{card.source}</span> : <span />}
          <span className={`tag ${tagCls}`}>{LANG_NAME_VI[lang] ?? 'Thẻ học'}</span>
        </div>
        <p className={`flash__front${isCjkLang(lang) ? ' jp' : ''}`} lang={lang}>
          {card.front}
        </p>
        {lang !== 'vi' && (
          <div style={{ marginTop: 10 }}>
            <Audio text={card.front} lang={lang} slow size="md" />
          </div>
        )}
      </div>

      {!flipped ? (
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn--primary" onClick={onFlip}>
            Lật xem nghĩa & giải thích
          </button>
          <span className="muted" style={{ fontSize: '0.8125rem' }}>
            Phím <code>Space</code> để lật · <code>A</code> nghe · <code>S</code> nghe chậm
          </span>
        </div>
      ) : (
        <div className="flash__back blur-swap">
          {card.frontReading && (
            <p className={lang === 'ja' ? 'muted romaji-aid' : 'ipa'} style={{ margin: 0 }}>
              {card.frontReading}
            </p>
          )}
          <p className="flash__meaning">{card.backVi}</p>
          {card.backSub && <p className="muted" style={{ margin: 0 }}>{card.backSub}</p>}
          {card.nuanceNote && (
            <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: '0.9375rem' }}>{card.nuanceNote}</p>
          )}
          {card.exampleJp && card.exampleJp !== card.front && isLanguageActive(prefs, 'ja') && (
            <p lang="ja" className="jp" style={{ margin: 0 }}>
              <span className="example__lang" style={{ marginRight: 8 }}>
                NHẬT
              </span>
              {card.exampleJp} <Audio text={card.exampleJp} lang="ja" />
            </p>
          )}
          {card.exampleEn && card.exampleEn !== card.front && isLanguageActive(prefs, 'en') && (
            <p lang="en" style={{ margin: 0 }}>
              <span className="example__lang" style={{ marginRight: 8 }}>
                ANH
              </span>
              {card.exampleEn} <Audio text={card.exampleEn} lang="en" />
            </p>
          )}

          <div className="grades" role="group" aria-label="Bạn nhớ thẻ này thế nào?">
            {GRADES.map((g) => (
              <button
                key={g.q}
                type="button"
                className={`grade ${g.cls ?? ''}`}
                onClick={() => onGrade(g.q)}
              >
                <span>
                  <span className="muted num" style={{ fontSize: '0.72rem', marginRight: 4 }}>
                    [{g.keyHint}]
                  </span>
                  {g.label}
                </span>
                <small className="num">{formatIntervalLabel(card, g.q)}</small>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function TypingRecallCard({
  card,
  onGrade,
}: {
  card: SrsCard;
  onGrade: (q: 0 | 2 | 3 | 5) => void;
}) {
  const prefs = usePreferences();
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);
  const lang: StudyLanguageId =
    card.frontLang === 'vi' ? prefs.activeLanguages[0] ?? 'en' : card.frontLang;
  const langLabel = LANG_NAME_VI[lang] ?? 'Tiếng Anh';

  const cleanTarget = useMemo(() => card.front.replace(/\s*\([^)]*\)\s*$/, '').trim(), [card.front]);

  const normalize = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[.!?,;:'"()。、！？「」«»¡¿·…]/g, '')
      .replace(/\s+/g, ' ');

  const submit = () => {
    const exact = normalize(typed) === normalize(cleanTarget) || normalize(typed) === normalize(card.front);
    setChecked(exact);
    speak(cleanTarget, lang, 0.92);
  };

  return (
    <div style={{ width: '100%', display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span className={`tag ${langTagClass(lang)}`}>Gõ nhớ chủ động ({langLabel})</span>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => speak(cleanTarget, lang, 0.65)}
        >
          <Volume2 aria-hidden /> Nghe gợi ý chậm
        </button>
      </div>

      <div>
        <div className="result-label">Nghĩa Tiếng Việt cần diễn đạt</div>
        <p className="flash__meaning" style={{ marginTop: 4 }}>
          {card.backVi}
        </p>
        <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.8125rem' }}>
          Gợi ý độ dài: <strong className="num">{cleanTarget.length}</strong> ký tự · chữ đầu:{' '}
          <strong>“{cleanTarget.slice(0, 1)}…”</strong>
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          className="input"
          style={{ flex: '1 1 240px' }}
          lang={lang}
          value={typed}
          disabled={checked !== null}
          placeholder={`Gõ từ hoặc câu ${langLabel} tương ứng…`}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && typed.trim() && checked === null) {
              e.preventDefault();
              submit();
            }
          }}
          autoFocus
        />
        {checked === null && (
          <button
            type="button"
            className="btn btn--primary"
            disabled={!typed.trim()}
            onClick={submit}
          >
            Kiểm tra chính tả
          </button>
        )}
      </div>

      {checked !== null && (
        <div className="flash__back blur-swap">
          <p style={{ margin: 0 }}>
            {checked ? (
              <span className="right-reading">
                <Check aria-hidden width={16} height={16} style={{ verticalAlign: '-2px' }} /> Viết đúng hoàn toàn!
              </span>
            ) : (
              <strong style={{ color: 'var(--red)' }}>Chưa khớp hoàn toàn — đối chiếu đáp án chuẩn:</strong>
            )}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <strong
              lang={lang}
              className={isCjkLang(lang) ? 'jp' : undefined}
              style={{ fontSize: '1.375rem' }}
            >
              {card.front}
            </strong>
            <Audio text={cleanTarget} lang={lang} slow />
          </div>
          {card.frontReading && (
            <p className={lang === 'ja' ? 'muted romaji-aid' : 'ipa'} style={{ margin: 0 }}>
              {card.frontReading}
            </p>
          )}
          {card.nuanceNote && (
            <p style={{ margin: 0, fontSize: '0.9375rem', color: 'var(--ink-2)' }}>{card.nuanceNote}</p>
          )}

          <div className="grades" role="group" aria-label="Chấm lịch ôn tiếp theo">
            {GRADES.map((g) => (
              <button
                key={g.q}
                type="button"
                className={`grade ${g.cls ?? ''}`}
                onClick={() => onGrade(g.q)}
              >
                <span>{g.label}</span>
                <small className="num">{formatIntervalLabel(card, g.q)}</small>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NewCardForm() {
  const prefs = usePreferences();
  const [front, setFront] = useState('');
  const [reading, setReading] = useState('');
  const [back, setBack] = useState('');
  const [lang, setLang] = useState<StudyLanguageId>(prefs.activeLanguages[0] ?? 'en');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!prefs.activeLanguages.includes(lang)) {
      setLang(prefs.activeLanguages[0] ?? 'en');
    }
  }, [prefs.activeLanguages]);

  const ph = CARD_PLACEHOLDER_BY_LANG[lang];

  return (
    <form
      className="card card--tight form-grid"
      aria-labelledby="new-card"
      onSubmit={(e) => {
        e.preventDefault();
        if (!front.trim() || !back.trim()) {
          setMsg('Vui lòng nhập đủ mặt trước và nghĩa Tiếng Việt.');
          return;
        }
        const ok = addCard({
          type: lang === 'ja' ? 'jp' : lang,
          front: front.trim(),
          frontReading: reading.trim() || undefined,
          frontLang: lang,
          backVi: back.trim(),
          source: 'Tự thêm',
        });
        setMsg(ok ? 'Đã lưu thẻ mới và đưa vào hàng đợi ôn ngay.' : 'Từ hoặc câu này đã có sẵn trong kho thẻ.');
        if (ok) {
          setFront('');
          setReading('');
          setBack('');
        }
      }}
    >
      <h2 id="new-card" className="section-title" style={{ fontSize: '1rem' }}>
        Tự tạo thẻ ôn cá nhân
      </h2>
      <div>
        <label className="field-label" htmlFor="nc-lang">
          Ngôn ngữ cần nhớ
        </label>
        <select
          id="nc-lang"
          className="select"
          style={{ width: '100%' }}
          value={lang}
          onChange={(e) => setLang(e.target.value as StudyLanguageId)}
        >
          {LANGUAGE_CATALOG.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nameVi} ({c.nativeName})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="field-label" htmlFor="nc-front">
          Từ vựng hoặc câu mẫu
        </label>
        <input
          id="nc-front"
          className="input"
          value={front}
          placeholder={ph.front}
          onChange={(e) => setFront(e.target.value)}
          lang={lang}
        />
      </div>
      <div>
        <label className="field-label" htmlFor="nc-reading">
          Phiên âm / cách đọc (tuỳ chọn)
        </label>
        <input
          id="nc-reading"
          className="input"
          value={reading}
          placeholder={ph.reading}
          onChange={(e) => setReading(e.target.value)}
        />
      </div>
      <div>
        <label className="field-label" htmlFor="nc-back">
          Nghĩa Tiếng Việt chuẩn
        </label>
        <input
          id="nc-back"
          className="input"
          value={back}
          placeholder="VD: Không cần đâu ạ / Tôi rất mong được gặp bạn"
          onChange={(e) => setBack(e.target.value)}
        />
      </div>
      <button type="submit" className="btn btn--secondary">
        Lưu vào bộ thẻ ôn
      </button>
      {msg && (
        <p role="status" className="muted" style={{ margin: 0, fontSize: '0.8125rem' }}>
          {msg}
        </p>
      )}
    </form>
  );
}

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, Languages, TriangleAlert, X } from 'lucide-react';
import { quickTranslateSelection, type QuickSelectionTranslation } from '../lib/translator';
import { usePreferences } from '../app/preferences';
import { AddCard, Audio, LANG_NAME_VI } from './primitives';

interface Spot {
  text: string;
  context: string;
  x: number;
  top: number;
  bottom: number;
}

type PopoverStyle = CSSProperties & { '--popover-origin'?: string };

const PANEL_W = 384;

/**
 * Origin-aware highlight-to-translate popover:
 * - Anchors `--popover-origin` directly to the user's text selection coordinates
 *   (Emil Kowalski popover rule: scale from trigger, never center, never scale(0)).
 * - Respects mobile bottom tab bar safe zone so it never collides with navigation.
 */
export function SelectionTranslate() {
  const prefs = usePreferences();
  const [spot, setSpot] = useState<Spot | null>(null);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<QuickSelectionTranslation | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const panelRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);
  openRef.current = open;

  useEffect(() => {
    if (!prefs.selectionTranslate) {
      setSpot(null);
      setOpen(false);
      return;
    }

    const read = () => {
      if (openRef.current) return;
      const sel = window.getSelection();
      const text = sel?.toString().trim().replace(/\s+/g, ' ') ?? '';
      if (!sel || sel.rangeCount === 0 || !text || text.length > 220 || !/[\p{L}]/u.test(text)) {
        setSpot(null);
        return;
      }
      const node = sel.anchorNode;
      const el = node instanceof Element ? node : node?.parentElement;
      if (
        !el ||
        !el.closest('[data-translatable]') ||
        el.closest('textarea, input, select, button, [data-no-translate]')
      ) {
        setSpot(null);
        return;
      }
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      if (!rect.width && !rect.height) return;
      const context = (el.closest('p, li, td, div')?.textContent ?? text).trim().slice(0, 240);
      setSpot({
        text,
        context,
        x: rect.left + rect.width / 2,
        top: rect.top,
        bottom: rect.bottom,
      });
    };

    const onUp = () => window.setTimeout(read, 12);
    const onChange = () => {
      if (openRef.current) return;
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) setSpot(null);
    };
    const onScroll = () => {
      if (!openRef.current) setSpot(null);
    };

    document.addEventListener('mouseup', onUp);
    document.addEventListener('touchend', onUp);
    document.addEventListener('keyup', onUp);
    document.addEventListener('selectionchange', onChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('mouseup', onUp);
      document.removeEventListener('touchend', onUp);
      document.removeEventListener('keyup', onUp);
      document.removeEventListener('selectionchange', onChange);
      window.removeEventListener('scroll', onScroll);
    };
  }, [prefs.selectionTranslate]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setSpot(null);
    setData(null);
    setStatus('idle');
  };

  const translate = async () => {
    if (!spot) return;
    setOpen(true);
    setStatus('loading');
    try {
      const r = await quickTranslateSelection(spot.text, 'auto', 'vi', spot.context);
      setData(r);
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  };

  if (!prefs.selectionTranslate || !spot) return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const bottomNavReserve = vw <= 960 ? 78 : 16;
  const effectivePanelW = Math.min(PANEL_W, vw - 24);
  const left = Math.min(Math.max(12, spot.x - effectivePanelW / 2), vw - effectivePanelW - 12);
  const below = spot.bottom + 10;
  const placeAbove = vh - bottomNavReserve - below < 280 && spot.top > 280;
  const originX = Math.round(Math.min(Math.max(20, spot.x - left), effectivePanelW - 20));
  const popoverOrigin = `${originX}px ${placeAbove ? '100%' : '0%'}`;

  if (!open) {
    const trigLeft = Math.min(Math.max(12, spot.x - 54), vw - 124);
    const trigTop = placeAbove
      ? Math.max(12, spot.top - 46)
      : Math.min(vh - bottomNavReserve - 44, below);
    return (
      <button
        type="button"
        className="sel-trigger"
        style={
          {
            left: trigLeft,
            top: trigTop,
            '--popover-origin': placeAbove ? 'center bottom' : 'center top',
          } as PopoverStyle
        }
        onMouseDown={(e) => e.preventDefault()}
        onClick={translate}
      >
        <Languages aria-hidden /> Dịch sát nghĩa
      </button>
    );
  }

  return (
    <div
      ref={panelRef}
      className="sel-panel"
      role="dialog"
      aria-label="Dịch đoạn đã chọn"
      data-no-translate
      style={
        {
          left,
          '--popover-origin': popoverOrigin,
          ...(placeAbove
            ? { bottom: Math.max(bottomNavReserve, vh - spot.top + 10) }
            : { top: Math.min(below, vh - bottomNavReserve - 220) }),
        } as PopoverStyle
      }
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <p className="sel-panel__src">{spot.text}</p>
        <button type="button" className="icon-btn icon-btn--sm" aria-label="Đóng" onClick={close}>
          <X aria-hidden />
        </button>
      </div>
      {status === 'loading' && (
        <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
          <div className="skeleton" style={{ height: 22, width: '78%' }} />
          <div className="skeleton" style={{ height: 15, width: '54%' }} />
        </div>
      )}
      {status === 'error' && (
        <p className="error-note" style={{ marginTop: 10 }}>
          Không kết nối được máy chủ dịch. Thử mở trang Dịch sát nghĩa để tra từ điển bẫy nghĩa ngoại tuyến.
        </p>
      )}
      {status === 'idle' && data && (
        <div className="blur-swap">
          <p className="sel-panel__main">{data.primaryText}</p>
          {data.sourceReading && (
            <p
              className={data.sourceLang === 'ja' ? 'muted romaji-aid' : 'ipa'}
              style={{ fontSize: '0.875rem', margin: '4px 0 0' }}
            >
              {data.sourceReading}
            </p>
          )}
          {data.secondaryText && data.secondaryLang && (
            <p style={{ fontSize: '0.875rem', margin: '6px 0 0' }}>
              <span className="muted">{LANG_NAME_VI[data.secondaryLang]}: </span>
              <strong lang={data.secondaryLang}>{data.secondaryText}</strong>
            </p>
          )}
          {data.literalVi && data.literalVi !== data.primaryText && (
            <p style={{ fontSize: '0.875rem', margin: '6px 0 0' }}>
              <span className="muted">Dịch từng chữ: </span>
              <span className="struck">{data.literalVi}</span>
            </p>
          )}
          {data.traps[0] && (
            <p className="trap-note">
              <TriangleAlert aria-hidden />
              <span>
                <strong>{data.traps[0].title}:</strong> {data.traps[0].rightMeaning}
              </span>
            </p>
          )}
          {data.contextHint && (
            <p className="muted" style={{ fontSize: '0.8125rem', margin: '8px 0 0' }}>
              {data.contextHint}
            </p>
          )}
          <div className="sel-panel__actions">
            {data.sourceLang !== 'vi' && <Audio text={data.sourceText} lang={data.sourceLang} slow />}
            <AddCard
              card={{
                type:
                  data.sourceLang === 'ja'
                    ? 'jp'
                    : data.sourceLang === 'vi'
                      ? prefs.activeLanguages[0] === 'ja'
                        ? 'jp'
                        : prefs.activeLanguages[0] ?? 'en'
                      : data.sourceLang,
                front: data.sourceText,
                frontReading: data.sourceReading,
                frontLang: data.sourceLang,
                backVi: data.primaryText,
                nuanceNote: data.traps[0]?.explanation,
                source: 'Bôi đen để dịch',
              }}
            />
            <a
              className="text-btn"
              href={`#/dich?q=${encodeURIComponent(spot.text)}`}
              onClick={close}
            >
              Phân tích đầy đủ <ArrowRight aria-hidden />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

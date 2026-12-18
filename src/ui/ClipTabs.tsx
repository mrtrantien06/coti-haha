import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

export interface ClipTabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
  icon?: ReactNode;
  href?: string;
}

interface ClipTabsProps<T extends string> {
  options: readonly ClipTabOption<T>[];
  value: T;
  onChange?: (next: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Emil Kowalski's duplicate-layer clip-path tab switcher:
 * Uses `getBoundingClientRect()` delta between the active tab item and the base layer
 * so fill and text color morph in sub-pixel sync across route changes, font loads, and resizes.
 */
export function ClipTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  className = '',
}: ClipTabsProps<T>) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [clip, setClip] = useState<string>('inset(0 100% 0 0 round 7px)');
  const [ready, setReady] = useState(false);

  const optionsKey = options.map((o) => `${o.id}:${o.label}:${o.count ?? ''}`).join('|');
  const activeIdx = options.findIndex((o) => o.id === value);

  const measure = useCallback(() => {
    const root = baseRef.current;
    if (!root || activeIdx < 0) return;
    const items = root.querySelectorAll<HTMLElement>('[data-tab-item]');
    const target = items[activeIdx];
    if (!target) return;

    const rootRect = root.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (rootRect.width <= 0 || rootRect.height <= 0) return;

    const top = Math.max(0, Math.round((targetRect.top - rootRect.top) * 10) / 10);
    const left = Math.max(0, Math.round((targetRect.left - rootRect.left) * 10) / 10);
    const right = Math.max(0, Math.round((rootRect.right - targetRect.right) * 10) / 10);
    const bottom = Math.max(0, Math.round((rootRect.bottom - targetRect.bottom) * 10) / 10);

    setClip(`inset(${top}px ${right}px ${bottom}px ${left}px round 7px)`);
    setReady(true);
  }, [activeIdx, optionsKey]);

  useLayoutEffect(() => {
    measure();
    const raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [measure]);

  useEffect(() => {
    const root = baseRef.current;
    if (!root) return;

    let cancelled = false;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      void document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }

    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    root.querySelectorAll<HTMLElement>('[data-tab-item]').forEach((el) => ro.observe(el));

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [measure]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    if (activeIdx < 0) return;
    const nextIdx =
      e.key === 'ArrowRight'
        ? (activeIdx + 1) % options.length
        : (activeIdx - 1 + options.length) % options.length;
    const next = options[nextIdx];
    if (next.href) {
      window.location.hash = next.href;
    } else {
      onChange?.(next.id);
    }
    const items = baseRef.current?.querySelectorAll<HTMLElement>('[data-tab-item]');
    items?.[nextIdx]?.focus();
  };

  const renderContent = (opt: ClipTabOption<T>) => (
    <>
      {opt.icon}
      <span>{opt.label}</span>
      {typeof opt.count === 'number' && <span className="clip-tabs__count num">{opt.count}</span>}
    </>
  );

  return (
    <div
      className={`clip-tabs clip-tabs--${size}${className ? ` ${className}` : ''}`}
      data-ready={ready}
      onKeyDown={onKeyDown}
    >
      <div
        ref={baseRef}
        className="clip-tabs__layer clip-tabs__layer--base"
        role={options[0]?.href ? 'navigation' : 'tablist'}
        aria-label={ariaLabel}
      >
        {options.map((opt) => {
          const active = opt.id === value;
          if (opt.href) {
            return (
              <a
                key={opt.id}
                href={opt.href}
                data-tab-item
                className="clip-tabs__item"
                aria-current={active ? 'page' : undefined}
              >
                {renderContent(opt)}
              </a>
            );
          }
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              data-tab-item
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              className="clip-tabs__item"
              onClick={() => onChange?.(opt.id)}
            >
              {renderContent(opt)}
            </button>
          );
        })}
      </div>

      <div
        className="clip-tabs__layer clip-tabs__layer--active"
        aria-hidden="true"
        style={{ clipPath: clip }}
      >
        {options.map((opt) => (
          <span key={opt.id} className="clip-tabs__item clip-tabs__item--clone">
            {renderContent(opt)}
          </span>
        ))}
      </div>
    </div>
  );
}

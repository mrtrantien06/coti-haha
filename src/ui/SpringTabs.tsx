import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface SpringTabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
  icon?: ReactNode;
  href?: string;
}

interface SpringTabsProps<T extends string> {
  options: readonly SpringTabOption<T>[];
  value: T;
  onChange?: (next: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Interruptible spring-driven segmented control powered by `motion/react` (Apple WWDC / Emil Kowalski spec):
 * - Critically damped / low-bounce spring `{ type: "spring", bounce: 0.12, duration: 0.34 }`
 * - Carries velocity smoothly when interrupted mid-transition
 * - Collapses motion cleanly under `prefers-reduced-motion`
 */
export function SpringTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  className = '',
}: SpringTabsProps<T>) {
  const pillId = `spring-pill-${useId()}`;
  const reduceMotion = useReducedMotion();
  const activeIdx = options.findIndex((o) => o.id === value);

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
    const buttons = e.currentTarget.querySelectorAll<HTMLElement>('[data-spring-tab]');
    buttons[nextIdx]?.focus();
  };

  const renderInner = (opt: SpringTabOption<T>, active: boolean) => (
    <>
      {active && (
        <motion.span
          layoutId={pillId}
          className="spring-tabs__pill"
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: 'spring', bounce: 0.12, duration: 0.34 }
          }
        />
      )}
      <span className="spring-tabs__content">
        {opt.icon}
        <span>{opt.label}</span>
        {typeof opt.count === 'number' && (
          <span className="spring-tabs__count num">{opt.count}</span>
        )}
      </span>
    </>
  );

  return (
    <div
      className={`spring-tabs spring-tabs--${size}${className ? ` ${className}` : ''}`}
      role={options[0]?.href ? 'navigation' : 'tablist'}
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        if (opt.href) {
          return (
            <a
              key={opt.id}
              href={opt.href}
              data-spring-tab
              className="spring-tabs__item"
              data-active={active}
              aria-current={active ? 'page' : undefined}
            >
              {renderInner(opt, active)}
            </a>
          );
        }
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            data-spring-tab
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            className="spring-tabs__item"
            data-active={active}
            onClick={() => onChange?.(opt.id)}
          >
            {renderInner(opt, active)}
          </button>
        );
      })}
    </div>
  );
}

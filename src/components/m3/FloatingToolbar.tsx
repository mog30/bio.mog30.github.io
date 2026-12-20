import { useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MotionScheme, reducedMotionTransition } from '../../design/motionScheme';

export interface FloatingToolbarItem<T extends string> {
  id: T;
  label: string;
  icon: string | ReactNode;
}

export interface FloatingToolbarProps<T extends string> {
  items: FloatingToolbarItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  ariaLabel?: string;
  /**
   * 'vertical': docked cleanly next to the centered desktop card.
   * 'horizontal': fixed bottom bar for phones / narrow screens.
   */
  orientation: 'horizontal' | 'vertical';
  variant?: 'standard' | 'vibrant';
  trailingSlot?: ReactNode;
}

/**
 * Material 3 Expressive FloatingToolbar (UI_GUIDELINES.md §4)
 * with authentic `@material/web` `<md-elevation>`, `<md-ripple>`, `<md-focus-ring>`, and `<md-icon>`.
 */
export function FloatingToolbar<T extends string>({
  items,
  activeId,
  onSelect,
  ariaLabel = 'Navigation',
  orientation,
  variant = 'standard',
  trailingSlot,
}: FloatingToolbarProps<T>) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<T | null>(null);

  const isVertical = orientation === 'vertical';

  const spatial = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.defaultSpatial;
  const effects = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.fastEffects;

  const containerColors =
    variant === 'vibrant'
      ? 'bg-primary-container text-on-primary-container'
      : 'bg-surface-container-high/92 text-on-surface backdrop-blur-md';

  const layoutClass = isVertical
    ? 'relative shrink-0 flex-col'
    : 'fixed bottom-[calc(var(--mog-floating-toolbar-offset)+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 flex-row max-w-[calc(100vw-24px)]';

  return (
    <nav
      aria-label={ariaLabel}
      style={{ '--md-elevation-level': 3 } as CSSProperties}
      className={`z-40 flex items-center gap-0.5 rounded-full border border-outline-variant/40 p-[var(--mog-floating-toolbar-padding)] sm:gap-1 ${containerColors} ${layoutClass}`}
    >
      <md-elevation />

      {items.map((item) => {
        const isActive = item.id === activeId;
        const isHovered = hoveredId === item.id;
        const activeFg =
          variant === 'vibrant'
            ? 'var(--md-sys-color-on-primary)'
            : 'var(--md-sys-color-on-primary-container)';
        const inactiveFg =
          variant === 'vibrant'
            ? 'var(--md-sys-color-on-primary-container)'
            : 'var(--md-sys-color-on-surface-variant)';

        const rippleStyle = {
          '--md-ripple-hover-color': isActive ? activeFg : inactiveFg,
          '--md-ripple-pressed-color': isActive ? activeFg : inactiveFg,
          '--md-focus-ring-shape': '9999px',
        } as CSSProperties;

        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.label}
            title={item.label}
            data-cursor="interactive"
            style={rippleStyle}
            onClick={() => onSelect(item.id)}
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId((curr) => (curr === item.id ? null : curr))}
            onFocus={() => setHoveredId(item.id)}
            onBlur={() => setHoveredId((curr) => (curr === item.id ? null : curr))}
            className={`relative flex items-center justify-center rounded-full border-0 bg-transparent outline-none select-none ${
              isVertical ? 'h-12 w-12' : 'min-h-12 min-w-12 gap-1.5 px-2.5 sm:px-3.5'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="floating-toolbar-active-pill"
                transition={spatial}
                className={`pointer-events-none absolute inset-0 rounded-full ${
                  variant === 'vibrant' ? 'bg-primary' : 'bg-primary-container'
                }`}
              />
            )}

            <md-ripple />
            <md-focus-ring />

            <motion.span
              animate={{ color: isActive ? activeFg : inactiveFg }}
              transition={effects}
              className="relative z-10 inline-flex items-center justify-center gap-1.5"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center" aria-hidden="true">
                {typeof item.icon === 'string' ? (
                  <md-icon
                    data-filled={isActive ? 'true' : 'false'}
                    style={{ '--md-icon-size': '22px' } as CSSProperties}
                  >
                    {item.icon}
                  </md-icon>
                ) : (
                  item.icon
                )}
              </span>
              {!isVertical && (
                <span className="md-typescale-label-large-emphasized hidden sm:inline">
                  {item.label}
                </span>
              )}
            </motion.span>

            {isVertical && isHovered && (
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ x: spatial, opacity: effects }}
                className="pointer-events-none absolute right-[calc(100%+12px)] whitespace-nowrap rounded-md border border-outline-variant/40 bg-inverse-surface px-2.5 py-1 text-xs font-medium text-inverse-on-surface"
              >
                {item.label}
              </motion.span>
            )}
          </button>
        );
      })}

      {trailingSlot && (
        <>
          <span
            aria-hidden="true"
            className={`bg-outline-variant/60 ${isVertical ? 'my-1 h-px w-6' : 'mx-0.5 h-6 w-px'}`}
          />
          <div className={`relative z-10 flex items-center justify-center ${isVertical ? 'flex-col gap-0.5' : 'flex-row gap-0.5'}`}>
            {trailingSlot}
          </div>
        </>
      )}
    </nav>
  );
}

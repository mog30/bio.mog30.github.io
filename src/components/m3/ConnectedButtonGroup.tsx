import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MotionScheme, reducedMotionTransition } from '../../design/motionScheme';

export interface ConnectedButtonOption<T extends string> {
  value: T;
  label: string;
  /** Material Symbols Rounded icon ligature name (e.g. "translate") or custom node. */
  icon?: string | ReactNode;
  ariaLabel?: string;
}

export interface ConnectedButtonGroupProps<T extends string> {
  options: ConnectedButtonOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Material 3 Expressive Connected Button Group (UI_GUIDELINES.md §5)
 * powered by authentic `@material/web` `<md-ripple>`, `<md-focus-ring>`, and `<md-icon>`.
 *
 * - Replaces deprecated SegmentedButton.
 * - Uses connectedLeading / connectedMiddle / connectedTrailing corner shapes.
 * - Expands the pressed button while compressing neighbors (Compose `animateWidth` analogue).
 * - Full WAI-ARIA `radiogroup` / `radio` semantics with roving tabIndex and arrow keys.
 */
export function ConnectedButtonGroup<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  className = '',
}: ConnectedButtonGroupProps<T>) {
  const [pressedValue, setPressedValue] = useState<T | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const spatialTransition = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.fastSpatial;
  const effectsTransition = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.fastEffects;

  const minHeightClass = size === 'sm' ? 'min-h-10' : 'min-h-12';
  const basePadX = size === 'sm' ? 14 : 18;
  const expandedPadX = size === 'sm' ? 20 : 24;
  const compressedPadX = size === 'sm' ? 11 : 14;

  const getRadii = (index: number, isChecked: boolean, isPressed: boolean) => {
    const isLeading = index === 0;
    const isTrailing = index === options.length - 1;
    const isSingle = options.length === 1;

    if (isSingle) {
      return isPressed ? '12px' : '9999px';
    }

    if (isChecked) {
      return isPressed ? '14px' : '9999px';
    }

    const inner = isPressed ? '6px' : '8px';
    const outer = isPressed ? '16px' : '9999px';

    if (isLeading) {
      return `${outer} ${inner} ${inner} ${outer}`;
    }
    if (isTrailing) {
      return `${inner} ${outer} ${outer} ${inner}`;
    }
    return `${inner} ${inner} ${inner} ${inner}`;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % options.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + options.length) % options.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = options.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      onChange(options[nextIndex].value);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`inline-flex items-stretch gap-[var(--mog-button-group-connected-space)] ${className}`}
    >
      {options.map((opt, idx) => {
        const isChecked = opt.value === value;
        const isPressed = pressedValue === opt.value;
        const neighborIsPressed = pressedValue !== null && pressedValue !== opt.value;

        const targetPaddingX = isPressed
          ? expandedPadX
          : neighborIsPressed
            ? compressedPadX
            : isChecked
              ? basePadX + 3
              : basePadX;

        const targetRadius = getRadii(idx, isChecked, isPressed);

        const rippleStyle = {
          '--md-ripple-hover-color': isChecked
            ? 'var(--md-sys-color-on-primary)'
            : 'var(--md-sys-color-on-surface)',
          '--md-ripple-pressed-color': isChecked
            ? 'var(--md-sys-color-on-primary)'
            : 'var(--md-sys-color-on-surface)',
          '--md-focus-ring-shape': targetRadius,
        } as CSSProperties;

        return (
          <motion.button
            key={opt.value}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isChecked}
            tabIndex={isChecked ? 0 : -1}
            aria-label={opt.ariaLabel ?? opt.label}
            data-cursor="interactive"
            style={rippleStyle}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onPointerDown={() => setPressedValue(opt.value)}
            onPointerUp={() => setPressedValue(null)}
            onPointerLeave={() => setPressedValue(null)}
            onPointerCancel={() => setPressedValue(null)}
            animate={{
              borderRadius: targetRadius,
              paddingLeft: targetPaddingX,
              paddingRight: targetPaddingX,
              backgroundColor: isChecked
                ? 'var(--md-sys-color-primary)'
                : 'var(--md-sys-color-surface-container-high)',
              color: isChecked
                ? 'var(--md-sys-color-on-primary)'
                : 'var(--md-sys-color-on-surface)',
            }}
            transition={{
              borderRadius: spatialTransition,
              paddingLeft: spatialTransition,
              paddingRight: spatialTransition,
              backgroundColor: effectsTransition,
              color: effectsTransition,
            }}
            className={`relative inline-flex items-center justify-center gap-2 border-0 outline-none ${minHeightClass} md-typescale-label-large-emphasized select-none whitespace-nowrap`}
          >
            <md-ripple />
            <md-focus-ring />

            {opt.icon && (
              <span className="relative z-10 inline-flex shrink-0 items-center justify-center" aria-hidden="true">
                {typeof opt.icon === 'string' ? (
                  <md-icon
                    data-filled={isChecked ? 'true' : 'false'}
                    style={{ '--md-icon-size': '18px' } as CSSProperties}
                  >
                    {opt.icon}
                  </md-icon>
                ) : (
                  opt.icon
                )}
              </span>
            )}
            <span className="relative z-10">{opt.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

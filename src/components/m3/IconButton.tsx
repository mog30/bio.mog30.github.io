import { useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MotionScheme, reducedMotionTransition } from '../../design/motionScheme';

export type IconButtonWidth = 'narrow' | 'uniform' | 'wide';
export type IconButtonVariant = 'tonal' | 'filled' | 'standard';

export interface IconButtonProps {
  /** Material Symbols Rounded ligature name (e.g. "music_note") or custom ReactNode. */
  icon: string | ReactNode;
  /** Optional alternate icon shown when `toggleable && checked`. */
  selectedIcon?: string | ReactNode;
  ariaLabel: string;
  onClick?: () => void;
  checked?: boolean;
  toggleable?: boolean;
  widthOption?: IconButtonWidth;
  variant?: IconButtonVariant;
  disabled?: boolean;
  className?: string;
  title?: string;
}

const WIDTH_METRICS: Record<IconButtonWidth, { w: number; h: number }> = {
  narrow: { w: 36, h: 40 },
  uniform: { w: 40, h: 40 },
  wide: { w: 52, h: 40 },
};

/**
 * Material 3 Expressive Morphing IconButton (UI_GUIDELINES.md §5)
 * with authentic `@material/web` `<md-ripple>`, `<md-focus-ring>`, and `<md-icon>`.
 *
 * - Supports Narrow / Uniform (circle) / Wide (capsule) visual containers.
 * - Maintains a minimum 48x48px accessible hit target.
 * - Morphs corner radius on press & checked state via spatial spring;
 *   colors transition with critically damped effects spring.
 */
export function IconButton({
  icon,
  selectedIcon,
  ariaLabel,
  onClick,
  checked = false,
  toggleable = false,
  widthOption = 'uniform',
  variant = 'tonal',
  disabled = false,
  className = '',
  title,
}: IconButtonProps) {
  const [pressed, setPressed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const spatialTransition = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.fastSpatial;
  const effectsTransition = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.fastEffects;

  const { w, h } = WIDTH_METRICS[widthOption];

  const isSelected = toggleable && checked;
  const borderRadius = pressed ? '10px' : isSelected ? '14px' : '9999px';

  const getColors = () => {
    if (isSelected) {
      return {
        bg: 'var(--md-sys-color-primary)',
        fg: 'var(--md-sys-color-on-primary)',
      };
    }

    if (variant === 'filled') {
      return {
        bg: 'var(--md-sys-color-primary-container)',
        fg: 'var(--md-sys-color-on-primary-container)',
      };
    }

    if (variant === 'standard') {
      return {
        bg: 'rgba(0, 0, 0, 0)',
        fg: 'var(--md-sys-color-on-surface-variant)',
      };
    }

    return {
      bg: 'var(--md-sys-color-secondary-container)',
      fg: 'var(--md-sys-color-on-secondary-container)',
    };
  };

  const { bg, fg } = getColors();
  const activeIcon = isSelected && selectedIcon ? selectedIcon : icon;

  const tokenStyle = {
    width: w,
    height: h,
    '--md-ripple-hover-color': fg,
    '--md-ripple-pressed-color': fg,
    '--md-focus-ring-shape': borderRadius,
  } as CSSProperties;

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={toggleable ? checked : undefined}
      title={title ?? ariaLabel}
      disabled={disabled}
      data-cursor="interactive"
      onClick={onClick}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      className={`inline-flex min-h-12 min-w-12 items-center justify-center border-0 bg-transparent p-0 outline-none disabled:opacity-38 ${className}`}
    >
      <motion.span
        style={tokenStyle}
        animate={{
          borderRadius,
          scale: pressed ? 0.94 : 1,
          backgroundColor: bg,
          color: fg,
        }}
        transition={{
          borderRadius: spatialTransition,
          scale: spatialTransition,
          backgroundColor: effectsTransition,
          color: effectsTransition,
        }}
        className="relative inline-flex items-center justify-center"
      >
        <md-ripple disabled={disabled} />
        <md-focus-ring />
        <span className="relative z-10 inline-flex items-center justify-center" aria-hidden="true">
          {typeof activeIcon === 'string' ? (
            <md-icon
              data-filled={isSelected ? 'true' : 'false'}
              style={{ '--md-icon-size': '20px' } as CSSProperties}
            >
              {activeIcon}
            </md-icon>
          ) : (
            activeIcon
          )}
        </span>
      </motion.span>
    </button>
  );
}

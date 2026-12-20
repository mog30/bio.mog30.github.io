import { useEffect, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ConnectedButtonGroup } from '../m3/ConnectedButtonGroup';
import { MotionScheme, reducedMotionTransition } from '../../design/motionScheme';
import {
  ACCENT_PRESETS,
  type AccentId,
  type SurfaceMode,
} from '../../design/theme';

interface ThemeSheetProps {
  open: boolean;
  accent: AccentId;
  surfaceMode: SurfaceMode;
  onAccentChange: (accent: AccentId) => void;
  onSurfaceModeChange: (mode: SurfaceMode) => void;
  onClose: () => void;
}

const ACCENTS = Object.values(ACCENT_PRESETS);

/**
 * Dedicated Appearance / Palette submenu beside the audio player:
 * - Surface mode: Dark (default), AMOLED, Light
 * - Abstract color swatches (no character labels)
 */
export function ThemeSheet({
  open,
  accent,
  surfaceMode,
  onAccentChange,
  onSurfaceModeChange,
  onClose,
}: ThemeSheetProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const spatial = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.defaultSpatial;
  const effects = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.fastEffects;

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          aria-label="Appearance"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ y: spatial, scale: spatial, opacity: effects }}
          style={{ '--md-elevation-level': 3 } as CSSProperties}
          className="fixed right-4 bottom-[calc(88px+env(safe-area-inset-bottom))] left-4 z-40 mx-auto max-w-xs rounded-xl-inc border border-outline-variant/45 bg-surface-container-high/95 p-4 backdrop-blur-md lg:right-6 lg:bottom-6 lg:left-auto lg:mx-0 lg:w-[300px]"
        >
          <md-elevation />

          <div className="mb-3 flex items-center justify-between">
            <span className="md-typescale-label-medium-emphasized uppercase tracking-wider text-primary">
              Appearance
            </span>
            <md-icon-button aria-label="Close appearance menu" onClick={onClose}>
              <md-icon>close</md-icon>
            </md-icon-button>
          </div>

          <div className="flex flex-col gap-4">
            <ConnectedButtonGroup
              ariaLabel="Surface theme mode"
              size="sm"
              value={surfaceMode}
              onChange={onSurfaceModeChange}
              className="w-full justify-center"
              options={[
                { value: 'dark', label: 'Dark' },
                { value: 'amoled', label: 'AMOLED' },
                { value: 'light', label: 'Light' },
              ]}
            />

            <div className="flex items-center justify-between gap-2" role="radiogroup" aria-label="Accent color">
              {ACCENTS.map((item) => {
                const selected = item.id === accent;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={item.label}
                    title={item.label}
                    data-cursor="interactive"
                    onClick={() => onAccentChange(item.id)}
                    style={{
                      backgroundColor: item.seed,
                      '--md-focus-ring-shape': selected ? '14px' : '9999px',
                    } as CSSProperties}
                    className={`relative flex h-11 w-11 items-center justify-center border-2 outline-none transition-[border-radius,transform] duration-200 ${
                      selected
                        ? 'scale-105 rounded-[14px] border-on-surface'
                        : 'rounded-full border-transparent hover:scale-105'
                    }`}
                  >
                    <md-ripple />
                    <md-focus-ring />
                    {selected && (
                      <md-icon
                        style={{ '--md-icon-size': '20px', color: '#FFFFFF' } as CSSProperties}
                      >
                        check
                      </md-icon>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

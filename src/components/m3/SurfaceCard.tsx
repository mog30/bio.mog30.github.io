import type { CSSProperties, ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MotionScheme, reducedMotionTransition } from '../../design/motionScheme';

export type SurfaceLevel = 'lowest' | 'low' | 'default' | 'high' | 'highest';
export type SurfaceRadius = 'lg' | 'lg-inc' | 'xl' | 'xl-inc';

export interface SurfaceCardProps {
  children: ReactNode;
  level?: SurfaceLevel;
  radius?: SurfaceRadius;
  interactive?: boolean;
  /** Optional Material elevation level (0-5) using native `<md-elevation>` when needed. */
  elevation?: 0 | 1 | 2 | 3;
  className?: string;
  id?: string;
  onClick?: () => void;
}

const LEVEL_CLASSES: Record<SurfaceLevel, string> = {
  lowest: 'bg-surface-container-lowest',
  low: 'bg-surface-container-low',
  default: 'bg-surface-container',
  high: 'bg-surface-container-high',
  highest: 'bg-surface-container-highest',
};

const RADIUS_CLASSES: Record<SurfaceRadius, string> = {
  lg: 'rounded-lg',
  'lg-inc': 'rounded-lg-inc',
  xl: 'rounded-xl',
  'xl-inc': 'rounded-xl-inc',
};

/**
 * Material 3 tonal surface container (`surfaceContainer*`), optionally pairing
 * native `<md-ripple>` + `<md-elevation>` when interactive.
 */
export function SurfaceCard({
  children,
  level = 'default',
  radius = 'xl',
  interactive = false,
  elevation = 0,
  className = '',
  id,
  onClick,
}: SurfaceCardProps) {
  const prefersReducedMotion = useReducedMotion();

  const elevationStyle =
    elevation > 0 ? ({ '--md-elevation-level': elevation } as CSSProperties) : undefined;

  if (!interactive) {
    return (
      <div
        id={id}
        style={elevationStyle}
        className={`relative border border-outline-variant/30 ${LEVEL_CLASSES[level]} ${RADIUS_CLASSES[radius]} ${className}`}
      >
        {elevation > 0 && <md-elevation />}
        {children}
      </div>
    );
  }

  return (
    <motion.div
      id={id}
      style={elevationStyle}
      data-cursor="interactive"
      onClick={onClick}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
      transition={
        prefersReducedMotion ? reducedMotionTransition : MotionScheme.expressive.fastSpatial
      }
      className={`relative border border-outline-variant/35 ${LEVEL_CLASSES[level]} ${RADIUS_CLASSES[radius]} ${className}`}
    >
      {elevation > 0 && <md-elevation />}
      <md-ripple />
      {children}
    </motion.div>
  );
}

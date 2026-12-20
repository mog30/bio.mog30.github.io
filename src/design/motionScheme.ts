import type { Transition } from 'motion/react';

/**
 * Material 3 Expressive MotionScheme (UI_GUIDELINES.md §3)
 *
 * Exact physics derived from Android Compose M3 Expressive spring tokens:
 *   c = 2 * dampingRatio * sqrt(stiffness * mass)
 *
 * Rules:
 * - Spatial (dampingRatio < 1.0): ONLY for geometry (position, scale, width, radius, shape morph).
 * - Effects (dampingRatio = 1.0): ONLY for opacity and color (zero overshoot).
 */
function springFromRatio(stiffness: number, dampingRatio: number, mass = 1): Transition {
  return {
    type: 'spring',
    stiffness,
    damping: Number((2 * dampingRatio * Math.sqrt(stiffness * mass)).toFixed(2)),
    mass,
  };
}

export const MotionScheme = {
  expressive: {
    // Spatial springs — subtle natural bounce (overshoot)
    fastSpatial: springFromRatio(800, 0.6),
    defaultSpatial: springFromRatio(380, 0.8),
    slowSpatial: springFromRatio(200, 0.8),

    // Effects springs — critically damped (zero overshoot)
    fastEffects: springFromRatio(3800, 1.0),
    defaultEffects: springFromRatio(1600, 1.0),
    slowEffects: springFromRatio(800, 1.0),
  },
} as const;

/**
 * Spring config specifically tuned for the viscous dot cursor:
 * noticeable tactile inertia without feeling sluggish.
 */
export const cursorSpring = {
  stiffness: 230,
  damping: 26,
  mass: 0.72,
} as const;

export const reducedMotionTransition: Transition = {
  duration: 0.01,
};

/**
 * Raw spring parameters for Motion's `useSpring` hook (which accepts SpringOptions).
 */
export const SpatialSpringOptions = {
  fast: { stiffness: 800, damping: 33.94, mass: 1 },
  default: { stiffness: 380, damping: 31.19, mass: 1 },
  slow: { stiffness: 200, damping: 22.63, mass: 1 },
} as const;

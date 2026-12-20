import { useEffect, useId, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  getMaterialShapePoints,
  morphPointsToPath,
  type MaterialShapeName,
  type Point2D,
} from '../../design/shapes';

export interface ShapeMorphProps {
  shape: MaterialShapeName;
  size?: number;
  className?: string;
  fillClassName?: string;
  strokeClassName?: string;
  strokeWidth?: number;
  springSpeed?: 'fast' | 'default' | 'slow';
  children?: React.ReactNode;
  imageSrc?: string;
  imageAlt?: string;
  ariaLabel?: string;
}

const SPRING_PARAMS = {
  fast: { stiffness: 520, dampingRatio: 0.84 },
  default: { stiffness: 320, dampingRatio: 0.82 },
  slow: { stiffness: 200, dampingRatio: 0.85 },
} as const;

/**
 * Smooth, zero-jitter SVG shape morphing driven by a direct RAF spring integrator
 * (zero React re-renders per frame, zero 1-frame snap on shape changes).
 */
export function ShapeMorph({
  shape,
  size = 96,
  className = '',
  fillClassName = 'fill-primary-container',
  strokeClassName = '',
  strokeWidth = 0,
  springSpeed = 'default',
  children,
  imageSrc,
  imageAlt = '',
  ariaLabel,
}: ShapeMorphProps) {
  const clipId = useId();
  const prefersReducedMotion = useReducedMotion();

  const pathRef = useRef<SVGPathElement | null>(null);
  const clipPathRef = useRef<SVGPathElement | null>(null);

  const currentPtsRef = useRef<Point2D[]>(getMaterialShapePoints(shape));
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const targetPts = getMaterialShapePoints(shape);
    const startPts = currentPtsRef.current.map((pt) => ({ ...pt }));

    window.cancelAnimationFrame(rafRef.current);

    const writePath = (pts: Point2D[]) => {
      const d = morphPointsToPath(pts, pts, 0);
      if (pathRef.current) pathRef.current.setAttribute('d', d);
      if (clipPathRef.current) clipPathRef.current.setAttribute('d', d);
    };

    if (prefersReducedMotion) {
      currentPtsRef.current = targetPts;
      writePath(targetPts);
      return;
    }

    const { stiffness, dampingRatio } = SPRING_PARAMS[springSpeed];
    const damping = 2 * dampingRatio * Math.sqrt(stiffness);

    let progress = 0;
    let velocity = 0;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.032);
      lastTs = ts;

      // Sub-stepped semi-implicit Euler integration for crisp stability at any refresh rate
      const subSteps = 2;
      const h = dt / subSteps;
      for (let s = 0; s < subSteps; s++) {
        const force = stiffness * (1 - progress) - damping * velocity;
        velocity += force * h;
        progress += velocity * h;
      }

      const d = morphPointsToPath(startPts, targetPts, progress);
      if (pathRef.current) pathRef.current.setAttribute('d', d);
      if (clipPathRef.current) clipPathRef.current.setAttribute('d', d);

      // Update current snapshot smoothly for mid-flight interruptions
      const live: Point2D[] = new Array(startPts.length);
      for (let i = 0; i < startPts.length; i++) {
        live[i] = {
          x: startPts[i].x + (targetPts[i].x - startPts[i].x) * progress,
          y: startPts[i].y + (targetPts[i].y - startPts[i].y) * progress,
        };
      }
      currentPtsRef.current = live;

      if (Math.abs(1 - progress) < 0.0008 && Math.abs(velocity) < 0.0008) {
        currentPtsRef.current = targetPts;
        writePath(targetPts);
        return;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafRef.current);
    };
  }, [shape, springSpeed, prefersReducedMotion]);

  const initialPath = morphPointsToPath(
    getMaterialShapePoints(shape),
    getMaterialShapePoints(shape),
    0,
  );

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="block h-full w-full overflow-visible"
        aria-hidden={!ariaLabel}
      >
        {imageSrc && (
          <defs>
            <clipPath id={clipId}>
              <path ref={clipPathRef} d={initialPath} />
            </clipPath>
          </defs>
        )}

        <path
          ref={pathRef}
          d={initialPath}
          className={`${fillClassName} ${strokeClassName}`}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />

        {imageSrc && (
          <image
            href={imageSrc}
            width="100"
            height="100"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          >
            {imageAlt && <title>{imageAlt}</title>}
          </image>
        )}
      </svg>

      {children && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}

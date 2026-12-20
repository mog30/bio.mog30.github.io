/**
 * Material 3 Expressive RoundedPolygon & Morphing Engine (UI_GUIDELINES.md §6).
 *
 * Implements true corner-rounded star/polygon geometry (`RoundedPolygon`) with
 * quadratic-arc corner rounding + uniform arc-length perimeter resampling (N = 240)
 * so shapes like `Cookie9Sided` have soft, pillowy M3E scallops (never sharp corners)
 * and morph smoothly between any pair without twisting or snapping.
 */

export const ShapeDefaults = {
  extraSmall: 4,
  small: 8,
  medium: 12,
  large: 16,
  largeIncreased: 20,
  extraLarge: 28,
  extraLargeIncreased: 32,
  extraExtraLarge: 48,
  full: 9999,
} as const;

export type MaterialShapeName =
  | 'circle'
  | 'square'
  | 'cookie7Sided'
  | 'cookie9Sided'
  | 'softBurst'
  | 'clover4Leaf';

export interface Point2D {
  x: number;
  y: number;
}

const SAMPLE_COUNT = 240;
const CENTER = 50;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Builds a smooth closed contour by rounding every vertex of `vertices` using
 * symmetric corner rounding (tangent-continuous quadratic Bezier arcs),
 * then resamples it to exactly `SAMPLE_COUNT` arc-length-uniform points
 * aligned to angle -PI/2 (12 o'clock).
 */
function buildRoundedPolygon(
  vertices: Point2D[],
  roundingFraction: number,
  outerRoundingFraction?: number,
): Point2D[] {
  const n = vertices.length;
  const dense: Point2D[] = [];
  const arcSteps = 14;
  const lineSteps = 4;

  for (let i = 0; i < n; i++) {
    const prev = vertices[(i - 1 + n) % n];
    const curr = vertices[i];
    const next = vertices[(i + 1) % n];

    const f =
      outerRoundingFraction !== undefined && i % 2 === 0
        ? outerRoundingFraction
        : roundingFraction;
    const clampedF = Math.min(0.49, Math.max(0.02, f));

    const pIn: Point2D = {
      x: lerp(curr.x, prev.x, clampedF),
      y: lerp(curr.y, prev.y, clampedF),
    };
    const pOut: Point2D = {
      x: lerp(curr.x, next.x, clampedF),
      y: lerp(curr.y, next.y, clampedF),
    };

    // Quadratic Bezier corner arc: pIn -> curr (control) -> pOut
    for (let s = 0; s <= arcSteps; s++) {
      const t = s / arcSteps;
      const omt = 1 - t;
      dense.push({
        x: omt * omt * pIn.x + 2 * omt * t * curr.x + t * t * pOut.x,
        y: omt * omt * pIn.y + 2 * omt * t * curr.y + t * t * pOut.y,
      });
    }

    // Short connecting segment to next vertex's entry point
    const nextNext = vertices[(i + 2) % n];
    const nextF =
      outerRoundingFraction !== undefined && (i + 1) % 2 === 0
        ? outerRoundingFraction
        : roundingFraction;
    const nextClamped = Math.min(0.49, Math.max(0.02, nextF));
    const nextIn: Point2D = {
      x: lerp(next.x, curr.x, nextClamped),
      y: lerp(next.y, curr.y, nextClamped),
    };

    if (dist(pOut, nextIn) > 0.25) {
      for (let s = 1; s < lineSteps; s++) {
        const t = s / lineSteps;
        dense.push({
          x: lerp(pOut.x, nextIn.x, t),
          y: lerp(pOut.y, nextIn.y, t),
        });
      }
    }
    void nextNext;
  }

  return resampleClosedContour(dense, SAMPLE_COUNT);
}

function resampleClosedContour(raw: Point2D[], count: number): Point2D[] {
  const m = raw.length;
  const cumLen: number[] = new Array(m + 1);
  cumLen[0] = 0;

  for (let i = 0; i < m; i++) {
    cumLen[i + 1] = cumLen[i] + dist(raw[i], raw[(i + 1) % m]);
  }
  const totalLen = cumLen[m];

  const sampled: Point2D[] = new Array(count);
  let seg = 0;

  for (let i = 0; i < count; i++) {
    const target = (i / count) * totalLen;
    while (seg < m - 1 && cumLen[seg + 1] < target) {
      seg++;
    }
    const segStart = cumLen[seg];
    const segLen = Math.max(1e-6, cumLen[seg + 1] - segStart);
    const localT = (target - segStart) / segLen;
    const a = raw[seg];
    const b = raw[(seg + 1) % m];
    sampled[i] = {
      x: lerp(a.x, b.x, localT),
      y: lerp(a.y, b.y, localT),
    };
  }

  // Rotate array so index 0 is closest to 12 o'clock (-PI/2) for twist-free morphing
  let topIndex = 0;
  let bestScore = Infinity;
  for (let i = 0; i < count; i++) {
    const angle = Math.atan2(sampled[i].y - CENTER, sampled[i].x - CENTER);
    let diff = Math.abs(angle - -Math.PI / 2);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    if (diff < bestScore) {
      bestScore = diff;
      topIndex = i;
    }
  }

  if (topIndex === 0) return sampled;
  return [...sampled.slice(topIndex), ...sampled.slice(0, topIndex)];
}

function makeStarVertices(
  lobes: number,
  outerR: number,
  innerR: number,
  phaseOffset = 0,
): Point2D[] {
  const total = lobes * 2;
  const verts: Point2D[] = new Array(total);
  for (let i = 0; i < total; i++) {
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2 + phaseOffset;
    const r = i % 2 === 0 ? outerR : innerR;
    verts[i] = {
      x: CENTER + r * Math.cos(angle),
      y: CENTER + r * Math.sin(angle),
    };
  }
  return verts;
}

function makeCircle(): Point2D[] {
  const pts: Point2D[] = new Array(SAMPLE_COUNT);
  const r = 43.5;
  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const angle = (i / SAMPLE_COUNT) * Math.PI * 2 - Math.PI / 2;
    pts[i] = {
      x: CENTER + r * Math.cos(angle),
      y: CENTER + r * Math.sin(angle),
    };
  }
  return pts;
}

const SHAPE_CACHE: Record<MaterialShapeName, Point2D[]> = {
  circle: makeCircle(),

  // Soft M3 Expressive rounded square (squircle feel)
  square: buildRoundedPolygon(
    [
      { x: 9, y: 9 },
      { x: 91, y: 9 },
      { x: 91, y: 91 },
      { x: 9, y: 91 },
    ],
    0.34,
  ),

  // Authentic MaterialShapes.Cookie7Sided — soft plump 7-scallop cookie
  cookie7Sided: buildRoundedPolygon(makeStarVertices(7, 46.8, 37.2), 0.44, 0.48),

  // Authentic MaterialShapes.Cookie9Sided — plush, generously rounded 9-scallop cookie
  cookie9Sided: buildRoundedPolygon(makeStarVertices(9, 46.5, 38.2), 0.45, 0.48),

  // Authentic MaterialShapes.SoftBurst — 10-lobe soft rounded burst
  softBurst: buildRoundedPolygon(makeStarVertices(10, 47.0, 34.0), 0.42, 0.44),

  // Authentic MaterialShapes.Clover4Leaf — 4 soft rounded petals
  clover4Leaf: buildRoundedPolygon(makeStarVertices(4, 47.5, 31.5, Math.PI / 4), 0.44, 0.48),
};

export function getMaterialShapePoints(name: MaterialShapeName): Point2D[] {
  return SHAPE_CACHE[name];
}

export function morphPointsToPath(
  from: Point2D[],
  to: Point2D[],
  progress: number,
): string {
  const len = from.length;
  const parts: string[] = new Array(len + 1);

  for (let i = 0; i < len; i++) {
    const x = from[i].x + (to[i].x - from[i].x) * progress;
    const y = from[i].y + (to[i].y - from[i].y) * progress;
    parts[i] = `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  parts[len] = 'Z';
  return parts.join(' ');
}

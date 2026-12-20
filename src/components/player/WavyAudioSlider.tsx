import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { useReducedMotion } from 'motion/react';

interface WavyAudioSliderProps {
  value: number;
  max: number;
  playing: boolean;
  onChange: (nextValue: number) => void;
  ariaLabel?: string;
}

/**
 * Canonical Material 3 Expressive wavy media progress bar:
 * - Animated sinusoidal wave on the active track while playing
 * - Smoothly flattens to a straight track when paused
 * - Vertical rounded pill thumb with clean track gap
 * - Zero React re-renders during wave animation (direct RAF SVG path updates)
 */
export function WavyAudioSlider({
  value,
  max,
  playing,
  onChange,
  ariaLabel = 'Seek track',
}: WavyAudioSliderProps) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const wavePathRef = useRef<SVGPathElement | null>(null);

  const [width, setWidth] = useState(280);
  const [dragging, setDragging] = useState(false);

  const safeMax = Math.max(1, max);
  const fraction = Math.min(1, Math.max(0, value / safeMax));
  const fractionRef = useRef(fraction);
  fractionRef.current = fraction;

  const playingRef = useRef(playing);
  playingRef.current = playing;

  const widthRef = useRef(width);
  widthRef.current = width;

  // Measure actual container width responsively
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const update = () => {
      const nextW = Math.max(80, Math.round(el.getBoundingClientRect().width));
      setWidth(nextW);
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Direct RAF wave oscillator (smoothly lerps amplitude between playing=3.6px and paused=0px)
  useEffect(() => {
    const midY = 14;
    const wavelength = 24;
    const targetMaxAmp = prefersReducedMotion ? 0 : 3.4;

    let phase = 0;
    let amp = playingRef.current ? targetMaxAmp : 0;
    let lastTs = performance.now();
    let rafId = 0;

    const buildWavePath = (w: number, frac: number, currentAmp: number, currentPhase: number) => {
      const thumbGap = 7;
      const endX = Math.max(2, frac * w - thumbGap);
      if (endX <= 3) return '';

      if (currentAmp < 0.08) {
        return `M 2 ${midY} L ${endX.toFixed(1)} ${midY}`;
      }

      const step = 2.5;
      const parts: string[] = [];
      for (let x = 2; x <= endX; x += step) {
        // Gentle envelope near start & thumb so wave joins cleanly without clipped stubs
        const edgeIn = Math.min(1, (x - 2) / 10);
        const edgeOut = Math.min(1, (endX - x) / 10);
        const env = edgeIn * edgeOut;
        const y = midY + Math.sin((x / wavelength) * Math.PI * 2 - currentPhase) * currentAmp * env;
        parts.push(`${x === 2 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(2)}`);
      }
      parts.push(`L${endX.toFixed(1)} ${midY}`);
      return parts.join(' ');
    };

    const tick = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      const targetAmp = playingRef.current ? targetMaxAmp : 0;
      amp += (targetAmp - amp) * Math.min(1, dt * 8.5);

      if (amp > 0.05) {
        phase += dt * 4.4;
      }

      const d = buildWavePath(widthRef.current, fractionRef.current, amp, phase);
      if (wavePathRef.current) {
        wavePathRef.current.setAttribute('d', d);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  const valueFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return value;
    const rect = el.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.round(frac * safeMax);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    onChange(valueFromClientX(e.clientX));
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    onChange(valueFromClientX(e.clientX));
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setDragging(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = Math.max(5, Math.round(safeMax * 0.03));
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(Math.min(safeMax, value + step));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(0, value - step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onChange(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      onChange(safeMax);
    }
  };

  const thumbX = fraction * width;
  const inactiveStart = Math.min(width - 2, thumbX + 7);
  const showInactive = width - inactiveStart > 4;

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={Math.round(value)}
      data-cursor="interactive"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      style={{ '--md-focus-ring-shape': '9999px' } as CSSProperties}
      className="relative flex h-9 w-full touch-none items-center outline-none select-none"
    >
      <md-focus-ring />

      <svg
        width={width}
        height={28}
        viewBox={`0 0 ${width} 28`}
        className="block w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Inactive right-side rounded track */}
        {showInactive && (
          <line
            x1={inactiveStart}
            y1={14}
            x2={width - 2}
            y2={14}
            stroke="var(--md-sys-color-surface-container-highest)"
            strokeWidth={4}
            strokeLinecap="round"
          />
        )}

        {/* Active left-side M3 wavy line */}
        <path
          ref={wavePathRef}
          fill="none"
          stroke="var(--md-sys-color-primary)"
          strokeWidth={3.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Expressive vertical pill handle */}
        <rect
          x={Math.max(0, Math.min(width - 4.5, thumbX - 2.25))}
          y={dragging ? 2 : 4}
          width={4.5}
          height={dragging ? 24 : 20}
          rx={2.25}
          fill="var(--md-sys-color-primary)"
        />
      </svg>
    </div>
  );
}

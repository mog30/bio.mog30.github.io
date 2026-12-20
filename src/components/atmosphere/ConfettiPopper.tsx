import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface ConfettiPopperProps {
  /** Incrementing trigger id; each non-zero value fires one crisp party-popper burst. */
  burstKey: number;
  origin: { x: number; y: number } | null;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  color: string;
  life: number;
  maxLife: number;
}

const POPPER_COLORS = ['#FFB77C', '#FFDCC2', '#EBB7AE', '#C4CC95', '#F7B2C4', '#FFE5A8'];

/**
 * Single party-popper confetti burst originating directly from the event badge.
 * Automatically clears and stops its RAF loop once every ribbon fades out.
 */
export function ConfettiPopper({ burstKey, origin }: ConfettiPopperProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (burstKey === 0 || prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ox = origin?.x ?? width * 0.5;
    const oy = origin?.y ?? height * 0.25;

    const count = width < 640 ? 48 : 68;
    const pieces: ConfettiPiece[] = Array.from({ length: count }, () => {
      // Fan outward in an energetic popper arc (biased upward/outward)
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.55;
      const speed = 3.2 + Math.random() * 7.8;
      return {
        x: ox + (Math.random() - 0.5) * 14,
        y: oy + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        tilt: Math.random() * Math.PI,
        vTilt: 0.08 + Math.random() * 0.14,
        color: POPPER_COLORS[Math.floor(Math.random() * POPPER_COLORS.length)],
        life: 0,
        maxLife: 75 + Math.random() * 45,
      };
    });

    let rafId = 0;

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          pieces.splice(i, 1);
          continue;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 0.14;
        p.rot += p.vRot;
        p.tilt += p.vTilt;

        const prog = p.life / p.maxLife;
        const alpha = prog < 0.7 ? 1 : Math.max(0, 1 - (prog - 0.7) / 0.3);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.max(0.22, Math.abs(Math.cos(p.tilt))));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 1.5);
        ctx.fill();
        ctx.restore();
      }

      if (pieces.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [burstKey, origin, prefersReducedMotion]);

  if (burstKey === 0 || prefersReducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}

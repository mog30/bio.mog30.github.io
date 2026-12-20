import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface NewYearFireworksProps {
  active: boolean;
  /** Screen coordinates of the "Happy New Year" badge where rockets launch from. */
  origin: { x: number; y: number } | null;
  onComplete: () => void;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const FIREWORK_COLORS = ['#FFB77C', '#FFDCC2', '#EBB7AE', '#C4CC95', '#FFE5A8', '#F29F58'];

/**
 * Pure non-blocking full-screen fireworks show for 00:00 January 1st (and Jan 1–7 replay).
 * Launches glowing rockets straight out of the "Happy New Year" badge, bursts across the sky,
 * and auto-dismisses cleanly once the final spark fades out.
 */
export function NewYearFireworks({ active, origin, onComplete }: NewYearFireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!active) return;

    if (prefersReducedMotion) {
      const doneTimer = window.setTimeout(onComplete, 400);
      return () => window.clearTimeout(doneTimer);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rockets: Rocket[] = [];
    const sparks: FireworkSpark[] = [];
    let launching = true;

    const getOrigin = () => ({
      x: origin?.x ?? width * 0.5,
      y: origin?.y ?? height * 0.35,
    });

    const detonate = (cx: number, cy: number, baseColor: string) => {
      const count = width < 640 ? 38 : 58;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const speed = 1.6 + Math.random() * 4.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 46 + Math.random() * 34,
          size: 1.8 + Math.random() * 2.4,
          color: Math.random() < 0.75 ? baseColor : '#FFF6EC',
        });
      }
    };

    const launchRocket = (targetXFraction?: number) => {
      const { x: ox, y: oy } = getOrigin();
      const targetX =
        targetXFraction !== undefined
          ? width * targetXFraction
          : width * (0.14 + Math.random() * 0.72);
      const targetY = Math.max(
        height * 0.1,
        Math.min(oy - 70, height * (0.12 + Math.random() * 0.32)),
      );
      const frames = 26 + Math.random() * 14;
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

      rockets.push({
        x: ox,
        y: oy,
        vx: (targetX - ox) / frames,
        vy: (targetY - oy) / frames - 0.04 * frames * 0.5,
        targetY,
        color,
      });
    };

    // Opening fan straight out of the badge
    launchRocket(0.24);
    launchRocket(0.5);
    launchRocket(0.76);

    const salvoInterval = window.setInterval(() => {
      if (!launching || document.hidden) return;
      launchRocket();
      if (Math.random() < 0.45) {
        window.setTimeout(() => {
          if (launching) launchRocket();
        }, 160);
      }
    }, 640);

    const stopLaunchTimer = window.setTimeout(() => {
      launching = false;
      window.clearInterval(salvoInterval);
    }, 6800);

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      // Update & draw rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const prevX = r.x;
        const prevY = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.04;

        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= 0) {
          detonate(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update & draw explosion sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }

        const prevX = s.x;
        const prevY = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.972;
        s.vy = s.vy * 0.972 + 0.058;

        const p = s.life / s.maxLife;
        const alpha = Math.max(0, 1 - p * p);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size * (1 - p * 0.45);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.restore();
      }

      if (!launching && rockets.length === 0 && sparks.length === 0) {
        onComplete();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.clearInterval(salvoInterval);
      window.clearTimeout(stopLaunchTimer);
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [active, origin, prefersReducedMotion, onComplete]);

  if (!active || prefersReducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}

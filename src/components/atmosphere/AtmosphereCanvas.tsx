import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import type { Season, SpecialEvent } from '../../lib/atmosphere';
import type { SurfaceMode } from '../../design/theme';

interface AtmosphereCanvasProps {
  season: Season;
  event: SpecialEvent;
  surfaceMode: SurfaceMode;
}

type ParticleKind =
  | 'snow'
  | 'sparkle'
  | 'sakura'
  | 'firefly'
  | 'leaf'
  | 'pick'
  | 'note'
  | 'confetti'
  | 'ember';

interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  phase: number;
  alpha: number;
  color: string;
}

const LEAF_COLORS = ['#E8994A', '#D16D43', '#B84A39', '#E6B86A'];
const SAKURA_COLORS = ['#F7C4D4', '#F2AFC5', '#FCE0E8'];
const CONFETTI_COLORS = ['#FFB77C', '#EBB7AE', '#C4CC95', '#FFDCC2', '#F5A3B7'];
const YUI_COLORS = ['#FFB77C', '#F29F58', '#FFDCC2', '#E88873'];

function pickFrom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function chooseKind(season: Season, event: SpecialEvent): ParticleKind {
  if (event === 'birthday') return 'confetti';
  if (event === 'yui') {
    const r = Math.random();
    if (r < 0.32) return 'pick';
    if (r < 0.56) return 'note';
    return 'leaf';
  }
  if (event === 'halloween') {
    return Math.random() < 0.52 ? 'ember' : 'leaf';
  }
  if (event === 'christmas' || event === 'newyear' || event === 'midnight') {
    return Math.random() < 0.24 ? 'sparkle' : 'snow';
  }
  if (season === 'winter') return 'snow';
  if (season === 'spring') return 'sakura';
  if (season === 'summer') return 'firefly';
  return 'leaf';
}

function spawnParticle(
  w: number,
  h: number,
  season: Season,
  event: SpecialEvent,
  isLight: boolean,
  randomY: boolean,
): Particle {
  const kind = chooseKind(season, event);
  const x = Math.random() * w;
  const y = randomY
    ? Math.random() * h
    : kind === 'ember' || kind === 'firefly'
      ? h + 16
      : -18;

  switch (kind) {
    case 'snow':
      return {
        kind,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.45 + Math.random() * 0.95,
        size: 1.6 + Math.random() * 2.6,
        rotation: 0,
        vRot: 0,
        phase: Math.random() * Math.PI * 2,
        alpha: isLight ? 0.22 + Math.random() * 0.3 : 0.18 + Math.random() * 0.38,
        color: isLight ? '#8FA2B5' : '#F5EFEA',
      };
    case 'sparkle':
      return {
        kind,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.25,
        vy: 0.3 + Math.random() * 0.55,
        size: 2.5 + Math.random() * 3.5,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.02,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.42,
        color: isLight ? '#C97B22' : Math.random() < 0.5 ? '#FFD494' : '#FFB77C',
      };
    case 'sakura':
      return {
        kind,
        x,
        y,
        vx: -0.25 + Math.random() * 0.85,
        vy: 0.55 + Math.random() * 0.85,
        size: 4.5 + Math.random() * 4.5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.035,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.36,
        color: pickFrom(SAKURA_COLORS),
      };
    case 'firefly':
      return {
        kind,
        x,
        y: randomY ? Math.random() * h : h * (0.2 + Math.random() * 0.8),
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.15 - Math.random() * 0.3,
        size: 1.8 + Math.random() * 2.4,
        rotation: 0,
        vRot: 0,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.2 + Math.random() * 0.42,
        color: Math.random() < 0.65 ? '#FFD68A' : '#C4CC95',
      };
    case 'leaf':
      return {
        kind,
        x,
        y,
        vx: -0.2 + Math.random() * 0.8,
        vy: 0.65 + Math.random() * 0.9,
        size: 5.5 + Math.random() * 4.5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.03,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.24 + Math.random() * 0.32,
        color: pickFrom(LEAF_COLORS),
      };
    case 'pick':
      return {
        kind,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.5,
        vy: 0.5 + Math.random() * 0.75,
        size: 5.5 + Math.random() * 3.5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.26 + Math.random() * 0.3,
        color: pickFrom(YUI_COLORS),
      };
    case 'note':
      return {
        kind,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.4 + Math.random() * 0.6,
        size: 10 + Math.random() * 5,
        rotation: (Math.random() - 0.5) * 0.4,
        vRot: (Math.random() - 0.5) * 0.01,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.24 + Math.random() * 0.28,
        color: isLight ? '#8E4E00' : '#FFDCC2',
      };
    case 'confetti':
      return {
        kind,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.7,
        vy: 0.8 + Math.random() * 1.1,
        size: 4 + Math.random() * 4,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.3 + Math.random() * 0.38,
        color: pickFrom(CONFETTI_COLORS),
      };
    case 'ember':
      return {
        kind,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.55 - Math.random() * 0.9,
        size: 1.6 + Math.random() * 2.4,
        rotation: 0,
        vRot: 0,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.45,
        color: Math.random() < 0.6 ? '#FF8F3F' : '#FFB77C',
      };
  }
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle, t: number) {
  ctx.save();
  ctx.translate(p.x, p.y);

  switch (p.kind) {
    case 'snow': {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sparkle': {
      const twinkle = 0.55 + 0.45 * Math.sin(t * 0.003 + p.phase);
      ctx.globalAlpha = p.alpha * twinkle;
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      const r = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r);
      ctx.fill();
      break;
    }

    case 'sakura': {
      ctx.globalAlpha = p.alpha;
      ctx.rotate(p.rotation);
      ctx.scale(1, 0.72 + 0.28 * Math.sin(t * 0.002 + p.phase));
      ctx.fillStyle = p.color;
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.9, -s * 0.5, s * 0.85, s * 0.7, 0, s);
      ctx.bezierCurveTo(-s * 0.85, s * 0.7, -s * 0.9, -s * 0.5, 0, -s);
      ctx.fill();
      break;
    }

    case 'firefly': {
      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.0022 + p.phase));
      ctx.globalAlpha = p.alpha * pulse;
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 3.2);
      grad.addColorStop(0, p.color);
      grad.addColorStop(1, 'rgba(255, 214, 138, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'leaf': {
      ctx.globalAlpha = p.alpha;
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.75, 0, 0, s);
      ctx.quadraticCurveTo(-s * 0.75, 0, 0, -s);
      ctx.fill();
      break;
    }

    case 'pick': {
      // Rounded guitar pick silhouette (subtle Gita / Yui nod)
      ctx.globalAlpha = p.alpha;
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.quadraticCurveTo(s * 0.95, -s * 0.2, s * 0.6, -s * 0.75);
      ctx.quadraticCurveTo(0, -s * 1.05, -s * 0.6, -s * 0.75);
      ctx.quadraticCurveTo(-s * 0.95, -s * 0.2, 0, s);
      ctx.fill();
      break;
    }

    case 'note': {
      ctx.globalAlpha = p.alpha;
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.font = `${Math.round(p.size)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♪', 0, 0);
      break;
    }

    case 'confetti': {
      ctx.globalAlpha = p.alpha;
      ctx.rotate(p.rotation);
      const tilt = Math.cos(t * 0.004 + p.phase);
      ctx.scale(1, Math.max(0.25, Math.abs(tilt)));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.roundRect(-p.size * 0.55, -p.size * 0.3, p.size * 1.1, p.size * 0.6, 2);
      ctx.fill();
      break;
    }

    case 'ember': {
      const flicker = 0.5 + 0.5 * Math.sin(t * 0.005 + p.phase);
      ctx.globalAlpha = p.alpha * flicker;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

/**
 * Lightweight 2D Canvas ambient atmosphere layer.
 * Pauses automatically when tab is hidden or prefers-reduced-motion is enabled.
 */
export function AtmosphereCanvas({ season, event, surfaceMode }: AtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isLight = surfaceMode === 'light';

  useEffect(() => {
    if (prefersReducedMotion) return;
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

    const baseCount = width < 640 ? 28 : 48;
    const count = event === 'birthday' || event === 'midnight' ? Math.round(baseCount * 1.2) : baseCount;
    const particles: Particle[] = Array.from({ length: count }, () =>
      spawnParticle(width, height, season, event, isLight, true),
    );

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const sway =
          p.kind === 'firefly'
            ? Math.sin(now * 0.001 + p.phase) * 0.32
            : Math.sin(now * 0.0014 + p.phase) * 0.4;

        p.x += (p.vx + sway) * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;

        // Respawn cleanly when leaving viewport
        const outBottom = p.vy >= 0 && p.y > height + 24;
        const outTop = p.vy < 0 && p.y < -24;
        const outSide = p.x < -36 || p.x > width + 36;

        if (outBottom || outTop || outSide) {
          particles[i] = spawnParticle(width, height, season, event, isLight, false);
        }

        drawParticle(ctx, p, now);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [season, event, isLight, prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}

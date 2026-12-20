import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ShapeMorph, SurfaceCard } from '../m3';
import type { MaterialShapeName } from '../../design/shapes';
import { INTEREST_TAGS, SITE_CONFIG } from '../../data/site';
import {
  getNewYearCountdown,
  type AtmosphereState,
} from '../../lib/atmosphere';

interface HeroSectionProps {
  now: Date;
  atmosphere: AtmosphereState;
  onTriggerFireworks: (origin: { x: number; y: number } | null) => void;
  onTriggerConfetti: (origin: { x: number; y: number } | null) => void;
  onRegisterBadgeOrigin: (origin: { x: number; y: number } | null) => void;
}

const AVATAR_SHAPES: MaterialShapeName[] = [
  'cookie7Sided',
  'circle',
  'square',
  'softBurst',
  'clover4Leaf',
];

const SEASON_LABELS = {
  winter: 'Winter',
  spring: 'Spring',
  summer: 'Summer',
  autumn: 'Autumn',
} as const;

const EVENT_LABELS = {
  none: '',
  yui: "Yui's birthday",
  birthday: 'Birthday',
  halloween: 'Halloween',
  christmas: 'Merry Christmas!',
  newyear: 'New Year soon',
  midnight: 'Happy New Year',
} as const;

export function formatMog30Time(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: SITE_CONFIG.timezoneIana,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

function PumpkinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[14px] w-[14px] fill-current" aria-hidden="true">
      <path d="M13 3.2c.6-.7 1.5-1.2 2.4-1.2v2c-.5 0-1 .3-1.2.8-.2.4-.3.8-.3 1.3 2.9.3 5.1 2.9 5.1 6.4 0 3.9-2.5 7.5-7 7.5s-7-3.6-7-7.5c0-3.5 2.2-6.1 5.1-6.4.1-1.1.5-2.2 1.2-2.9h1.7zM9.2 11l-1.5 2.2h3L9.2 11zm5.6 0-1.5 2.2h3L14.8 11zm-6.1 4.4c1 .9 2.1 1.4 3.3 1.4s2.3-.5 3.3-1.4l-1.1-.8c-.7.5-1.4.8-2.2.8s-1.5-.3-2.2-.8l-1.1.8z" />
    </svg>
  );
}

/**
 * Centered Profile Card with configurable blurred & dimmed banner backdrop,
 * 7-sided cookie ShapeMorph avatar, hobby chips, and badge-origin celebratory effects.
 */
export function HeroSection({
  now,
  atmosphere,
  onTriggerFireworks,
  onTriggerConfetti,
  onRegisterBadgeOrigin,
}: HeroSectionProps) {
  const [shape, setShape] = useState<MaterialShapeName>('softBurst');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const badgeRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setShape('cookie7Sided'), 240);
    return () => window.clearTimeout(timer);
  }, []);

  const readBadgeCenter = useCallback((): { x: number; y: number } | null => {
    const el = badgeRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }, []);

  // Keep parent informed of the badge's screen coordinates & fire one birthday popper burst on arrival
  useEffect(() => {
    const syncOrigin = () => onRegisterBadgeOrigin(readBadgeCenter());
    const rafId = window.requestAnimationFrame(syncOrigin);
    window.addEventListener('resize', syncOrigin);

    let popTimer = 0;
    if (atmosphere.isBirthdayEvent) {
      const popKey = `mog30_bday_pop_${atmosphere.event}_${now.getFullYear()}`;
      if (!window.sessionStorage.getItem(popKey)) {
        window.sessionStorage.setItem(popKey, '1');
        popTimer = window.setTimeout(() => {
          onTriggerConfetti(readBadgeCenter());
        }, 420);
      }
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(popTimer);
      window.removeEventListener('resize', syncOrigin);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atmosphere.event, atmosphere.isBirthdayEvent, readBadgeCenter, onRegisterBadgeOrigin, onTriggerConfetti]);

  const cycleShape = () => {
    const nextIdx = (AVATAR_SHAPES.indexOf(shape) + 1) % AVATAR_SHAPES.length;
    setShape(AVATAR_SHAPES[nextIdx]);
  };

  const badgeLabel =
    atmosphere.event !== 'none'
      ? EVENT_LABELS[atmosphere.event]
      : SEASON_LABELS[atmosphere.season];

  const countdown = atmosphere.showCountdown ? getNewYearCountdown(now) : null;

  const renderEventIcon = () => {
    if (atmosphere.event === 'halloween') {
      return <PumpkinIcon />;
    }

    const iconName =
      atmosphere.event === 'yui' ||
      atmosphere.event === 'birthday' ||
      atmosphere.event === 'midnight'
        ? 'celebration'
        : atmosphere.event === 'christmas'
          ? 'park'
          : atmosphere.event === 'newyear'
            ? 'auto_awesome'
            : atmosphere.season === 'winter'
              ? 'ac_unit'
              : atmosphere.season === 'spring'
                ? 'local_florist'
                : atmosphere.season === 'summer'
                  ? 'wb_twilight'
                  : 'eco';

    return (
      <md-icon
        data-filled="true"
        style={{ '--md-icon-size': '14px' } as CSSProperties}
      >
        {iconName}
      </md-icon>
    );
  };

  // Subtle thin border + warm glow under important event badges
  const highlightStyle: CSSProperties | undefined = atmosphere.isHighlightedEvent
    ? {
        border: '1px solid color-mix(in srgb, var(--md-sys-color-primary) 72%, transparent)',
        boxShadow:
          '0 4px 18px -2px color-mix(in srgb, var(--md-sys-color-primary) 52%, transparent), 0 0 8px -1px color-mix(in srgb, var(--md-sys-color-primary) 35%, transparent)',
      }
    : undefined;

  const isInteractiveBadge = atmosphere.canPlayFireworks || atmosphere.isBirthdayEvent;

  const handleBadgeClick = () => {
    const origin = readBadgeCenter();
    if (atmosphere.canPlayFireworks) {
      onTriggerFireworks(origin);
    } else if (atmosphere.isBirthdayEvent) {
      onTriggerConfetti(origin);
    }
  };

  return (
    <section aria-label="Profile">
      <SurfaceCard level="default" radius="xl-inc" className="overflow-hidden">
        {/* Banner with configurable blur + dim */}
        <div className="relative h-40 w-full overflow-hidden sm:h-48">
          <img
            src={SITE_CONFIG.banner.url}
            alt=""
            aria-hidden="true"
            style={{
              filter: `blur(${SITE_CONFIG.banner.blurPx}px)`,
            }}
            className="h-full w-full scale-110 object-cover select-none"
          />

          <div
            aria-hidden="true"
            style={{
              backgroundColor: `rgba(0, 0, 0, ${SITE_CONFIG.banner.dimOpacity})`,
            }}
            className="absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-surface-container to-transparent"
          />

          {/* Top-right compact HUD badges */}
          <div className="absolute top-3.5 right-3.5 left-3.5 flex flex-wrap items-center justify-end gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high/85 px-3 py-1 font-mono text-xs text-on-surface backdrop-blur-md tnum">
              <md-icon
                className="text-primary"
                style={{ '--md-icon-size': '15px' } as CSSProperties}
              >
                schedule
              </md-icon>
              <strong>{formatMog30Time(now)}</strong>
              <span className="text-on-surface-variant">{SITE_CONFIG.timezoneLabel}</span>
            </span>

            {isInteractiveBadge ? (
              <button
                ref={(el) => {
                  badgeRef.current = el;
                }}
                type="button"
                onClick={handleBadgeClick}
                data-cursor="interactive"
                title={atmosphere.canPlayFireworks ? 'Play fireworks' : 'Pop confetti'}
                style={{
                  '--md-focus-ring-shape': '9999px',
                  ...highlightStyle,
                } as CSSProperties}
                className="relative inline-flex items-center gap-1.5 rounded-full bg-primary-container/95 px-3 py-1 text-xs font-medium text-on-primary-container backdrop-blur-md outline-none"
              >
                <md-ripple />
                <md-focus-ring />
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {renderEventIcon()}
                  <span>{badgeLabel}</span>
                </span>
              </button>
            ) : (
              <span
                ref={(el) => {
                  badgeRef.current = el;
                }}
                style={highlightStyle}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md ${
                  atmosphere.isHighlightedEvent
                    ? 'bg-primary-container/92 text-on-primary-container'
                    : 'bg-secondary-container/90 text-on-secondary-container'
                }`}
              >
                {renderEventIcon()}
                <span>{badgeLabel}</span>
              </span>
            )}

            {countdown && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high/90 px-3 py-1 font-mono text-xs text-on-surface backdrop-blur-md tnum">
                <span className="text-on-surface-variant">New Year in</span>
                <strong className="text-primary">{countdown.formatted}</strong>
              </span>
            )}
          </div>
        </div>

        {/* Profile body */}
        <div className="relative px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="-mt-14 mb-4 flex items-end justify-between gap-4">
            <button
              type="button"
              onClick={cycleShape}
              data-cursor="interactive"
              aria-label="Morph avatar shape"
              className="relative rounded-full border-0 bg-surface-container p-1.5 outline-none"
              style={{ '--md-focus-ring-shape': '9999px' } as CSSProperties}
            >
              <md-focus-ring />
              <ShapeMorph
                shape={shape}
                size={96}
                imageSrc={!avatarFailed && SITE_CONFIG.avatarUrl ? SITE_CONFIG.avatarUrl : undefined}
                imageAlt={SITE_CONFIG.handle}
                fillClassName="fill-primary-container"
                strokeClassName="stroke-primary/50"
                strokeWidth={1.5}
              >
                {(avatarFailed || !SITE_CONFIG.avatarUrl) && (
                  <span className="md-typescale-headline-emphasized text-on-primary-container">
                    m30
                  </span>
                )}
              </ShapeMorph>
              {!avatarFailed && SITE_CONFIG.avatarUrl && (
                <img
                  src={SITE_CONFIG.avatarUrl}
                  alt=""
                  className="hidden"
                  onError={() => setAvatarFailed(true)}
                />
              )}
            </button>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h1 className="md-typescale-display-emphasized m-0 text-on-surface">
                {SITE_CONFIG.handle}
              </h1>
              <span className="font-mono text-sm text-on-surface-variant">
                {SITE_CONFIG.pronouns}
              </span>
              <span className="md-typescale-label-large-emphasized text-primary">
                · {SITE_CONFIG.role}
              </span>
            </div>

            <p className="md-typescale-body-large m-0 max-w-xl text-on-surface-variant">
              {SITE_CONFIG.bio}
            </p>
          </div>

          {/* Hobby chips moved to main profile card */}
          <div className="mt-5 flex flex-wrap gap-2">
            {INTEREST_TAGS.map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1.5 text-xs font-medium text-on-surface-variant"
              >
                <md-icon
                  className="text-primary"
                  data-filled="true"
                  style={{ '--md-icon-size': '15px' } as CSSProperties}
                >
                  {tag.icon}
                </md-icon>
                <span>{tag.label}</span>
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <md-filled-button
              href="https://github.com/mog30"
              target="_blank"
              has-icon
            >
              <md-icon slot="icon">code</md-icon>
              GitHub
            </md-filled-button>

            <md-filled-tonal-button
              href="https://t.me/devlogs30mP"
              target="_blank"
              has-icon
            >
              <md-icon slot="icon">campaign</md-icon>
              Telegram
            </md-filled-tonal-button>

            {atmosphere.canPlayFireworks && (
              <md-outlined-button
                has-icon
                onClick={() => onTriggerFireworks(readBadgeCenter())}
              >
                <md-icon slot="icon">celebration</md-icon>
                Fireworks
              </md-outlined-button>
            )}
          </div>
        </div>
      </SurfaceCard>
    </section>
  );
}

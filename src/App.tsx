import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { CustomCursor, FloatingToolbar, IconButton } from './components/m3';
import { AtmosphereCanvas } from './components/atmosphere/AtmosphereCanvas';
import { ConfettiPopper } from './components/atmosphere/ConfettiPopper';
import { NewYearFireworks } from './components/atmosphere/NewYearFireworks';
import { AudioPlayerSheet } from './components/player/AudioPlayerSheet';
import { ThemeSheet } from './components/theme/ThemeSheet';
import { HeroSection } from './components/sections/HeroSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { SetupSection } from './components/sections/SetupSection';
import { ContactsSection } from './components/sections/ContactsSection';
import {
  ACCENT_PRESETS,
  applyMaterialTheme,
  type AccentId,
  type SurfaceMode,
} from './design/theme';
import { MotionScheme, reducedMotionTransition } from './design/motionScheme';
import {
  buildFallbackGithubStats,
  loadGithubStats,
  type GithubStatsData,
} from './data/githubStats';
import { SECTION_ORDER, type SectionId } from './data/site';
import { resolveAtmosphere } from './lib/atmosphere';

function readInitialAccent(): AccentId {
  if (typeof window === 'undefined') return 'amber';
  const saved = window.localStorage.getItem('mog30_accent') as AccentId | null;
  return saved && saved in ACCENT_PRESETS ? saved : 'amber';
}

function readInitialSurfaceMode(): SurfaceMode {
  if (typeof window === 'undefined') return 'dark';
  const saved = window.localStorage.getItem('mog30_surface_mode') as SurfaceMode | null;
  return saved === 'dark' || saved === 'amoled' || saved === 'light' ? saved : 'dark';
}

function detectDesktopDock(): boolean {
  if (typeof window === 'undefined') return true;
  const wideEnough = window.matchMedia('(min-width: 820px)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  return wideEnough && finePointer;
}

const TOOLBAR_ITEMS = [
  { id: 'home' as const, label: 'Profile', icon: 'person' },
  { id: 'projects' as const, label: 'Projects', icon: 'code' },
  { id: 'setup' as const, label: 'Setup', icon: 'memory' },
  { id: 'contact' as const, label: 'Links', icon: 'alternate_email' },
];

export function App() {
  const prefersReducedMotion = useReducedMotion();

  const [isDesktop, setIsDesktop] = useState<boolean>(detectDesktopDock);
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [direction, setDirection] = useState<1 | -1>(1);
  const [accent, setAccent] = useState<AccentId>(readInitialAccent);
  const [surfaceMode, setSurfaceMode] = useState<SurfaceMode>(readInitialSurfaceMode);
  const [activeSheet, setActiveSheet] = useState<'none' | 'player' | 'theme'>('none');
  const [playerPlaying, setPlayerPlaying] = useState(false);
  const [githubStats, setGithubStats] = useState<GithubStatsData>(() =>
    buildFallbackGithubStats(),
  );

  // Live 1-second clock + midnight fireworks detector
  const [now, setNow] = useState(() => new Date());
  const prevLocalDateRef = useRef<string>(
    `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`,
  );

  const search = typeof window !== 'undefined' ? window.location.search : '';
  const atmosphere = useMemo(() => resolveAtmosphere(now, search), [now, search]);

  const [fireworksActive, setFireworksActive] = useState(false);

  const badgeOriginRef = useRef<{ x: number; y: number } | null>(null);
  const [fireworksOrigin, setFireworksOrigin] = useState<{ x: number; y: number } | null>(null);
  const [confettiOrigin, setConfettiOrigin] = useState<{ x: number; y: number } | null>(null);
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);

  // Auto-launch New Year fireworks shortly after mount so badge coordinates are measured accurately
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isTestMidnight = params.get('event')?.toLowerCase() === 'midnight';
    const current = new Date();
    const isJanFirst = current.getMonth() === 0 && current.getDate() === 1;

    let shouldLaunch = isTestMidnight;
    if (!shouldLaunch && isJanFirst) {
      const key = `mog30_ny_shown_${current.getFullYear()}`;
      if (!window.sessionStorage.getItem(key)) {
        window.sessionStorage.setItem(key, '1');
        shouldLaunch = true;
      }
    }

    if (!shouldLaunch) return;
    const timer = window.setTimeout(() => {
      setFireworksOrigin(badgeOriginRef.current);
      setFireworksActive(true);
    }, 340);
    return () => window.clearTimeout(timer);
  }, []);

  const handleRegisterBadgeOrigin = useCallback((origin: { x: number; y: number } | null) => {
    badgeOriginRef.current = origin;
    setFireworksOrigin((curr) => curr ?? origin);
  }, []);

  const handleTriggerFireworks = useCallback((origin: { x: number; y: number } | null) => {
    setFireworksOrigin(origin ?? badgeOriginRef.current);
    setFireworksActive(true);
  }, []);

  const handleTriggerConfetti = useCallback((origin: { x: number; y: number } | null) => {
    setConfettiOrigin(origin ?? badgeOriginRef.current);
    setConfettiBurstKey((k) => k + 1);
  }, []);

  // Track desktop vs mobile dock mode (vertical desktop monitors stay desktop)
  useEffect(() => {
    const mqWide = window.matchMedia('(min-width: 820px)');
    const mqFine = window.matchMedia('(pointer: fine)');
    const sync = () => setIsDesktop(detectDesktopDock());
    sync();
    mqWide.addEventListener('change', sync);
    mqFine.addEventListener('change', sync);
    return () => {
      mqWide.removeEventListener('change', sync);
      mqFine.removeEventListener('change', sync);
    };
  }, []);

  // Load GitHub stats snapshot
  useEffect(() => {
    let mounted = true;
    void loadGithubStats().then((data) => {
      if (mounted) setGithubStats(data);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // 1-second clock + exact 00:00 January 1st visitor-local fireworks trigger
  useEffect(() => {
    const id = window.setInterval(() => {
      const next = new Date();
      setNow(next);

      const dateKey = `${next.getFullYear()}-${next.getMonth()}-${next.getDate()}`;
      if (dateKey !== prevLocalDateRef.current) {
        prevLocalDateRef.current = dateKey;
        if (next.getMonth() === 0 && next.getDate() === 1) {
          const key = `mog30_ny_shown_${next.getFullYear()}`;
          window.sessionStorage.setItem(key, '1');
          setFireworksOrigin(badgeOriginRef.current);
          setFireworksActive(true);
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const selectSection = useCallback(
    (nextId: SectionId) => {
      setActiveSection((curr) => {
        if (curr === nextId) return curr;
        const currIdx = SECTION_ORDER.indexOf(curr);
        const nextIdx = SECTION_ORDER.indexOf(nextId);
        setDirection(nextIdx >= currIdx ? 1 : -1);
        return nextId;
      });
    },
    [],
  );

  // Desktop scroll-wheel & keyboard tab switching (mobile uses tap-only tabs)
  const wheelLockRef = useRef<number>(0);
  const wheelAccumRef = useRef<number>(0);

  useEffect(() => {
    if (!isDesktop) return;

    const stepSection = (delta: 1 | -1) => {
      setActiveSection((curr) => {
        const idx = SECTION_ORDER.indexOf(curr);
        const nextIdx = Math.max(0, Math.min(SECTION_ORDER.length - 1, idx + delta));
        if (nextIdx === idx) return curr;
        setDirection(delta);
        return SECTION_ORDER[nextIdx];
      });
    };

    const handleWheel = (e: WheelEvent) => {
      if (activeSheet !== 'none') return;
      // Don't hijack horizontal scrolling (e.g. GitHub activity grid)
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const target = e.target as HTMLElement | null;
      const scrollableX = target?.closest<HTMLElement>('[data-scroll-x="true"]');
      if (scrollableX && Math.abs(e.deltaX) > 4) return;

      // Respect native vertical scroll if the viewport itself overflows vertically
      const doc = document.documentElement;
      const canScrollDown = doc.scrollHeight - (window.scrollY + window.innerHeight) > 8;
      const canScrollUp = window.scrollY > 8;
      if ((e.deltaY > 0 && canScrollDown) || (e.deltaY < 0 && canScrollUp)) {
        return;
      }

      const nowMs = performance.now();
      if (nowMs < wheelLockRef.current) return;

      wheelAccumRef.current += e.deltaY;
      if (Math.abs(wheelAccumRef.current) >= 55) {
        const dir: 1 | -1 = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        wheelLockRef.current = nowMs + 520;
        stepSection(dir);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (activeSheet !== 'none') return;
      const tag = (e.target as HTMLElement | null)?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'md-slider') return;

      if (e.key === 'PageDown' || (e.key === 'ArrowDown' && e.altKey)) {
        e.preventDefault();
        stepSection(1);
      } else if (e.key === 'PageUp' || (e.key === 'ArrowUp' && e.altKey)) {
        e.preventDefault();
        stepSection(-1);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isDesktop, activeSheet]);

  const handleAccentChange = useCallback(
    (nextAccent: AccentId) => {
      setAccent(nextAccent);
      applyMaterialTheme(nextAccent, surfaceMode);
      try {
        window.localStorage.setItem('mog30_accent', nextAccent);
      } catch {
        // Ignore storage restrictions
      }
    },
    [surfaceMode],
  );

  const handleSurfaceModeChange = useCallback(
    (nextMode: SurfaceMode) => {
      setSurfaceMode(nextMode);
      applyMaterialTheme(accent, nextMode);
      try {
        window.localStorage.setItem('mog30_surface_mode', nextMode);
      } catch {
        // Ignore storage restrictions
      }
    },
    [accent],
  );

  const toggleSheet = useCallback((sheet: 'player' | 'theme') => {
    setActiveSheet((curr) => (curr === sheet ? 'none' : sheet));
  }, []);

  const spatial = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.defaultSpatial;
  const effects = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.fastEffects;

  const activeIndex = SECTION_ORDER.indexOf(activeSection);

  const renderSection = (id: SectionId) => {
    switch (id) {
      case 'home':
        return (
          <HeroSection
            now={now}
            atmosphere={atmosphere}
            onTriggerFireworks={handleTriggerFireworks}
            onTriggerConfetti={handleTriggerConfetti}
            onRegisterBadgeOrigin={handleRegisterBadgeOrigin}
          />
        );
      case 'projects':
        return <ProjectsSection githubStats={githubStats} />;
      case 'setup':
        return <SetupSection />;
      case 'contact':
        return <ContactsSection />;
    }
  };

  const trailingButtons = (
    <>
      <IconButton
        icon="palette"
        selectedIcon="palette"
        ariaLabel="Appearance"
        title="Appearance"
        toggleable
        checked={activeSheet === 'theme'}
        onClick={() => toggleSheet('theme')}
        variant="standard"
        widthOption="uniform"
      />
      <IconButton
        icon={playerPlaying ? 'graphic_eq' : 'music_note'}
        selectedIcon={playerPlaying ? 'graphic_eq' : 'music_note'}
        ariaLabel="Audio player"
        title="Audio player"
        toggleable
        checked={activeSheet === 'player' || playerPlaying}
        onClick={() => toggleSheet('player')}
        variant="standard"
        widthOption="uniform"
      />
    </>
  );

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-primary"
      >
        Skip to content
      </a>

      {/* Ambient seasonal & event Canvas */}
      <AtmosphereCanvas
        season={atmosphere.season}
        event={atmosphere.event}
        surfaceMode={surfaceMode}
      />

      {/* Viscous dot cursor (fine pointer, Shadow DOM cursor-safe) */}
      <CustomCursor />

      {/* Party-popper confetti burst originating from birthday badge */}
      <ConfettiPopper burstKey={confettiBurstKey} origin={confettiOrigin} />

      {/* Non-blocking 00:00 Jan 1 fireworks launching from Happy New Year badge */}
      <NewYearFireworks
        active={fireworksActive}
        origin={fireworksOrigin}
        onComplete={() => setFireworksActive(false)}
      />

      {/* Mobile bottom toolbar sits BEFORE content in DOM for a11y */}
      {!isDesktop && (
        <FloatingToolbar
          items={TOOLBAR_ITEMS}
          activeId={activeSection}
          onSelect={selectSection}
          ariaLabel="Navigation"
          orientation="horizontal"
          trailingSlot={trailingButtons}
        />
      )}

      {/* Submenu sheets (Appearance + Audio Player) */}
      <ThemeSheet
        open={activeSheet === 'theme'}
        accent={accent}
        surfaceMode={surfaceMode}
        onAccentChange={handleAccentChange}
        onSurfaceModeChange={handleSurfaceModeChange}
        onClose={() => setActiveSheet('none')}
      />

      <AudioPlayerSheet
        open={activeSheet === 'player'}
        onClose={() => setActiveSheet('none')}
        onPlayingChange={setPlayerPlaying}
      />

      {/* Centered Card Deck Stage */}
      <div className="relative z-10 flex min-h-dvh w-full items-center justify-center px-4 py-6 pb-[calc(104px+env(safe-area-inset-bottom))] sm:px-6 lg:py-8">
        <div className="flex w-full max-w-[820px] items-center justify-center gap-4">
          {/* Desktop VerticalFloatingToolbar docked directly beside the centered card */}
          {isDesktop && (
            <div className="flex flex-col items-center gap-3">
              <FloatingToolbar
                items={TOOLBAR_ITEMS}
                activeId={activeSection}
                onSelect={selectSection}
                ariaLabel="Navigation"
                orientation="vertical"
                trailingSlot={trailingButtons}
              />
              <span className="font-mono text-[11px] text-on-surface-variant/75 tnum select-none">
                0{activeIndex + 1} / 0{SECTION_ORDER.length}
              </span>
            </div>
          )}

          <main id="main-content" className="min-w-0 flex-1 max-w-[730px]">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activeSection}
                custom={direction}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: direction * 22, scale: 0.985 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: direction * -18, scale: 0.985 }
                }
                transition={{
                  y: spatial,
                  scale: spatial,
                  opacity: effects,
                }}
              >
                {renderSection(activeSection)}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}

export default App;

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ShapeMorph } from '../m3/ShapeMorph';
import { WavyAudioSlider } from './WavyAudioSlider';
import { MotionScheme, reducedMotionTransition } from '../../design/motionScheme';
import { AUDIO_TRACKS } from '../../data/tracks';

interface AudioPlayerSheetProps {
  open: boolean;
  onClose: () => void;
  onPlayingChange?: (playing: boolean) => void;
}

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Material 3 Expressive audio player submenu (no autoplay).
 */
export function AudioPlayerSheet({
  open,
  onClose,
  onPlayingChange,
}: AudioPlayerSheetProps) {
  const prefersReducedMotion = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(AUDIO_TRACKS[0]?.durationSec ?? 0);
  const [volume, setVolume] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  const track = AUDIO_TRACKS[trackIndex] ?? AUDIO_TRACKS[0];

  useEffect(() => {
    onPlayingChange?.(playing);
  }, [playing, onPlayingChange]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError(false);
    setCurrentTime(0);
    setDuration(track.durationSec);
    audio.src = track.src;
    if (playing) {
      void audio.play().catch(() => {
        setPlaying(false);
        setAudioError(true);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackIndex]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError(false);

    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }

    if (!audio.src) {
      audio.src = track.src;
    }

    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
      setAudioError(true);
    }
  };

  const selectTrack = (idx: number) => {
    setTrackIndex(idx);
    setPlaying(true);
  };

  const handlePrev = () => {
    setTrackIndex((i) => (i - 1 + AUDIO_TRACKS.length) % AUDIO_TRACKS.length);
  };

  const handleNext = () => {
    setTrackIndex((i) => (i + 1) % AUDIO_TRACKS.length);
  };

  const spatial = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.defaultSpatial;
  const effects = prefersReducedMotion
    ? reducedMotionTransition
    : MotionScheme.expressive.fastEffects;

  return (
    <>
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onEnded={handleNext}
        onError={() => {
          setPlaying(false);
          setAudioError(true);
        }}
      />

      <AnimatePresence>
        {open && (
          <motion.aside
            aria-label="Audio player"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ y: spatial, scale: spatial, opacity: effects }}
            style={{ '--md-elevation-level': 3 } as CSSProperties}
            className="fixed right-4 bottom-[calc(88px+env(safe-area-inset-bottom))] left-4 z-40 mx-auto max-w-sm rounded-xl-inc border border-outline-variant/45 bg-surface-container-high/95 p-4 backdrop-blur-md lg:right-6 lg:bottom-6 lg:left-auto lg:mx-0 lg:w-[340px]"
          >
            <md-elevation />

            <div className="mb-3 flex items-center justify-between">
              <span className="md-typescale-label-medium-emphasized uppercase tracking-wider text-primary">
                Player
              </span>
              <md-icon-button aria-label="Close player" onClick={onClose}>
                <md-icon>close</md-icon>
              </md-icon-button>
            </div>

            <div className="flex items-center gap-3.5">
              <ShapeMorph
                shape={playing ? 'cookie9Sided' : 'square'}
                size={68}
                imageSrc={!coverFailed ? track.cover : undefined}
                imageAlt={track.album}
                fillClassName="fill-primary-container"
                strokeClassName="stroke-primary/40"
                strokeWidth={1.25}
              >
                {coverFailed && (
                  <md-icon className="text-on-primary-container" data-filled="true">
                    album
                  </md-icon>
                )}
              </ShapeMorph>

              {!coverFailed && (
                <img
                  src={track.cover}
                  alt=""
                  className="hidden"
                  onError={() => setCoverFailed(true)}
                />
              )}

              <div className="min-w-0 flex-1">
                <p className="md-typescale-title-medium-emphasized m-0 truncate text-on-surface">
                  {track.title}
                </p>
                <p className="md-typescale-body-small m-0 truncate text-on-surface-variant">
                  {track.artist} · {track.album}
                </p>
                <p className="m-0 mt-1 font-mono text-[11px] text-on-surface-variant tnum">
                  {formatSec(currentTime)} / {formatSec(duration)}
                </p>
              </div>
            </div>

            <div className="mt-3">
              <WavyAudioSlider
                value={currentTime}
                max={Math.max(1, duration)}
                playing={playing}
                ariaLabel="Seek track"
                onChange={(nextSec) => {
                  if (audioRef.current) {
                    audioRef.current.currentTime = nextSec;
                  }
                  setCurrentTime(nextSec);
                }}
              />
            </div>

            <div className="mt-1 flex items-center justify-between gap-2">
              <div className="flex items-center gap-0.5">
                <md-icon-button aria-label="Previous track" onClick={handlePrev}>
                  <md-icon>skip_previous</md-icon>
                </md-icon-button>

                <md-filled-icon-button
                  aria-label={playing ? 'Pause' : 'Play'}
                  onClick={() => void togglePlay()}
                >
                  <md-icon data-filled="true">{playing ? 'pause' : 'play_arrow'}</md-icon>
                </md-filled-icon-button>

                <md-icon-button aria-label="Next track" onClick={handleNext}>
                  <md-icon>skip_next</md-icon>
                </md-icon-button>
              </div>

              <div className="flex w-32 items-center gap-1">
                <md-icon-button
                  aria-label={muted ? 'Unmute' : 'Mute'}
                  onClick={() => setMuted((m) => !m)}
                >
                  <md-icon>{muted || volume === 0 ? 'volume_off' : 'volume_up'}</md-icon>
                </md-icon-button>
                <div className="min-w-0 flex-1">
                  <md-slider
                    min={0}
                    max={100}
                    value={muted ? 0 : Math.round(volume * 100)}
                    aria-label="Volume"
                    onInput={(e) => {
                      const target = e.currentTarget as HTMLElement & { value?: number };
                      if (typeof target.value === 'number') {
                        setMuted(false);
                        setVolume(target.value / 100);
                      }
                    }}
                  />
                </div>
              </div>
            </div>

            {audioError && (
              <p className="mt-2 rounded-md bg-error-container px-3 py-2 text-xs text-on-error-container">
                Audio track unavailable in this build.
              </p>
            )}

            <md-divider className="my-3" />

            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {AUDIO_TRACKS.map((item, idx) => {
                const active = idx === trackIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      data-cursor="interactive"
                      onClick={() => selectTrack(idx)}
                      className={`relative flex min-h-11 w-full items-center justify-between gap-2 rounded-md border-0 px-3 py-2 text-left outline-none transition-colors ${
                        active
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-transparent text-on-surface hover:bg-surface-container-highest/60'
                      }`}
                    >
                      <md-ripple />
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="w-5 shrink-0 font-mono text-[11px] opacity-65 tnum">
                          {item.number}
                        </span>
                        <md-icon
                          data-filled={active ? 'true' : 'false'}
                          style={{ '--md-icon-size': '18px' } as CSSProperties}
                        >
                          {active && playing ? 'graphic_eq' : 'music_note'}
                        </md-icon>
                        <span className="truncate text-sm font-medium">{item.title}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] opacity-80 tnum">
                        {formatSec(item.durationSec)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

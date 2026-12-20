import { SITE_CONFIG } from '../data/site';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';
export type SpecialEvent =
  | 'none'
  | 'yui'
  | 'birthday'
  | 'halloween'
  | 'christmas'
  | 'newyear'
  | 'midnight';

export interface AtmosphereState {
  season: Season;
  event: SpecialEvent;
  /** True during Jan 1 – Jan 7 (or ?event=midnight), when "Happy New Year" & fireworks replay are active. */
  canPlayFireworks: boolean;
  /** True on mog30's birthday or Yui's birthday (triggers party-popper confetti from the badge). */
  isBirthdayEvent: boolean;
  /** True on major celebratory events that receive subtle badge border glow. */
  isHighlightedEvent: boolean;
  /** True when <= 14 days remain until Jan 1 (Dec 18 – Dec 31, or ?event=newyear). */
  showCountdown: boolean;
  celebrationYear: number;
  overridden: boolean;
}

const VALID_SEASONS = new Set<Season>(['winter', 'spring', 'summer', 'autumn']);
const VALID_EVENTS = new Set<SpecialEvent>([
  'none',
  'yui',
  'birthday',
  'halloween',
  'christmas',
  'newyear',
  'midnight',
]);

export function detectSeason(date: Date): Season {
  const m = date.getMonth() + 1;
  if (m === 12 || m <= 2) return 'winter';
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  return 'autumn';
}

function getDaysUntilNewYear(date: Date): number {
  if (date.getMonth() !== 11) return Infinity;
  const nextJan1 = new Date(date.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
  const diffMs = nextJan1.getTime() - date.getTime();
  return diffMs / 86_400_000;
}

/**
 * Priority order:
 * 1. Jan 1 – Jan 7: New Year week (`midnight` -> "Happy New Year", overrides Christmas)
 * 2. Dec 24 – Dec 26: Christmas (`christmas` -> "Merry Christmas!", lower priority than New Year)
 * 3. Dec 18 – Dec 31 (<= 14 days to NY): `newyear` -> "New Year soon" + countdown
 * 4. Nov 27: Yui's birthday (`yui`)
 * 5. May 6: mog30's birthday (`birthday`)
 * 6. Oct 25 – Nov 1: Halloween (`halloween`)
 */
export function detectEvent(date: Date): SpecialEvent {
  const m = date.getMonth() + 1;
  const d = date.getDate();

  if (m === 1 && d >= 1 && d <= 7) return 'midnight';
  if (m === 12 && d >= 24 && d <= 26) return 'christmas';
  if (m === 12 && getDaysUntilNewYear(date) <= 14) return 'newyear';

  if (m === SITE_CONFIG.yuiBirthday.month && d === SITE_CONFIG.yuiBirthday.day) {
    return 'yui';
  }
  if (m === SITE_CONFIG.birthday.month && d === SITE_CONFIG.birthday.day) {
    return 'birthday';
  }
  if ((m === 10 && d >= 25) || (m === 11 && d === 1)) {
    return 'halloween';
  }

  return 'none';
}

/**
 * Resolves active season & holiday event with optional URL query overrides:
 *   ?season=winter|spring|summer|autumn
 *   ?event=yui|birthday|halloween|christmas|newyear|midnight|none
 */
export function resolveAtmosphere(now: Date, search = ''): AtmosphereState {
  const params = new URLSearchParams(search);
  const seasonParam = params.get('season')?.toLowerCase() as Season | undefined;
  const eventParam = params.get('event')?.toLowerCase() as SpecialEvent | undefined;

  const seasonOverride = seasonParam && VALID_SEASONS.has(seasonParam) ? seasonParam : null;
  const eventOverride = eventParam && VALID_EVENTS.has(eventParam) ? eventParam : null;

  const season = seasonOverride ?? detectSeason(now);
  const event = eventOverride ?? detectEvent(now);

  const m = now.getMonth() + 1;
  const d = now.getDate();

  const canPlayFireworks = (m === 1 && d >= 1 && d <= 7) || event === 'midnight';
  const isBirthdayEvent = event === 'birthday' || event === 'yui';
  const isHighlightedEvent =
    event === 'midnight' ||
    event === 'newyear' ||
    event === 'christmas' ||
    event === 'birthday' ||
    event === 'yui';

  const showCountdown =
    event !== 'midnight' &&
    ((m === 12 && getDaysUntilNewYear(now) <= 14) ||
      event === 'newyear' ||
      event === 'christmas');

  const celebrationYear = m === 12 ? now.getFullYear() + 1 : now.getFullYear();

  return {
    season,
    event,
    canPlayFireworks,
    isBirthdayEvent,
    isHighlightedEvent,
    showCountdown,
    celebrationYear,
    overridden: Boolean(seasonOverride || eventOverride),
  };
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
}

export function getNewYearCountdown(now: Date): CountdownParts {
  const targetYear = now.getFullYear() + 1;
  const target = new Date(targetYear, 0, 1, 0, 0, 0, 0);
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);

  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  const formatted = days > 0 ? `${days}d ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`;

  return { days, hours, minutes, seconds, formatted };
}

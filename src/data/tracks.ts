export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  src: string;
  cover: string;
  durationSec: number;
}

const AUDIO_BASE = (import.meta.env.VITE_AUDIO_BASE_URL as string | undefined)?.replace(/\/$/, '') || '/audio';

export const AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'watashi-no-koi-ha-hotchkiss',
    title: 'Watashi no Koi ha Hotchkiss',
    artist: 'Ho-Kago Tea Time',
    album: 'Ho-kago Tea Time · Studio Mix (2009)',
    src: `${AUDIO_BASE}/watashi-no-koi-ha-hotchkiss.m4a`,
    cover: `${AUDIO_BASE}/htt-cover.webp`,
    durationSec: 264,
  },
  {
    id: 'fuwa-fuwa-time',
    title: 'Fuwa Fuwa Time',
    artist: 'Ho-Kago Tea Time',
    album: 'Ho-kago Tea Time · Studio Mix (2009)',
    src: `${AUDIO_BASE}/fuwa-fuwa-time.m4a`,
    cover: `${AUDIO_BASE}/htt-cover.webp`,
    durationSec: 239,
  },
  {
    id: 'fude-pen-borupen',
    title: 'Fude Pen ~Borupen~',
    artist: 'Ho-Kago Tea Time',
    album: 'Ho-kago Tea Time · Studio Mix (2009)',
    src: `${AUDIO_BASE}/fude-pen-borupen.m4a`,
    cover: `${AUDIO_BASE}/htt-cover.webp`,
    durationSec: 239,
  },
];

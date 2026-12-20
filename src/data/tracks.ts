export interface AudioTrack {
  id: string;
  number: string;
  title: string;
  artist: string;
  album: string;
  src: string;
  cover: string;
  durationSec: number;
}

const AUDIO_BASE =
  (import.meta.env.VITE_AUDIO_BASE_URL as string | undefined)?.replace(/\/$/, '') || '/audio';

const ALBUM = 'Disc 1 · Studio Mix';

export const AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'curry-then-rice',
    number: '01',
    title: 'Curry then Rice',
    artist: 'Ho-Kago Tea Time',
    album: ALBUM,
    src: `${AUDIO_BASE}/curry-then-rice.m4a`,
    cover: `${AUDIO_BASE}/htt-cover.webp`,
    durationSec: 196,
  },
  {
    id: 'watashi-no-koi-ha-hotchkiss',
    number: '02',
    title: 'Watashi no Koi ha Hotchkiss',
    artist: 'Ho-Kago Tea Time',
    album: ALBUM,
    src: `${AUDIO_BASE}/watashi-no-koi-ha-hotchkiss.m4a`,
    cover: `${AUDIO_BASE}/htt-cover.webp`,
    durationSec: 264,
  },
  {
    id: 'fude-pen-borupen',
    number: '03',
    title: 'Fude Pen ~Borupen~',
    artist: 'Ho-Kago Tea Time',
    album: ALBUM,
    src: `${AUDIO_BASE}/fude-pen-borupen.m4a`,
    cover: `${AUDIO_BASE}/htt-cover.webp`,
    durationSec: 237,
  },
  {
    id: 'fuwa-fuwa-time',
    number: '04',
    title: 'Fuwa Fuwa Time',
    artist: 'Ho-Kago Tea Time',
    album: ALBUM,
    src: `${AUDIO_BASE}/fuwa-fuwa-time.m4a`,
    cover: `${AUDIO_BASE}/htt-cover.webp`,
    durationSec: 236,
  },
];

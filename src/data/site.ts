export type SectionId = 'home' | 'projects' | 'setup' | 'contact';

export const SECTION_ORDER: SectionId[] = ['home', 'projects', 'setup', 'contact'];

export interface ProjectItem {
  id: string;
  name: string;
  repoUrl: string;
  releaseTag?: string;
  license: string;
  language: string;
  stack: string[];
  summary: string;
  icon: string;
}

export interface SetupSpec {
  key: string;
  value: string;
  icon: string;
  highlight?: boolean;
}

export interface PhoneDevice {
  id: string;
  name: string;
  rom: string;
  rootAndKernel: string;
}

export interface ContactLink {
  id: string;
  label: string;
  handle: string;
  href?: string;
  copyValue?: string;
  icon: string;
}

export const SITE_CONFIG = {
  handle: 'mog30',
  pronouns: 'he/him',
  domain: 'bio.mog30.tech',
  role: 'Android & Linux',
  bio: 'Student building native Android apps & experiments, flashing custom ROMs, and daily-driving CachyOS (Arch Linux btw).',
  sourceRepoUrl: 'https://github.com/mog30',
  timezoneIana: 'Etc/GMT-3',
  timezoneLabel: 'UTC+03:00',
  /** Live GitHub avatar (falls back cleanly to `m30` monogram if offline) */
  avatarUrl: 'https://github.com/mog30.png?size=256',
  /** Profile card banner with configurable blur (px) and dim opacity (0..1) */
  banner: {
    url: '/banner.webp',
    blurPx: 4,
    dimOpacity: 0.42,
  },
  birthday: { month: 5, day: 6 },
  yuiBirthday: { month: 11, day: 27 },
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'origin-wallpaper',
    name: 'OriginWallpaper',
    repoUrl: 'https://github.com/mog30/OriginWallpaper',
    releaseTag: 'v0.6.0',
    license: 'GPL-3.0',
    language: 'Kotlin',
    stack: ['Kotlin', 'Compose', 'M3 Expressive', 'OpenGL ES 3.0'],
    icon: 'wallpaper',
    summary: 'Interactive live wallpaper engine and zone-based physics editor for Android.',
  },
  {
    id: 'pulse-lane',
    name: 'PulseLane',
    repoUrl: 'https://github.com/mog30/PulseLane',
    license: 'GPL-3.0',
    language: 'Kotlin',
    stack: ['Kotlin', 'OpenGL ES 3.0', 'Compose', 'M3 Expressive+'],
    icon: 'music_note',
    summary: 'Open-source native Android rhythm game inspired by Project SEKAI with an in-game level editor.',
  },
];

export const PC_SPECS: SetupSpec[] = [
  { key: 'OS', value: 'CachyOS x86_64', icon: 'terminal', highlight: true },
  { key: 'WM', value: 'KWin (Wayland)', icon: 'desktop_windows' },
  { key: 'Shell', value: 'fish 4.9.3', icon: 'code' },
  { key: 'CPU', value: 'Ryzen 5 5600 (12)', icon: 'developer_board' },
  { key: 'GPU', value: 'RTX 3070 Mobile', icon: 'videogame_asset' },
  { key: 'RAM', value: '16 GiB', icon: 'sd_card' },
  { key: 'Storage', value: '2.4 TB', icon: 'hard_drive' },
];

export const PHONES: PhoneDevice[] = [
  {
    id: 'galaxy-s23',
    name: 'Samsung Galaxy S23',
    rom: 'Evolution X 12.4 + OrangeFox',
    rootAndKernel: 'SukiSU-Nova + Custom Kernel',
  },
  {
    id: 'galaxy-note-20-ultra',
    name: 'Samsung Galaxy Note 20 Ultra',
    rom: 'ArtisanROM OneUI 8.5 + PBRP',
    rootAndKernel: 'KernelSU-Next + ArtisanKRNL',
  },
];

export const INTEREST_TAGS = [
  { id: 'android', icon: 'smartphone', label: 'Android & Custom ROMs' },
  { id: 'gamedev', icon: 'sports_esports', label: 'Game Development' },
  { id: 'hardware', icon: 'memory', label: 'Hardware & Tinkering' },
  { id: 'anime', icon: 'music_note', label: 'K-ON!' },
] as const;

export const CONTACTS: ContactLink[] = [
  {
    id: 'telegram-channel',
    label: 'Telegram',
    handle: '@devlogs30mP',
    href: 'https://t.me/devlogs30mP',
    icon: 'campaign',
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: 'github.com/mog30',
    href: 'https://github.com/mog30',
    icon: 'code',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@mog-30',
    href: 'https://www.youtube.com/@mog-30',
    icon: 'smart_display',
  },
  {
    id: 'discord',
    label: 'Discord',
    handle: 'mog30_discord',
    copyValue: 'mog30_discord',
    icon: 'forum',
  },
];

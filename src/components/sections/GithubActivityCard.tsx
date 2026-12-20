import { memo, useEffect, useMemo, useRef, type CSSProperties, type MouseEvent } from 'react';
import { SurfaceCard } from '../m3';
import type {
  ContributionDay,
  ContributionLevel,
  GithubStatsData,
} from '../../data/githubStats';

interface GithubActivityCardProps {
  stats: GithubStatsData;
}

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const LEVEL_STYLES: Record<ContributionLevel, CSSProperties> = {
  0: {
    backgroundColor: 'var(--md-sys-color-surface-container-highest)',
    borderRadius: '3px',
  },
  1: {
    backgroundColor:
      'color-mix(in srgb, var(--md-sys-color-primary-container) 70%, var(--md-sys-color-surface-container-highest))',
    borderRadius: '4px',
  },
  2: {
    backgroundColor: 'var(--md-sys-color-primary-container)',
    borderRadius: '5px',
  },
  3: {
    backgroundColor:
      'color-mix(in srgb, var(--md-sys-color-primary) 72%, var(--md-sys-color-primary-container))',
    borderRadius: '6px',
  },
  4: {
    backgroundColor: 'var(--md-sys-color-primary)',
    borderRadius: '9999px',
  },
};

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
  }).format(d);
}

function formatDayLabel(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

/**
 * Memoized 52-week contribution grid.
 * Uses pure delegated DOM updates on hover — ZERO React re-renders while moving the pointer.
 */
const ContributionMatrix = memo(function ContributionMatrix({
  weeks,
  username,
  onInspect,
}: {
  weeks: ContributionDay[][];
  username: string;
  onInspect: (text: string) => void;
}) {
  const monthMarkers = useMemo(() => {
    const markers: { weekIndex: number; label: string }[] = [];
    let lastMonth = -1;
    weeks.forEach((week, idx) => {
      const first = week[0];
      if (!first) return;
      const month = Number(first.date.slice(5, 7)) - 1;
      if (month !== lastMonth) {
        markers.push({ weekIndex: idx, label: MONTH_LABELS[month] ?? '' });
        lastMonth = month;
      }
    });
    return markers;
  }, [weeks]);

  const handlePointer = (e: MouseEvent<HTMLDivElement>) => {
    const cell = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-day]');
    if (!cell) return;
    const date = cell.dataset.day!;
    const count = Number(cell.dataset.count ?? 0);
    const label =
      count === 0 ? 'no activity' : count === 1 ? '1 contribution' : `${count} contributions`;
    onInspect(`${formatDayLabel(date)} · ${label}`);
  };

  return (
    <div className="inline-flex min-w-max flex-col gap-1.5" onMouseOver={handlePointer}>
      <div className="relative h-4 text-[11px] text-on-surface-variant">
        {monthMarkers.map((m) => (
          <span
            key={`${m.weekIndex}-${m.label}`}
            style={{ left: `${m.weekIndex * 14}px` }}
            className="absolute top-0 whitespace-nowrap font-mono"
          >
            {m.label}
          </span>
        ))}
      </div>

      <div
        className="flex gap-[3px]"
        role="grid"
        aria-label={`${username} GitHub contributions`}
      >
        {weeks.map((week, wIdx) => (
          <div key={wIdx} className="flex flex-col gap-[3px]" role="row">
            {week.map((day) => (
              <span
                key={day.date}
                role="gridcell"
                tabIndex={-1}
                data-day={day.date}
                data-count={day.count}
                style={LEVEL_STYLES[day.level]}
                className="block h-[11px] w-[11px] transition-transform duration-100 hover:scale-125"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
});

export function GithubActivityCard({ stats }: GithubActivityCardProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inspectorRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [stats.weeks.length]);

  const handleInspect = (text: string) => {
    if (inspectorRef.current) {
      inspectorRef.current.textContent = text;
    }
  };

  return (
    <SurfaceCard level="default" radius="xl" className="p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <md-icon
            className="text-primary"
            data-filled="true"
            style={{ '--md-icon-size': '20px' } as CSSProperties}
          >
            commit
          </md-icon>
          <h3 className="md-typescale-title-medium-emphasized m-0 text-on-surface">
            GitHub Activity
          </h3>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3 py-1 font-mono text-xs text-on-surface-variant tnum">
          <strong className="text-primary">{stats.totalContributions}</strong>
          <span>/ yr</span>
        </span>
      </div>

      <div
        ref={scrollContainerRef}
        data-scroll-x="true"
        className="overflow-x-auto pb-1.5"
      >
        <ContributionMatrix
          weeks={stats.weeks}
          username={stats.username}
          onInspect={handleInspect}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
        <span ref={inspectorRef} className="font-mono text-on-surface-variant tnum">
          {stats.username}
        </span>

        <div className="flex items-center gap-1.5">
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              aria-hidden="true"
              style={LEVEL_STYLES[lvl]}
              className="inline-block h-[10px] w-[10px]"
            />
          ))}
        </div>
      </div>

      <md-divider className="my-4" />

      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {stats.recentCommits.slice(0, 3).map((commit) => (
          <li key={`${commit.repo}-${commit.sha}`}>
            <a
              href={commit.url}
              target="_blank"
              rel="noreferrer"
              data-cursor="interactive"
              className="relative flex flex-col gap-1 rounded-lg bg-surface-container-low px-3 py-2 text-inherit no-underline transition-colors hover:bg-surface-container-high sm:flex-row sm:items-center sm:justify-between sm:gap-3"
            >
              <md-ripple />
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="shrink-0 rounded-xs bg-secondary-container px-1.5 py-0.5 font-mono text-[11px] text-on-secondary-container">
                  {commit.repo.replace(/^mog30\//, '')}
                </span>
                <span className="truncate text-xs text-on-surface sm:text-sm">
                  {commit.message}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-on-surface-variant tnum">
                <span className="text-primary">{commit.sha.slice(0, 7)}</span>
                <span>{formatShortDate(commit.date)}</span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </SurfaceCard>
  );
}

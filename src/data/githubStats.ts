export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: ContributionLevel;
}

export interface RecentCommit {
  sha: string;
  repo: string;
  message: string;
  date: string; // ISO string
  url: string;
}

export interface GithubStatsData {
  username: string;
  updatedAt: string;
  totalContributions: number;
  weeks: ContributionDay[][];
  recentCommits: RecentCommit[];
}

function isoDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toLevel(count: number): ContributionLevel {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

/**
 * Fallback snapshot matching mog30's GitHub overview (December 2026, 91 contributions)
 * until GitHub Actions refreshes `/data/github-stats.json` daily in production.
 */
export function buildFallbackGithubStats(): GithubStatsData {
  const activeCounts: Record<string, number> = {
    '2026-04-21': 2,
    '2026-08-19': 8,
    '2026-09-16': 2,
    '2026-10-05': 2,
    '2026-10-12': 3,
    '2026-10-16': 1,
    '2026-11-29': 4,
    '2026-12-01': 5,
    '2026-12-02': 7,
    '2026-12-04': 4,
    '2026-12-07': 6,
    '2026-12-10': 5,
    '2026-12-11': 6,
    '2026-12-12': 7,
    '2026-12-14': 11,
    '2026-12-16': 6,
    '2026-12-18': 7,
    '2026-12-19': 5,
  };

  // Build 52 full weeks ending on 2026-12-20
  const end = new Date('2026-12-20T00:00:00Z');
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - 52 * 7 + 1);
  // Align start to Sunday
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  const weeks: ContributionDay[][] = [];
  let total = 0;
  const cursor = new Date(start);

  while (cursor <= end) {
    const week: ContributionDay[] = [];
    for (let dow = 0; dow < 7; dow++) {
      const dateStr = isoDate(cursor);
      const count = activeCounts[dateStr] ?? 0;
      total += count;
      week.push({
        date: dateStr,
        count,
        level: toLevel(count),
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    weeks.push(week);
  }

  return {
    username: 'mog30',
    updatedAt: '2026-12-20T12:00:00Z',
    totalContributions: total,
    weeks,
    recentCommits: [
      {
        sha: 'b949ca5',
        repo: 'mog30/PulseLane',
        message: 'feat(editor): add in-game level editor with live difficulty preview',
        date: '2026-12-14T18:20:00Z',
        url: 'https://github.com/mog30/PulseLane',
      },
      {
        sha: '8d3c1f2',
        repo: 'mog30/PulseLane',
        message: 'chore(release): fix BGM restart, lifecycle deprecation, and build config',
        date: '2026-12-12T15:10:00Z',
        url: 'https://github.com/mog30/PulseLane',
      },
      {
        sha: '4a66029',
        repo: 'mog30/OriginWallpaper',
        message: 'full rewrite README.md',
        date: '2026-12-06T14:00:00Z',
        url: 'https://github.com/mog30/OriginWallpaper',
      },
      {
        sha: '1c7e804',
        repo: 'mog30/OriginWallpaper',
        message: 'Initial release v0.6.0',
        date: '2026-11-29T19:45:00Z',
        url: 'https://github.com/mog30/OriginWallpaper/releases',
      },
    ],
  };
}

export async function loadGithubStats(): Promise<GithubStatsData> {
  try {
    const res = await fetch('/data/github-stats.json', { cache: 'no-cache' });
    if (res.ok) {
      const data = (await res.json()) as GithubStatsData;
      if (Array.isArray(data.weeks) && data.weeks.length > 0) {
        return data;
      }
    }
  } catch {
    // Fallback below when static JSON hasn't been generated yet
  }
  return buildFallbackGithubStats();
}

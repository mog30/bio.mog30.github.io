/**
 * Fetches live GitHub contribution calendar (GraphQL) and recent commits (REST)
 * for `mog30` during GitHub Actions builds and writes `public/data/github-stats.json`.
 *
 * Exits cleanly with code 0 if GITHUB_TOKEN is absent (local dev) or if GitHub is unreachable,
 * allowing the app to fall back gracefully to its embedded snapshot.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const USERNAME = process.env.GITHUB_USERNAME || 'mog30';
const TOKEN = process.env.GITHUB_TOKEN;

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = resolve(__dirname, '../public/data/github-stats.json');

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

async function fetchContributionsGraphQL() {
  if (!TOKEN) {
    throw new Error('GITHUB_TOKEN is not set; skipping live GraphQL fetch.');
  }

  const query = `
    query ($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'mog30-bio-builder',
    },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  });

  if (!res.ok) {
    throw new Error(`GraphQL HTTP ${res.status}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join('; '));
  }

  const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) {
    throw new Error('No contributionCalendar in response');
  }

  const weeks = cal.weeks.map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVEL_MAP[day.contributionLevel] ?? 0,
    })),
  );

  return {
    totalContributions: cal.totalContributions,
    weeks,
  };
}

async function fetchRecentCommits() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'mog30-bio-builder',
    ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
  };

  let repos = ['OriginWallpaper', 'PulseLane', 'bio.mog30.github.io'];
  try {
    const reposRes = await fetch(
      `https://api.github.com/users/${USERNAME}/repos?type=owner&sort=pushed&direction=desc&per_page=8`,
      { headers },
    );
    if (reposRes.ok) {
      const repoList = await reposRes.json();
      if (Array.isArray(repoList) && repoList.length > 0) {
        repos = repoList.filter((r) => !r.fork).map((r) => r.name);
      }
    }
  } catch {
    // Keep default repo list if listing fails
  }

  const commits = [];

  for (const repo of repos) {
    try {
      const res = await fetch(
        `https://api.github.com/repos/${USERNAME}/${repo}/commits?per_page=4`,
        { headers },
      );
      if (!res.ok) continue;
      const list = await res.json();
      if (!Array.isArray(list)) continue;

      for (const item of list) {
        const message = String(item.commit?.message ?? '').split('\n')[0].trim();
        const date = item.commit?.author?.date ?? item.commit?.committer?.date;
        if (!message || !date || !item.sha) continue;

        commits.push({
          sha: String(item.sha).slice(0, 7),
          repo: `${USERNAME}/${repo}`,
          message,
          date,
          url: item.html_url || `https://github.com/${USERNAME}/${repo}/commit/${item.sha}`,
        });
      }
    } catch {
      // Ignore individual repo fetch failures
    }
  }

  commits.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return commits.slice(0, 6);
}

async function main() {
  try {
    const [{ totalContributions, weeks }, recentCommits] = await Promise.all([
      fetchContributionsGraphQL(),
      fetchRecentCommits(),
    ]);

    const payload = {
      username: USERNAME,
      updatedAt: new Date().toISOString(),
      totalContributions,
      weeks,
      recentCommits,
    };

    await mkdir(dirname(OUTPUT_PATH), { recursive: true });
    await writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    console.log(
      `[fetch-github-stats] Wrote ${totalContributions} contributions and ${recentCommits.length} commits to public/data/github-stats.json`,
    );
  } catch (err) {
    console.warn(`[fetch-github-stats] Skipped live fetch (${err.message}); fallback snapshot will be used.`);
  }
}

await main();

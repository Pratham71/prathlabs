export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
export type Contributions = { total: number; days: Day[] };

const LEVELS: Record<string, Day["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

type RawDay = { date: string; contributionCount: number; contributionLevel: string };

export function parseCalendar(body: unknown): Contributions {
  const cal = (body as {
    data?: { user?: { contributionsCollection?: { contributionCalendar?: {
      totalContributions: number; weeks: { contributionDays: RawDay[] }[];
    } } } };
  }).data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) throw new Error("GitHub response has no contribution calendar");
  const days = cal.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
  );
  return { total: cal.totalContributions, days };
}

export function activityStats(days: Day[]) {
  let busiest: Day | null = null;
  for (const d of days) if (d.count > 0 && (!busiest || d.count > busiest.count)) busiest = d;
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--; // today isn't over yet
  let currentStreak = 0;
  while (i >= 0 && days[i].count > 0) {
    currentStreak++;
    i--;
  }
  return { busiest, currentStreak };
}

// Returns null on any failure so the page can say "unavailable" instead of showing fake data.
export async function getContributions(
  login: string,
  token: string | undefined,
  fetchImpl: typeof fetch = fetch,
): Promise<Contributions | null> {
  if (!token) return null;
  try {
    const res = await fetchImpl("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: QUERY, variables: { login } }),
      cache: "no-store", // caching happens after a successful parse (lib/activity.ts), never on error bodies
    });
    if (!res.ok) return null;
    return parseCalendar(await res.json());
  } catch {
    return null;
  }
}

// ---- one repository, for the VERSIONS section of a project page ----

export type RepoStats = {
  release?: { tag: string; date: string }; // latest release, when the repo has one
  commits?: number; // on the default branch
  lastCommit?: string; // YYYY-MM-DD
  languages?: { name: string; share: number }[]; // byte share 0..1, largest first
};

// "owner/name" from https://github.com/owner/name
export const repoPath = (url: string) => url.replace(/^https:\/\/github\.com\//, "").replace(/\/+$/, "");

// The commit count is the page number of rel="last" when listing one commit per page.
export function lastPage(link: string | null): number | null {
  const m = link?.match(/[?&]page=(\d+)>;\s*rel="last"/);
  return m ? Number(m[1]) : null;
}

// Languages by byte share; anything past the top `keep` (or under 1%) folds into "other".
export function languageShares(bytes: Record<string, number>, keep = 4): { name: string; share: number }[] {
  const total = Object.values(bytes).reduce((a, b) => a + b, 0);
  if (!total) return [];
  const all = Object.entries(bytes)
    .map(([name, b]) => ({ name, share: b / total }))
    .sort((a, b) => b.share - a.share);
  const top = all.filter((l, i) => i < keep && l.share >= 0.01);
  const rest = 1 - top.reduce((a, l) => a + l.share, 0);
  return rest > 0.0005 ? [...top, { name: "other", share: rest }] : top;
}

// Each piece is fetched on its own and dropped on any failure, so one bad call never hides the rest.
// No token: nothing (the page leaves the cells out).
export async function getRepoStats(url: string, token: string | undefined, fetchImpl: typeof fetch = fetch): Promise<RepoStats> {
  if (!token) return {};
  const api = `https://api.github.com/repos/${repoPath(url)}`;
  const get = (path: string) =>
    fetchImpl(api + path, {
      headers: { Authorization: `bearer ${token}`, Accept: "application/vnd.github+json" },
      cache: "no-store", // cached after a successful parse (lib/repo.ts), never on error bodies
    });
  const out: RepoStats = {};
  await Promise.all([
    get("/releases/latest")
      .then(async (r) => {
        if (!r.ok) return;
        const j = (await r.json()) as { tag_name?: string; published_at?: string };
        if (j.tag_name && j.published_at) out.release = { tag: j.tag_name, date: j.published_at.slice(0, 10) };
      })
      .catch(() => {}),
    get("/commits?per_page=1")
      .then(async (r) => {
        if (!r.ok) return;
        const j = (await r.json()) as { commit?: { committer?: { date?: string } } }[];
        const date = j[0]?.commit?.committer?.date;
        if (date) out.lastCommit = date.slice(0, 10);
        out.commits = lastPage(r.headers.get("link")) ?? (Array.isArray(j) ? j.length : undefined);
      })
      .catch(() => {}),
    get("/languages")
      .then(async (r) => {
        if (!r.ok) return;
        const langs = languageShares((await r.json()) as Record<string, number>);
        if (langs.length) out.languages = langs;
      })
      .catch(() => {}),
  ]);
  return out;
}

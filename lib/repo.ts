import { unstable_cache } from "next/cache";
import { getRepoStats, type RepoStats } from "@/lib/github";

// Live numbers for a project page, refreshed every 6h. Only a result with something in it is cached
// (an empty one throws, and a thrown error is never stored); any failure gives {} and the cells hide.
const cached = unstable_cache(
  async (repo: string) => {
    const s = await getRepoStats(repo, process.env.GITHUB_TOKEN);
    if (!Object.keys(s).length) throw new Error("repo stats unavailable");
    return s;
  },
  ["repo-stats"],
  { revalidate: 21600 },
);

export async function getRepo(repo: string): Promise<RepoStats> {
  try {
    return await cached(repo);
  } catch {
    return {};
  }
}

import { existsSync } from "node:fs";
import { join } from "node:path";
import { MUSIC } from "@/content/music";

// Which songs listed in content/music.ts are really in public/music, checked on the server (the files
// are git-ignored, so a deploy from git has none). The layout inlines the list in window.__site, so the
// radio never requests a song that isn't there. Server only.
export function musicFiles(): string[] {
  return Object.values(MUSIC)
    .flat()
    .map((t) => t.src)
    .filter((src) => existsSync(join(process.cwd(), "public", src)));
}

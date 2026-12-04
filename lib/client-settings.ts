import type { Settings } from "@/lib/settings";

// The admin settings, as the layout inlined them into the page (window.__site), plus musicFiles: the
// songs listed in content/music.ts that exist in public/music (checked at build). Browser only.
export type SiteSettings = Settings & { musicFiles?: string[] };

declare global {
  interface Window {
    __site?: SiteSettings;
  }
}

export const clientSettings = (): Partial<SiteSettings> => (typeof window === "undefined" ? {} : (window.__site ?? {}));

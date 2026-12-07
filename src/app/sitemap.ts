import { execFileSync } from "node:child_process";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Required so `output: 'export'` emits out/sitemap.xml at build time.
export const dynamic = "force-static";

// Every page on the site. Trailing slashes match `trailingSlash: true` in next.config.ts.
// Add new pages here.
const PATHS = ["/", "/book/"];

// Shared sources every page renders: the root layout, global styles, site facts and
// metadata (src/lib/site.ts), and the UI primitives.
const SHARED_SOURCES = ["src/app/layout.tsx", "src/app/globals.css", "src/lib/site.ts", "src/components/ui"];

// Source files (or directories) whose last commit dates each path's <lastmod>.
// A path not listed here falls back to `src/app<path>page.tsx` plus SHARED_SOURCES.
const PAGE_SOURCES: Record<string, string[]> = {
  "/": ["src/app/page.tsx", "src/components/sections", "src/components/layout", ...SHARED_SOURCES],
  "/book/": ["src/app/book", ...SHARED_SOURCES],
};

function git(args: string[]): string | null {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

// In a shallow clone the oldest visible commit looks like it touched every file, so
// its date would be wrong. Omit <lastmod> there rather than guess, and say so in the
// build log. `npm run build` deepens a shallow clone first (scripts/deepen-git-history.mjs).
const historyAvailable = git(["rev-parse", "--is-shallow-repository"]) === "false";
if (!historyAvailable) {
  console.warn("sitemap: git history unavailable (shallow clone or no git); sitemap.xml has no <lastmod>");
}

function lastModified(path: string): string | undefined {
  if (!historyAvailable) return undefined;
  const sources = PAGE_SOURCES[path] ?? [`src/app${path}page.tsx`, ...SHARED_SOURCES];
  return git(["log", "-1", "--format=%cI", "--", ...sources]) || undefined;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => {
    const lastmod = lastModified(path);
    return lastmod ? { url: `${SITE_URL}${path}`, lastModified: lastmod } : { url: `${SITE_URL}${path}` };
  });
}

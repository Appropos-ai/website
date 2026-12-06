import { execFileSync } from "node:child_process";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Required so `output: 'export'` emits out/sitemap.xml at build time.
export const dynamic = "force-static";

// Every page on the site. Trailing slashes match `trailingSlash: true` in next.config.ts.
// Add new pages here.
const PATHS = ["/", "/book/"];

// Source files (or directories) whose last commit dates each path's <lastmod>.
// A path not listed here falls back to `src/app<path>page.tsx`.
const PAGE_SOURCES: Record<string, string[]> = {
  "/": ["src/app/page.tsx", "src/app/layout.tsx", "src/components/sections", "src/components/layout"],
  "/book/": ["src/app/book", "src/app/layout.tsx"],
};

function git(args: string[]): string | null {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

// In a shallow clone the oldest visible commit looks like it touched every file, so
// its date would be wrong. Omit <lastmod> there rather than guess.
const historyAvailable = git(["rev-parse", "--is-shallow-repository"]) === "false";

function lastModified(path: string): string | undefined {
  if (!historyAvailable) return undefined;
  const sources = PAGE_SOURCES[path] ?? [`src/app${path}page.tsx`];
  return git(["log", "-1", "--format=%cI", "--", ...sources]) || undefined;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => {
    const lastmod = lastModified(path);
    return lastmod ? { url: `${SITE_URL}${path}`, lastModified: lastmod } : { url: `${SITE_URL}${path}` };
  });
}

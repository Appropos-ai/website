import { execFileSync } from "node:child_process";
import type { MetadataRoute } from "next";
import { getPublishedPosts, newestDate, postLastModified, postPath } from "@/lib/blog";
import { BLOG_TOPICS, topicPath } from "@/lib/blog-topics";
import { linkedPostSlugs } from "@/lib/ai-tool-picks";
import { getGlossary } from "@/lib/glossary";
import { AI_COST_ESTIMATOR_PATH, AI_TOOL_PICKER_PATH, AUTHOR_PATH, EVENTS_PATH, GLOSSARY_PATH, LOCAL_PATH, SITE_URL, TOOLS_PATH } from "@/lib/site";

// Required so `output: 'export'` emits out/sitemap.xml at build time.
export const dynamic = "force-static";

// Every hand-written page on the site. Trailing slashes match `trailingSlash: true` in
// next.config.ts. Add new pages here. Blog posts and topic hubs are added from the
// content itself (see sitemap() below), dated from their frontmatter rather than git.
const PATHS = ["/", "/book/", AUTHOR_PATH, LOCAL_PATH, EVENTS_PATH, GLOSSARY_PATH, TOOLS_PATH, AI_COST_ESTIMATOR_PATH, AI_TOOL_PICKER_PATH];

// Shared sources every page renders: the root layout, global styles, site facts and
// metadata (src/lib/site.ts), the topic registry (its hub names are the root JSON-LD's
// knowsAbout), and the UI primitives.
const SHARED_SOURCES = [
  "src/app/layout.tsx",
  "src/app/globals.css",
  "src/lib/site.ts",
  "src/lib/blog-topics.ts",
  "src/components/ui",
];

// Source files (or directories) whose last commit dates each path's <lastmod>.
// A path not listed here falls back to `src/app<path>page.tsx` plus SHARED_SOURCES.
const PAGE_SOURCES: Record<string, string[]> = {
  "/": [
    "src/app/page.tsx",
    "src/components/sections",
    "src/components/layout",
    "src/components/blog",
    "src/lib/services.ts",
    ...SHARED_SOURCES,
  ],
  "/book/": ["src/app/book", ...SHARED_SOURCES],
  [AUTHOR_PATH]: ["src/app/about/jeff-pelton", "src/components/blog", "src/components/layout", ...SHARED_SOURCES],
  [LOCAL_PATH]: [
    "src/app/coeur-dalene",
    "src/components/blog",
    "src/components/layout",
    "src/lib/blog-topics.ts",
    "src/lib/blog.ts",
    "src/lib/share-card.tsx",
    ...SHARED_SOURCES,
  ],
  // The events page changes when its data file does (the weekly "Events update" commit).
  // Past events also drop off by build date, but that isn't an edit worth a new lastmod.
  [EVENTS_PATH]: [
    "src/app/events",
    "src/content/events.json",
    "src/lib/events.ts",
    "src/components/blog",
    "src/components/layout",
    "src/lib/share-card.tsx",
    ...SHARED_SOURCES,
  ],
  // The glossary changes when its data file does.
  [GLOSSARY_PATH]: [
    "src/app/glossary",
    "src/content/glossary.json",
    "src/lib/glossary.ts",
    "src/components/blog",
    "src/components/layout",
    "src/lib/share-card.tsx",
    ...SHARED_SOURCES,
  ],
  // The tools index lists the tools registry. Not the whole src/app/tools: estimator edits
  // shouldn't date the index.
  [TOOLS_PATH]: [
    "src/app/tools/page.tsx",
    "src/app/tools/card.png",
    "src/lib/tools.ts",
    "src/components/blog",
    "src/components/layout",
    "src/lib/share-card.tsx",
    ...SHARED_SOURCES,
  ],
  // The estimator changes when a price is re-checked (its data file).
  [AI_COST_ESTIMATOR_PATH]: [
    "src/app/tools/ai-cost-estimator",
    "src/content/ai-pricing.json",
    "src/lib/ai-pricing.ts",
    "src/lib/ai-cost.ts",
    "src/components/blog",
    "src/components/layout",
    "src/lib/share-card.tsx",
    ...SHARED_SOURCES,
  ],
  // The picker changes when a rule or a price it quotes is re-checked, or a linked glossary
  // term changes. A linked post is dated in sitemap() below.
  [AI_TOOL_PICKER_PATH]: [
    "src/app/tools/ai-tool-picker",
    "src/content/ai-tool-picks.json",
    "src/content/ai-pricing.json",
    "src/content/glossary.json",
    "src/lib/ai-tool-picks.ts",
    "src/lib/ai-tool-pick.ts",
    "src/lib/ai-pricing.ts",
    "src/lib/ai-cost.ts",
    "src/components/blog",
    "src/components/layout",
    "src/lib/share-card.tsx",
    ...SHARED_SOURCES,
  ],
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

// A topic hub's hand-written parts: its intro and seeAlso (the registry) and the hub page.
const HUB_SOURCES = ["src/lib/blog-topics.ts", "src/app/blog/topics/[topic]"];
const hubLastModified = historyAvailable
  ? git(["log", "-1", "--format=%cI", "--", ...HUB_SOURCES]) || undefined
  : undefined;

// Hand-written pages that list posts (LatestPosts on the home page, PostList on the
// author page) also change when a post is published or updated.
const LISTS_POSTS = new Set(["/", AUTHOR_PATH]);

// Hand-written pages that list one topic's posts (the Coeur d'Alene page lists the
// coeur-dalene-tech hub's posts) change when a post in that topic does.
const LISTS_TOPIC: Record<string, string> = { [LOCAL_PATH]: "coeur-dalene-tech" };

// The glossary links a term's deeper post once that post is published, so publishing or
// updating a linked post changes the page.
const glossaryPosts = new Set(getGlossary().flatMap((t) => (t.relatedPost ? [t.relatedPost] : [])));

// The AI tool picker shows the title of each post a rule or job note links, so publishing or
// updating one of those posts changes the page too.
const pickerPosts = linkedPostSlugs();

// The later of two lastmod values. Comparing as strings works: both start YYYY-MM-DD,
// and a git timestamp sorts after a bare date on the same day.
function later(a: string | undefined, b: string | undefined): string | undefined {
  return a && b ? (a > b ? a : b) : (a ?? b);
}

function entry(path: string, lastmod: string | undefined): MetadataRoute.Sitemap[number] {
  return lastmod ? { url: `${SITE_URL}${path}`, lastModified: lastmod } : { url: `${SITE_URL}${path}` };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Published posts only: drafts and future-dated posts never reach the sitemap.
  const posts = await getPublishedPosts();
  const newestPost = newestDate(posts);
  return [
    ...PATHS.map((path) => {
      const topic = LISTS_TOPIC[path];
      const listed = LISTS_POSTS.has(path)
        ? posts
        : topic
          ? posts.filter((p) => p.topics.includes(topic))
          : path === GLOSSARY_PATH
            ? posts.filter((p) => glossaryPosts.has(p.slug))
            : path === AI_TOOL_PICKER_PATH
              ? posts.filter((p) => pickerPosts.has(p.slug))
              : [];
      return entry(path, later(lastModified(path), newestDate(listed)));
    }),
    // The blog index changes when a post is published or updated.
    entry("/blog/", newestPost),
    // A hub with no published posts yet is noindex (see its page), so it stays out. A hub
    // changes when one of its posts does or when its own text does.
    ...BLOG_TOPICS.flatMap((t) => {
      const topicPosts = posts.filter((p) => p.topics.includes(t.slug));
      return topicPosts.length > 0 ? [entry(topicPath(t.slug), later(newestDate(topicPosts), hubLastModified))] : [];
    }),
    ...posts.map((p) => entry(postPath(p.slug), postLastModified(p))),
  ];
}

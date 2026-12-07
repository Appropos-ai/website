import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Required so `output: 'export'` emits out/robots.txt at build time.
export const dynamic = "force-static";

// Search and AI-answer crawlers, named explicitly so the site's intent is unambiguous
// to each of them (and to audits). They get the same access as everyone else.
const NAMED_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "GPTBot",
  "ClaudeBot",
  "Applebot",
  "Bingbot",
  "Googlebot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: NAMED_BOTS, allow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

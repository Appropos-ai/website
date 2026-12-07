import { BLOG_DESCRIPTION, BLOG_TITLE, getPublishedPosts, postLastModified, postPath } from "@/lib/blog";
import { getTopic } from "@/lib/blog-topics";
import { BUSINESS, SITE_NAME, SITE_URL } from "@/lib/site";

// Emits out/blog/rss.xml at build time (RSS 2.0), from the same published posts as the
// pages, so drafts and future-dated posts are never in it.
export const dynamic = "force-static";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function rfc822(date: string): string {
  return new Date(`${date}T00:00:00Z`).toUTCString();
}

export async function GET() {
  const posts = await getPublishedPosts();
  const feedUrl = `${SITE_URL}/blog/rss.xml`;
  const latest = posts.map(postLastModified).sort().at(-1);
  const items = posts
    .map((p) => {
      const url = `${SITE_URL}${postPath(p.slug)}`;
      const categories = p.topics.map((t) => `      <category>${esc(getTopic(t)?.name ?? t)}</category>`).join("\n");
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${esc(p.description)}</description>
      <pubDate>${rfc822(p.publishDate)}</pubDate>
      <dc:creator>${esc(BUSINESS.founder.name)}</dc:creator>
${categories}
    </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(`${BLOG_TITLE} | ${SITE_NAME}`)}</title>
    <link>${SITE_URL}/blog/</link>
    <description>${esc(BLOG_DESCRIPTION)}</description>
    <language>en-us</language>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
${latest ? `    <lastBuildDate>${rfc822(latest)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}

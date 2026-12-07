import type { Metadata } from "next";
import Link from "next/link";
import { Rss } from "lucide-react";
import { BlogShell, Breadcrumbs, JsonLd, PostList } from "@/components/blog";
import { BLOG_DESCRIPTION, BLOG_TITLE, getPublishedPosts, postPath } from "@/lib/blog";
import { BLOG_TOPICS, topicPath } from "@/lib/blog-topics";
import { blogJsonLd, shareMetadata, SITE_NAME } from "@/lib/site";
import { cardPath } from "@/lib/share-card";

export const metadata: Metadata = {
  title: BLOG_TITLE,
  description: BLOG_DESCRIPTION,
  alternates: {
    canonical: "./",
    types: { "application/rss+xml": [{ url: "/blog/rss.xml", title: `${SITE_NAME} blog` }] },
  },
  ...shareMetadata({
    title: `${BLOG_TITLE} | ${SITE_NAME}`,
    description: BLOG_DESCRIPTION,
    imageAlt: `${SITE_NAME} blog: ${BLOG_TITLE}`,
    image: cardPath("/blog/"),
  }),
};

export default async function BlogIndex() {
  const posts = await getPublishedPosts();
  return (
    <BlogShell size="lg">
      <JsonLd
        nodes={blogJsonLd(posts.map((p) => ({ path: postPath(p.slug), title: p.title, publishDate: p.publishDate })))}
      />
      <Breadcrumbs crumbs={[{ name: "Home", path: "/" }, { name: "Blog", path: "/blog/" }]} />
      <header className="mb-12 max-w-3xl">
        <h1 className="mb-5 text-4xl font-bold leading-tight sm:text-5xl">
          <span className="gradient-text">{BLOG_TITLE}</span>
        </h1>
        <p className="text-lg text-foreground-secondary">{BLOG_DESCRIPTION}</p>
        <p className="mt-4 text-sm">
          {/* A plain <a>: next/link would prefetch an RSC payload the feed doesn't have. */}
          <a href="/blog/rss.xml" className="inline-flex items-center gap-1.5 text-foreground-secondary hover:text-primary transition-colors">
            <Rss size={16} aria-hidden="true" /> RSS feed
          </a>
        </p>
      </header>

      <nav aria-labelledby="topics" className="mb-14">
        <h2 id="topics" className="mb-4 text-sm font-semibold uppercase tracking-wide text-foreground-secondary">
          Topics
        </h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BLOG_TOPICS.map((t) => (
            <li key={t.slug}>
              <Link
                href={topicPath(t.slug)}
                className="block h-full rounded-xl border border-border bg-card px-5 py-4 transition-colors hover:border-primary/60 hover:bg-card-hover"
              >
                <span className="block font-semibold">{t.name}</span>
                <span className="mt-1 block text-sm text-foreground-secondary">{t.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby="all-posts">
        <h2 id="all-posts" className="mb-6 text-2xl font-bold md:text-3xl">
          All posts
        </h2>
        {posts.length > 0 ? (
          <PostList posts={posts} headingLevel="h3" />
        ) : (
          <p className="text-foreground-secondary">No posts yet.</p>
        )}
      </section>
    </BlogShell>
  );
}

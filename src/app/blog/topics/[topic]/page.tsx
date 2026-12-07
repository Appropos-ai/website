import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogShell, Breadcrumbs, JsonLd, PostList } from "@/components/blog";
import { getTopicPosts, postPath } from "@/lib/blog";
import { BLOG_TOPICS, getTopic, topicPath } from "@/lib/blog-topics";
import { collectionJsonLd, shareMetadata, SITE_NAME } from "@/lib/site";
import { cardPath } from "@/lib/share-card";

export const dynamicParams = false;

type Props = { params: Promise<{ topic: string }> };

export function generateStaticParams() {
  return BLOG_TOPICS.map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = getTopic((await params).topic);
  if (!topic) return {};
  // Until a hub has a published post it is only its intro: keep it out of search
  // indexes (and out of the sitemap) rather than publish a thin page.
  const empty = (await getTopicPosts(topic.slug)).length === 0;
  return {
    title: topic.title,
    ...(empty && { robots: { index: false, follow: true } }),
    description: topic.description,
    alternates: { canonical: "./" },
    ...shareMetadata({
      title: `${topic.title} | ${SITE_NAME}`,
      description: topic.description,
      imageAlt: `${topic.title}: ${SITE_NAME} blog topic`,
      image: cardPath(topicPath(topic.slug)),
    }),
  };
}

export default async function TopicHub({ params }: Props) {
  const topic = getTopic((await params).topic);
  if (!topic) notFound();
  const posts = await getTopicPosts(topic.slug);
  const path = topicPath(topic.slug);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog/" },
    { name: topic.name, path },
  ];
  const otherTopics = BLOG_TOPICS.filter((t) => t.slug !== topic.slug);

  return (
    <BlogShell size="lg">
      <JsonLd
        nodes={collectionJsonLd({
          path,
          name: topic.title,
          description: topic.description,
          items: posts.map((p) => ({ path: postPath(p.slug), title: p.title })),
          crumbs,
        })}
      />
      <Breadcrumbs crumbs={crumbs} />
      <header className="mb-12 max-w-3xl">
        <h1 className="mb-6 text-4xl font-bold leading-tight sm:text-5xl">
          <span className="gradient-text">{topic.title}</span>
        </h1>
        <p className="text-lg leading-relaxed text-foreground-secondary">{topic.intro}</p>
        {topic.seeAlso && (
          <p className="mt-4 leading-relaxed text-foreground-secondary">
            {topic.seeAlso.text}{" "}
            <Link href={topic.seeAlso.path} className="text-primary hover:underline">
              {topic.seeAlso.linkText}
            </Link>
            .
          </p>
        )}
      </header>

      <section aria-labelledby="topic-posts" className="mb-14">
        <h2 id="topic-posts" className="mb-6 text-2xl font-bold md:text-3xl">
          Posts in {topic.name}
        </h2>
        {posts.length > 0 ? (
          <PostList posts={posts} headingLevel="h3" />
        ) : (
          <p className="text-foreground-secondary">
            No posts on this topic yet. The <Link href="/blog/" className="text-primary hover:underline">blog index</Link> lists everything published so far.
          </p>
        )}
      </section>

      <nav aria-labelledby="other-topics">
        <h2 id="other-topics" className="mb-4 text-sm font-semibold uppercase tracking-wide text-foreground-secondary">
          Other topics
        </h2>
        <ul className="flex flex-wrap gap-3">
          {otherTopics.map((t) => (
            <li key={t.slug}>
              <Link
                href={topicPath(t.slug)}
                className="inline-block rounded-full border border-border bg-card px-4 py-2 text-sm hover:border-primary/60 hover:text-white transition-colors"
              >
                {t.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </BlogShell>
  );
}

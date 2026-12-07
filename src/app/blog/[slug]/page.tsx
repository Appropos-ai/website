import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogShell, Breadcrumbs, Byline, Faq, JsonLd, PostCta, RelatedPosts, TopicChips } from "@/components/blog";
import { getPost, getPublishedPosts, getRelatedPosts, postPath, postTitle } from "@/lib/blog";
import { getTopic, topicPath } from "@/lib/blog-topics";
import { blogPostingJsonLd, shareMetadata, SITE_NAME } from "@/lib/site";
import { cardPath } from "@/lib/share-card";

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublishedPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const title = postTitle(post.title);
  return {
    title,
    description: post.description,
    alternates: { canonical: "./" },
    ...shareMetadata({
      title: typeof title === "string" ? `${title} | ${SITE_NAME}` : title.absolute,
      description: post.description,
      imageAlt: post.heroAlt ?? `${post.title}: ${SITE_NAME} blog`,
      image: cardPath(postPath(post.slug)),
      article: {
        publishedTime: post.publishDate,
        modifiedTime: post.updatedDate,
        tags: post.topics.map((t) => getTopic(t)?.name ?? t),
      },
    }),
  };
}

function crumbsFor(post: { slug: string; title: string; topics: string[] }) {
  const topic = getTopic(post.topics[0]);
  return [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog/" },
    ...(topic ? [{ name: topic.name, path: topicPath(topic.slug) }] : []),
    { name: post.title, path: postPath(post.slug) },
  ];
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const related = await getRelatedPosts(post);
  const crumbs = crumbsFor(post);
  const path = postPath(post.slug);

  return (
    <BlogShell size="sm">
      <JsonLd
        nodes={blogPostingJsonLd({
          path,
          title: post.title,
          description: post.description,
          publishDate: post.publishDate,
          updatedDate: post.updatedDate,
          image: cardPath(path),
          topics: post.topics.map((t) => getTopic(t)?.name ?? t),
          crumbs,
        })}
      />
      <article>
        <Breadcrumbs crumbs={crumbs} />
        <header className="mb-10 border-b border-border pb-8">
          <div className="mb-5">
            <TopicChips topics={post.topics} />
          </div>
          <h1 className="mb-5 text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">{post.title}</h1>
          <Byline publishDate={post.publishDate} updatedDate={post.updatedDate} />
        </header>
        <div className="prose-post">{post.content}</div>
        <Faq items={post.faq} />
        <PostCta />
      </article>
      <RelatedPosts posts={related} />
    </BlogShell>
  );
}

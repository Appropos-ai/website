import type { Metadata } from "next";
import Link from "next/link";
import { Github, Linkedin, Twitter } from "lucide-react";
import { BlogShell, Breadcrumbs, JsonLd, PostList } from "@/components/blog";
import { getPublishedPosts } from "@/lib/blog";
import { AUTHOR_PATH, BUSINESS, profilePageJsonLd, SAME_AS, shareMetadata, SITE_NAME } from "@/lib/site";
import { cardPath } from "@/lib/share-card";

// The author page every blog byline links to. Keep the bio to facts Jeff has confirmed:
// add to it only with his say-so (docs/content-guide.md).
const name = BUSINESS.founder.name;
const title = `${name}, founder of ${SITE_NAME}`;
const description = `${name} is the founder of ${SITE_NAME}, an AI agent and software studio in Coeur d'Alene, Idaho, and the author of the ${SITE_NAME} blog.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "./" },
  ...shareMetadata({
    title: `${title} | ${SITE_NAME}`,
    description,
    imageAlt: title,
    image: cardPath(AUTHOR_PATH),
  }),
};

const profiles = [
  { name: `${name} on LinkedIn`, href: BUSINESS.founder.linkedin, icon: Linkedin },
  { name: `${SITE_NAME} on GitHub`, href: SAME_AS.github, icon: Github },
  { name: `${SITE_NAME} on X`, href: SAME_AS.x, icon: Twitter },
];

export default async function AuthorPage() {
  const posts = await getPublishedPosts();
  return (
    <BlogShell size="md">
      <JsonLd nodes={profilePageJsonLd()} />
      <Breadcrumbs crumbs={[{ name: "Home", path: "/" }, { name, path: AUTHOR_PATH }]} />
      <header className="mb-10 max-w-3xl">
        <h1 className="mb-6 text-4xl font-bold leading-tight sm:text-5xl">
          <span className="gradient-text">{name}</span>
        </h1>
        <p className="mb-4 text-lg leading-relaxed text-foreground-secondary">
          {name} is the founder of {SITE_NAME}, an AI agent and software studio in Coeur d&apos;Alene, Idaho.{" "}
          {SITE_NAME} builds AI agents, automations and custom web and mobile apps for businesses in North Idaho
          and remotely. Clients work with {name} directly, from the first call through launch and support.
        </p>
        <p className="text-lg leading-relaxed text-foreground-secondary">
          {name} writes the posts on the <Link href="/blog/" className="text-primary hover:underline">{SITE_NAME} blog</Link>.
          To talk about a project, <Link href="/book/" className="text-primary hover:underline">book a call</Link>.
        </p>
      </header>

      <section aria-labelledby="profiles" className="mb-14">
        <h2 id="profiles" className="mb-4 text-sm font-semibold uppercase tracking-wide text-foreground-secondary">
          Profiles
        </h2>
        <ul className="flex flex-wrap gap-3">
          {profiles.map((p) => (
            <li key={p.href}>
              <a
                href={p.href}
                rel={p.href === BUSINESS.founder.linkedin ? "me noopener" : "noopener"}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm hover:border-primary/60 hover:text-white transition-colors"
              >
                <p.icon size={16} aria-hidden="true" />
                {p.name}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {posts.length > 0 && (
        <section aria-labelledby="posts-by">
          <h2 id="posts-by" className="mb-6 text-2xl font-bold md:text-3xl">
            Posts by {name}
          </h2>
          <PostList posts={posts} headingLevel="h3" />
        </section>
      )}
    </BlogShell>
  );
}

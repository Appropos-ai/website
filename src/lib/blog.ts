import fs from "node:fs";
import path from "node:path";
import type { ReactElement } from "react";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { MDX_COMPONENTS } from "@/components/blog/mdx-components";
import { BLOG_TOPICS, getTopic } from "@/lib/blog-topics";
import { rehypeHeadingIds } from "@/lib/heading-ids";
import { SITE_NAME } from "@/lib/site";

// Blog posts are MDX files in src/content/blog/<slug>.mdx. They are read and compiled at
// build time (static export), validated here, and a bad post fails the build. Every page,
// the sitemap, the RSS feed and the share cards get posts from getPublishedPosts(), so a
// draft or future-dated post is left out of all of them in one place.
// The rules are in docs/content-guide.md.

// The blog index's title (H1 and <title>) and description.
export const BLOG_TITLE = "AI agents and software development blog";
export const BLOG_DESCRIPTION =
  "Plain answers about AI agents, AI strategy, custom software and app development, and technology in Coeur d'Alene, from Jeff Pelton of Appropos.";

const POSTS_DIR = path.join(process.cwd(), "src/content/blog");

export const TITLE_MAX = 60;
const TITLE_SUFFIX = ` | ${SITE_NAME}`;
const DESCRIPTION_MIN = 120;
const DESCRIPTION_MAX = 170;
const FAQ_MIN = 3;
const FAQ_MAX = 6;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type FaqItem = { q: string; a: string };

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  publishDate: string; // YYYY-MM-DD
  updatedDate?: string; // YYYY-MM-DD, set only on a material revision
  topics: string[];
  faq: FaqItem[];
  draft: boolean;
  heroAlt?: string;
};

export type Post = PostMeta & { content: ReactElement };

class PostError extends Error {
  constructor(file: string, message: string) {
    super(`Blog post src/content/blog/${file}: ${message}`);
  }
}

// YAML may hand back a date as a Date or a string; either way it must be a real
// calendar date in YYYY-MM-DD form.
function toDate(file: string, field: string, value: unknown): string {
  const s = value instanceof Date ? value.toISOString().slice(0, 10) : value;
  if (typeof s !== "string" || !DATE_RE.test(s) || Number.isNaN(Date.parse(`${s}T00:00:00Z`))) {
    throw new PostError(file, `\`${field}\` must be a date in YYYY-MM-DD form (got ${JSON.stringify(value)})`);
  }
  if (new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) !== s) {
    throw new PostError(file, `\`${field}\` is not a real date: ${s}`);
  }
  return s;
}

function requireString(file: string, field: string, value: unknown): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new PostError(file, `\`${field}\` is required and must be a non-empty string`);
  }
  return value.trim();
}

const KNOWN_FIELDS = new Set(["title", "description", "publishDate", "updatedDate", "topics", "faq", "draft", "heroAlt"]);

function validate(file: string, slug: string, fm: Record<string, unknown>): PostMeta {
  if (!SLUG_RE.test(slug)) {
    throw new PostError(file, "the file name (the slug) must be lowercase kebab-case");
  }
  for (const key of Object.keys(fm)) {
    if (!KNOWN_FIELDS.has(key)) throw new PostError(file, `unknown frontmatter field \`${key}\``);
  }

  const title = requireString(file, "title", fm.title);
  if (title.length > TITLE_MAX) {
    throw new PostError(file, `\`title\` is ${title.length} characters; the limit is ${TITLE_MAX}`);
  }

  const description = requireString(file, "description", fm.description);
  if (description.length < DESCRIPTION_MIN || description.length > DESCRIPTION_MAX) {
    throw new PostError(
      file,
      `\`description\` is ${description.length} characters; write a standalone answer of ${DESCRIPTION_MIN}–${DESCRIPTION_MAX}`,
    );
  }

  const publishDate = toDate(file, "publishDate", fm.publishDate);
  const updatedDate = fm.updatedDate == null ? undefined : toDate(file, "updatedDate", fm.updatedDate);
  if (updatedDate && updatedDate <= publishDate) {
    throw new PostError(file, "`updatedDate` must be after `publishDate`");
  }

  const topics = fm.topics;
  if (!Array.isArray(topics) || topics.length < 1 || topics.length > 2) {
    throw new PostError(file, "`topics` must list 1–2 topic slugs");
  }
  for (const t of topics) {
    if (typeof t !== "string" || !getTopic(t)) {
      throw new PostError(
        file,
        `unknown topic ${JSON.stringify(t)}; use one of ${BLOG_TOPICS.map((x) => x.slug).join(", ")} (src/lib/blog-topics.ts)`,
      );
    }
  }
  if (new Set(topics).size !== topics.length) throw new PostError(file, "`topics` lists a topic twice");

  const faq = fm.faq;
  if (!Array.isArray(faq) || faq.length < FAQ_MIN || faq.length > FAQ_MAX) {
    throw new PostError(file, `\`faq\` must have ${FAQ_MIN}–${FAQ_MAX} entries`);
  }
  const faqItems = faq.map((item, i): FaqItem => {
    if (typeof item !== "object" || item === null) throw new PostError(file, `\`faq[${i}]\` must be {q, a}`);
    const { q, a } = item as Record<string, unknown>;
    return { q: requireString(file, `faq[${i}].q`, q), a: requireString(file, `faq[${i}].a`, a) };
  });
  if (new Set(faqItems.map((item) => item.q.toLowerCase())).size !== faqItems.length) {
    throw new PostError(file, "`faq` asks the same question twice");
  }

  if (fm.draft != null && typeof fm.draft !== "boolean") throw new PostError(file, "`draft` must be true or false");
  const heroAlt = fm.heroAlt == null ? undefined : requireString(file, "heroAlt", fm.heroAlt);

  return {
    slug,
    title,
    description,
    publishDate,
    updatedDate,
    topics: topics as string[],
    faq: faqItems,
    draft: fm.draft === true,
    heroAlt,
  };
}

async function loadPost(file: string): Promise<Post> {
  const slug = file.replace(/\.mdx$/, "");
  const source = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
  let compiled;
  try {
    compiled = await compileMDX<Record<string, unknown>>({
      source,
      // remark-gfm: tables (Rule 3 of the SEO standard: comparisons as tables).
      // rehypeHeadingIds: unique anchor ids on the body's H2/H3s.
      options: {
        parseFrontmatter: true,
        mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeHeadingIds] },
      },
      components: MDX_COMPONENTS,
    });
  } catch (err) {
    throw new PostError(file, `MDX failed to compile: ${err instanceof Error ? err.message : String(err)}`);
  }
  return { ...validate(file, slug, compiled.frontmatter), content: compiled.content };
}

// The build date (UTC). A post whose publishDate is after it isn't published yet.
export function buildDate(): string {
  return new Date().toISOString().slice(0, 10);
}

let allPosts: Promise<Post[]> | undefined;

// Every post on disk, validated, newest first. Memoized per build worker. Under
// `next dev` the posts are re-read on every call: the dev server doesn't reload this
// module when an .mdx file changes, so a cache would serve the old text until a restart.
export function getAllPosts(): Promise<Post[]> {
  if (process.env.NODE_ENV !== "production") return readAllPosts();
  allPosts ??= readAllPosts();
  return allPosts;
}

async function readAllPosts(): Promise<Post[]> {
  const files = fs.existsSync(POSTS_DIR) ? fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx")) : [];
  const posts = await Promise.all(files.map(loadPost));
  const titles = new Map<string, string>();
  for (const p of posts) {
    const key = p.title.toLowerCase();
    if (titles.has(key)) {
      throw new PostError(`${p.slug}.mdx`, `title duplicates ${titles.get(key)}.mdx: titles must be unique`);
    }
    titles.set(key, p.slug);
  }
  return posts.sort((a, b) => b.publishDate.localeCompare(a.publishDate) || a.slug.localeCompare(b.slug));
}

export function isPublished(post: PostMeta, today = buildDate()): boolean {
  return !post.draft && post.publishDate <= today;
}

// The posts that exist on the site: not drafts, not future-dated. Newest first.
export async function getPublishedPosts(): Promise<Post[]> {
  const today = buildDate();
  return (await getAllPosts()).filter((p) => isPublished(p, today));
}

export async function getPost(slug: string): Promise<Post | undefined> {
  return (await getPublishedPosts()).find((p) => p.slug === slug);
}

// A slug no post can have: SLUG_RE rejects the underscore.
export const NO_POST_SLUG = "_none";

// generateStaticParams for the /blog/[slug] routes. With `output: 'export'`, Next fails the
// build when a dynamic route returns no params, so while nothing is published (every
// post a draft or future-dated) the routes get one placeholder that renders a 404.
export async function postStaticParams(): Promise<{ slug: string }[]> {
  const posts = await getPublishedPosts();
  return posts.length > 0 ? posts.map((p) => ({ slug: p.slug })) : [{ slug: NO_POST_SLUG }];
}

export async function getTopicPosts(topic: string): Promise<Post[]> {
  return (await getPublishedPosts()).filter((p) => p.topics.includes(topic));
}

// Up to `limit` other posts: same topic first (newest first), then the newest others.
export async function getRelatedPosts(post: PostMeta, limit = 3): Promise<Post[]> {
  const others = (await getPublishedPosts()).filter((p) => p.slug !== post.slug);
  const sameTopic = others.filter((p) => p.topics.some((t) => post.topics.includes(t)));
  const rest = others.filter((p) => !sameTopic.includes(p));
  return [...sameTopic, ...rest].slice(0, limit);
}

export function postPath(slug: string): string {
  return `/blog/${slug}/`;
}

export function postLastModified(post: PostMeta): string {
  return post.updatedDate ?? post.publishDate;
}

// The newest date among these posts, or undefined if there are none.
export function newestDate(posts: PostMeta[]): string | undefined {
  return posts.map(postLastModified).sort().at(-1);
}

// The <title> for a post: the template's " | Appropos" when it fits in TITLE_MAX
// characters, otherwise the bare title (the SEO standard drops the suffix on long titles).
export function postTitle(title: string): string | { absolute: string } {
  return title.length + TITLE_SUFFIX.length <= TITLE_MAX ? title : { absolute: title };
}

// "December 6, 2026" for a YYYY-MM-DD date, independent of the build machine's timezone.
export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

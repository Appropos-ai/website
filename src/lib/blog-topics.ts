import { LOCAL_PATH } from "@/lib/site";

// The blog's topic registry: the only taxonomy. Each topic gets a hub page at
// /blog/topics/<slug>/, and this order is the order hubs appear in on the blog index,
// on posts and in the footer. A post's `topics` frontmatter must use these slugs, and
// the build fails on any other value (src/lib/blog.ts).
//
// `intro` is the hub's answer-first opening paragraph: true, plain, no claims about
// clients or results (docs/content-guide.md).

export type BlogTopic = {
  slug: string;
  name: string;
  // The hub's <title> and H1. Keep it ≤ 49 characters so " | Appropos" still fits in 60.
  title: string;
  // One-line summary: the hub's meta description and the line under its name on the
  // blog index. A standalone ~150-character answer.
  description: string;
  intro: string;
  // Optional sentence under the intro linking a related hand-written page.
  seeAlso?: { text: string; linkText: string; path: string };
};

export const BLOG_TOPICS: readonly BlogTopic[] = [
  {
    slug: "ai-agents",
    name: "AI agents & orchestration",
    title: "AI agents and orchestration",
    description:
      "What AI agents are, how they call tools and data to finish real tasks, and how a business decides where one is worth building and running.",
    intro:
      "An AI agent is software that uses a large language model to decide its own next step: it reads a goal, calls tools such as a search, a database or an email inbox, checks the result and keeps going until the task is done or it needs a person. Orchestration is the plumbing around that loop: which model handles which step, what the agent is allowed to touch, and how its work is logged and reviewed. The posts here explain how agents work and where they help a business.",
  },
  {
    slug: "ai-future",
    name: "AI strategy & the road to superintelligence",
    title: "AI strategy and the road to superintelligence",
    description:
      "Where AI is heading, what superintelligence would mean, and how a small or mid-size business plans for fast-changing AI without betting the company.",
    intro:
      "AI strategy is the set of decisions a business makes about which work to hand to AI, which tools to trust, and how to keep up as models improve every few months. Superintelligence means AI that is better than the best people at nearly every intellectual task, and the companies building frontier models say they are working toward it. The posts here look at where the technology is going, what is known and what is guesswork, and what it means for a business planning the next few years.",
  },
  {
    slug: "software-development",
    name: "Software development",
    title: "Custom software development",
    description:
      "How custom software gets planned, built and maintained, what it costs to own, and how to choose and work with a development partner.",
    intro:
      "Custom software development is designing, building and maintaining software for one organization's own needs, rather than buying a product off the shelf. Most of the cost and risk sits outside the code itself: deciding what to build, keeping the scope honest, and owning the result after launch. The posts here cover how projects are planned and run, how to evaluate a developer, and when custom software is the right call.",
  },
  {
    slug: "app-development",
    name: "Web & mobile apps",
    title: "Web and mobile app development",
    description:
      "How web and mobile apps get built: native vs cross-platform, web apps vs app-store apps, and what goes into shipping and running an app.",
    intro:
      "App development covers web apps that run in a browser and mobile apps installed from the Apple App Store or Google Play. The first decisions shape everything after them: web or app store, native or cross-platform, and what has to work offline. The posts here explain those trade-offs, what an app needs besides its screens (accounts, data, hosting, updates), and how to get from an idea to something people use.",
  },
  {
    slug: "coeur-dalene-tech",
    name: "Technology & business in Coeur d'Alene",
    title: "Technology and business in Coeur d'Alene",
    description:
      "Technology, AI and software for businesses in Coeur d'Alene and North Idaho: local context, resources and practical questions, with sources.",
    intro:
      "This hub covers technology and business in Coeur d'Alene and the rest of North Idaho, where Appropos is based. Its posts deal with questions local owners actually face, such as hiring tech help, adopting AI and finding local resources, and cite public sources for every local fact. There are no city-swapped pages here; each post has to have something specific to say about the area.",
    seeAlso: {
      text: "For what Appropos builds for local businesses and how to work with it, see",
      linkText: "AI and software development in Coeur d'Alene",
      path: LOCAL_PATH,
    },
  },
];

export function getTopic(slug: string): BlogTopic | undefined {
  return BLOG_TOPICS.find((t) => t.slug === slug);
}

export function topicPath(slug: string): string {
  return `/blog/topics/${slug}/`;
}

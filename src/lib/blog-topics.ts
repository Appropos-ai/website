import { AI_COST_ESTIMATOR_PATH, EVENTS_PATH, LOCAL_PATH } from "@/lib/paths";

// The blog's topic registry: the only taxonomy. Each topic gets a hub page at
// /blog/topics/<slug>/, and this order is the order hubs appear in on the blog index
// and on posts. A post's `topics` frontmatter must use these slugs, and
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
  // Optional sentences under the intro, each linking a related hand-written page.
  seeAlso?: readonly { text: string; linkText: string; path: string }[];
};

const TOPICS = [
  {
    slug: "ai-agents",
    name: "AI agents & orchestration",
    title: "AI agents and orchestration",
    description:
      "What AI agents are, how they call tools through MCP, and how personas, harnesses and multi-agent orchestration turn a model into reliable work.",
    intro:
      "An AI agent is software that uses a large language model to decide its own next step: it reads a goal, calls tools such as a search, a database or an email inbox, checks the result and keeps going until the task is done or it needs a person. Orchestration is the plumbing around that loop: the harness that runs the agent (Claude Code or an agent SDK, for example), the tools it can reach through MCP, the persona and instructions it works under, and how several agents split up and hand off work. The posts here explain how agents work and where they help a business.",
  },
  {
    slug: "ai-models",
    name: "AI models & tools",
    title: "AI models and tools",
    description:
      "What ChatGPT, Claude, Gemini, Copilot and other AI tools are, what they cost, how to use them at work, and how they compare, from vendors' own facts.",
    intro:
      "AI tools such as ChatGPT, Claude, Gemini and Microsoft Copilot are apps built on large language models, the AI models that read and write text, and many offer a free version alongside paid plans. They differ in what they are good at, what they cost, what they do with your data and how they fit the software a business already uses, and vendors change their plans and features often. The posts here explain what each major tool and model is, how to use it for everyday business work, and how they compare, using each vendor's own published pricing, limits and features, saying where each is the better fit and dating every check. They also cover new model releases, open models you can run yourself, and where the technology is heading, including superintelligence, keeping what is known separate from guesswork.",
    seeAlso: [
      {
        text: "To estimate what these business plans would cost your team, from each vendor's published prices, try",
        linkText: "the free AI cost estimator",
        path: AI_COST_ESTIMATOR_PATH,
      },
    ],
  },
  {
    slug: "ai-automation",
    name: "AI workflows & automation",
    title: "AI workflows and automation",
    description:
      "How to design and build AI-automated workflows: which steps to hand to a model, where a person stays in the loop, and keeping them reliable and affordable.",
    intro:
      "An AI-automated workflow is a fixed series of steps, such as reading an email, sorting it and drafting a reply, in which a language model handles the steps that need judgment over text. Unlike an agent, the workflow does not choose its own path, which makes it easier to test and predict. The posts here cover how to design one, where a person should approve the output, and how to keep it reliable and its running costs in check.",
  },
  {
    slug: "software-development",
    name: "Building software with AI",
    title: "Building software with AI",
    description:
      "How software gets built, maintained and deployed with AI coding tools, what it costs to own, and the cloud architecture behind AI-powered apps.",
    intro:
      "Building software with AI means using AI coding tools to plan, write, test and maintain software, and building products that call AI models themselves. The tools change how fast code gets written, but most of the cost and risk still sits outside the code: deciding what to build, reviewing what the AI produced, deploying it and owning it after launch. The posts here cover creating, maintaining and deploying software with AI, and the cloud architecture that AI-powered software runs on.",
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
    slug: "ai-content",
    name: "AI content & media",
    title: "AI content and media",
    description:
      "Creating images, video and other marketing assets with AI: video generation and editing, keeping it on-brand, and posting it to social media.",
    intro:
      "AI content production is using generative AI tools to create and edit marketing assets: images, graphics, short videos, voice-overs and the posts that carry them. The tools can draft an asset in minutes, but a person still has to check it is accurate, on-brand and cleared to use. The posts here cover creating assets with AI, generating and editing video, and planning and posting the results on social media.",
  },
  {
    slug: "ai-growth",
    name: "AI growth marketing",
    title: "AI growth marketing",
    description:
      "Using AI to run ads, write content, generate leads and get found in search and AI answers: SEO and AEO (answer engine optimization) explained.",
    intro:
      "AI growth marketing is using AI tools to run the work that brings in customers: paid ads, content writing, lead generation, and search engine optimization (SEO) along with answer engine optimization (AEO), which is getting a business named in AI answers from ChatGPT, Google and others. AI speeds up drafting and testing, but the strategy and the facts still need a person. The posts here explain how each channel works and where AI helps.",
  },
  {
    slug: "ai-small-business",
    name: "AI for small businesses",
    title: "AI for small businesses",
    description:
      "Practical AI for local small businesses, one industry at a time: real tasks, the software each trade already uses, and what not to hand to AI.",
    intro:
      "AI for a small business is mostly about the tasks an owner already does every week, such as answering the phone, booking appointments, replying to reviews and posting to social media, and often starts with AI features in software the business already pays for. Each post here takes one kind of local business, names its real tasks and the systems it typically runs, and walks through one workflow worth setting up and what to keep in human hands. Posts that apply to every small business, such as what AI costs and where to start, are here too.",
    seeAlso: [
      {
        text: "To estimate what ChatGPT, Claude or Copilot business plans would cost your team each month, try",
        linkText: "the free AI cost estimator",
        path: AI_COST_ESTIMATOR_PATH,
      },
    ],
  },
  {
    slug: "coeur-dalene-tech",
    name: "Coeur d'Alene / North Idaho tech",
    title: "Technology and business in Coeur d'Alene",
    description:
      "Technology, AI and software for businesses in Coeur d'Alene and North Idaho: local context, resources and practical questions, with sources.",
    intro:
      "This hub covers technology and business in Coeur d'Alene and the rest of North Idaho, where Appropos is based. Its posts deal with questions local owners actually face, such as hiring tech help, adopting AI and finding local resources, and cite public sources for every local fact. There are no city-swapped pages here; each post has to have something specific to say about the area.",
    seeAlso: [
      {
        text: "For what Appropos builds for local businesses and how to work with it, see",
        linkText: "AI and software development in Coeur d'Alene",
        path: LOCAL_PATH,
      },
      {
        text: "For meetups, workshops and other AI and tech events around Coeur d'Alene and Spokane, see",
        linkText: "the local AI and tech events calendar",
        path: EVENTS_PATH,
      },
    ],
  },
] as const satisfies readonly BlogTopic[];

// A hub slug. Other data that names hubs (the homepage service groups in
// src/lib/services.ts) is typed by it, so a misspelt or removed hub fails the build.
export type TopicSlug = (typeof TOPICS)[number]["slug"];

export const BLOG_TOPICS: readonly BlogTopic[] = TOPICS;

export function getTopic(slug: string): BlogTopic | undefined {
  return BLOG_TOPICS.find((t) => t.slug === slug);
}

export function topicPath(slug: string): string {
  return `/blog/topics/${slug}/`;
}

import type { Metadata } from "next";
import Link from "next/link";
import { Bot, Code2, Megaphone, Plug } from "lucide-react";
import { BlogShell, Breadcrumbs, Faq, JsonLd, PostCta, PostList } from "@/components/blog";
import { getTopicPosts } from "@/lib/blog";
import { getTopic, topicPath } from "@/lib/blog-topics";
import { BUSINESS, EVENTS_PATH, LOCAL_PATH, localPageJsonLd, SERVICE_AREA, shareMetadata, SITE_NAME, STATE_NAMES } from "@/lib/site";
import { cardPath } from "@/lib/share-card";

// The one local page: it owns "AI / software developer in Coeur d'Alene" searches.
// Nearby towns are named here, never given pages of their own. Facts only: a
// service-area business (no street address), founder Jeff Pelton, the services on the
// home page. No clients, prices, timelines or stats (docs/content-guide.md).
const title = "AI & Software Development in Coeur d'Alene, ID";
const description =
  "Appropos is an AI and software studio in Coeur d'Alene, Idaho, building AI agents, automation, web and mobile apps and integrations for North Idaho businesses.";
const LOCAL_TOPIC = "coeur-dalene-tech";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "./" },
  ...shareMetadata({
    title: `${title} | ${SITE_NAME}`,
    description,
    imageAlt: `${title}: ${SITE_NAME}`,
    image: cardPath(LOCAL_PATH),
  }),
};

// "Coeur d'Alene, Post Falls, Hayden and Sandpoint in Idaho, and Spokane in Washington":
// one group per state, in SERVICE_AREA order, so any edit to the list still reads right.
// en-GB lists have no serial comma, matching the site's copy; a comma separates the groups.
const and = new Intl.ListFormat("en-GB", { style: "long", type: "conjunction" });
const stateGroups = [...new Set(SERVICE_AREA.map((c) => c.region))].map(
  (region) => `${and.format(SERVICE_AREA.filter((c) => c.region === region).map((c) => c.name))} in ${STATE_NAMES[region]}`,
);
const serviceArea =
  stateGroups.length > 1 ? `${stateGroups.slice(0, -1).join(", ")}, and ${stateGroups.at(-1)}` : stateGroups[0];

// A local summary of the home page's three service groups (src/lib/services.ts), split
// by what a local business usually asks for. Keep it covering every group there.
const services = [
  {
    icon: Bot,
    name: "AI agents and automation",
    text: "Chat assistants and AI agents for support, sales and internal operations, grounded in your own data, and automations that take over repetitive work such as triage, data entry, reporting and approvals in the tools your team already uses.",
  },
  {
    icon: Code2,
    name: "Web and mobile apps",
    text: "Custom web applications, and native or cross-platform mobile apps for iOS and Android, built for the way your business already works and maintained after launch.",
  },
  {
    icon: Plug,
    name: "Integrations and APIs",
    text: "APIs and data pipelines that connect your systems, so an AI agent or a new app can read and update the records you already keep, plus cloud hosting and deployment to run it.",
  },
  {
    icon: Megaphone,
    name: "AI marketing and growth",
    text: "Marketing produced with AI tools and reviewed by a person: images and short videos, social media posts, paid ad campaigns, SEO and AEO, content writing, and lead capture that routes inquiries to your team.",
  },
];

const steps = [
  {
    name: "Intro call",
    text: "A 30-minute video call, or a meeting in person around Coeur d'Alene, about what you want to build and whether AI fits it.",
  },
  {
    name: "Scope",
    text: "Agree on what the first version does, what it connects to and what it leaves out, before any building starts.",
  },
  {
    name: "Build",
    text: `${BUSINESS.founder.name} builds it and keeps you informed as it comes together, with transparent communication throughout.`,
  },
  {
    name: "Support",
    text: "After launch, Appropos keeps supporting the software: fixes, updates and changes as the business around it changes.",
  },
];

const faq = [
  {
    q: "Can we meet in person?",
    a: "Yes. Appropos meets clients in person around Coeur d'Alene and the Inland Northwest, and works over video with clients anywhere else.",
  },
  {
    q: "Who will I work with?",
    a: `You work with ${BUSINESS.founder.name}, the founder of ${SITE_NAME}, directly, from the first call through launch and support.`,
  },
  {
    q: "Do you support software after it launches?",
    a: "Yes. Post-launch support is part of how Appropos works: fixing problems, keeping the software up to date and changing it as your needs change.",
  },
  {
    q: "Does Appropos have an office I can visit?",
    a: "No. Appropos is a service-area business based in Coeur d'Alene, Idaho, with no public office or street address. Local meetings happen in person around the area, and anything else over video.",
  },
];

const linkClass = "text-primary hover:underline";

export default async function CoeurDalenePage() {
  const topic = getTopic(LOCAL_TOPIC);
  const posts = await getTopicPosts(LOCAL_TOPIC);
  return (
    <BlogShell size="md">
      <JsonLd nodes={localPageJsonLd({ name: `${title} | ${SITE_NAME}`, description })} />
      <Breadcrumbs crumbs={[{ name: "Home", path: "/" }, { name: "Coeur d'Alene", path: LOCAL_PATH }]} />

      <header className="mb-12 max-w-3xl">
        <h1 className="mb-6 text-4xl font-bold leading-tight sm:text-5xl">
          AI &amp; software development in <span className="gradient-text">Coeur d&apos;Alene, Idaho</span>
        </h1>
        <p className="rounded-2xl border border-border bg-card p-6 text-lg leading-relaxed text-foreground-secondary">
          <strong className="text-foreground">In short:</strong> {SITE_NAME} is {BUSINESS.founder.name}&apos;s AI
          and software studio, based in Coeur d&apos;Alene, Idaho. It builds AI agents, automations, custom web and
          mobile apps, and the integrations that connect them to the systems a business already runs. Local clients
          can meet in person; everyone else works with Appropos over video.
        </p>
      </header>

      <section aria-labelledby="local-services" className="mb-14">
        <h2 id="local-services" className="mb-6 text-2xl font-bold md:text-3xl">
          What does Appropos build for Coeur d&apos;Alene businesses?
        </h2>
        <ul className="space-y-4">
          {services.map((s) => (
            <li key={s.name} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-secondary/10">
                <s.icon className="h-6 w-6 text-secondary" aria-hidden="true" />
              </div>
              <div>
                <h3 className="mb-2 text-lg font-semibold">{s.name}</h3>
                <p className="leading-relaxed text-foreground-secondary">{s.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-foreground-secondary">
          The full list is on the <Link href="/#services" className={linkClass}>services section</Link> of the home
          page.
        </p>
      </section>

      <section aria-labelledby="how-it-works" className="mb-14">
        <h2 id="how-it-works" className="mb-6 text-2xl font-bold md:text-3xl">
          How does a project with Appropos work?
        </h2>
        <ol className="space-y-4">
          {steps.map((step, i) => (
            <li key={step.name} className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10 font-semibold text-primary"
              >
                {i + 1}
              </span>
              <p className="pt-1 leading-relaxed text-foreground-secondary">
                <strong className="text-foreground">{step.name}.</strong> {step.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="service-area" className="mb-14">
        <h2 id="service-area" className="mb-4 text-2xl font-bold md:text-3xl">
          Do you work with businesses outside Coeur d&apos;Alene?
        </h2>
        <p className="text-lg leading-relaxed text-foreground-secondary">
          Yes: Appropos meets clients in person in {serviceArea}, and works remotely with businesses anywhere else.
        </p>
      </section>

      <section aria-labelledby="local-events" className="mb-14">
        <h2 id="local-events" className="mb-4 text-2xl font-bold md:text-3xl">
          Where can I find AI and tech events near Coeur d&apos;Alene?
        </h2>
        <p className="text-lg leading-relaxed text-foreground-secondary">
          The <Link href={EVENTS_PATH} className={linkClass}>AI and tech events calendar</Link> lists upcoming
          meetups, workshops and talks in Coeur d&apos;Alene, North Idaho and Spokane, plus the groups that meet
          regularly, each linked to its organizer&apos;s own page.
        </p>
      </section>

      {topic && posts.length > 0 && (
        <section aria-labelledby="local-posts" className="mb-14">
          <h2 id="local-posts" className="mb-4 text-2xl font-bold md:text-3xl">
            What has Appropos written about tech in Coeur d&apos;Alene?
          </h2>
          <p className="mb-6 text-foreground-secondary">
            The <Link href={topicPath(topic.slug)} className={linkClass}>{topic.name}</Link> topic on the blog covers
            local questions with public sources, such as where a business can get help with AI.
          </p>
          <PostList posts={posts} headingLevel="h3" />
        </section>
      )}

      <Faq items={faq} />
      <PostCta />
    </BlogShell>
  );
}

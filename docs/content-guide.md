# Content guide: appropos.ai

The project-specific rules for public content on appropos.ai: blog posts, topic hubs and
marketing copy. It is the companion doc (Part D) to the shared standard,
**`~/aws-jeffshouse/guides/seo-aeo-content.md`** (agents load it through the
`seo-aeo-content` skill). Read that guide's **Part A** before writing anything. This file only
adds what is specific to Appropos and doesn't repeat the standard.

To write a post, run **`/blog-post`** (`.claude/commands/blog-post.md`). It walks through
this guide, the question bank and the Part A checklist.

## What we cover

The areas Appropos specializes in: the single source of truth for what the blog and the
marketing copy cover (Jeff Pelton, 2026-12-07). Areas are added or removed only with Jeff's
say-so; record any change here, in the topic registry (`src/lib/blog-topics.ts`) and, for a
service, in `src/lib/services.ts`. One hub per area: sub-topics are posts, not pages.

| Area (hub name) | Sub-topics | Hub slug | Homepage service group |
|---|---|---|---|
| AI agents & orchestration | agent personas, multi-agent orchestration, AI harnesses (e.g. Claude Code, agent SDKs), MCP and tool use | `ai-agents` | AI agents & automation |
| AI models & tools | what each major AI tool is and what it costs (ChatGPT, Claude, Gemini, Microsoft Copilot, Perplexity and others), using them for business work, head-to-head comparisons, open and local models, agent tools (e.g. Claude Code, custom GPTs, Claude Projects), new model releases, choosing a model, where AI is heading (incl. superintelligence) | `ai-models` | AI agents & automation |
| AI workflows & automation | designing and building AI-automated workflows, human-in-the-loop, reliability and cost | `ai-automation` | AI agents & automation |
| Building software with AI | creating software with AI, maintaining it, deploying it, cloud architecture for AI-powered software | `software-development` | Software & cloud |
| Web & mobile apps | web apps vs app-store apps, native vs cross-platform, shipping and running an app | `app-development` | Software & cloud |
| AI content & media | creating assets with AI, video generation, video editing, social media posting | `ai-content` | AI marketing & growth |
| AI growth marketing | running ads, SEO and AEO (search and answer-engine optimization), content writing, lead generation | `ai-growth` | AI marketing & growth |
| AI for small businesses | practical AI for one kind of local business per post, plus cross-industry small-business questions (see **Small-business industry posts**) | `ai-small-business` | none (draws on all three) |
| Coeur d'Alene / North Idaho tech | local technology and business questions with real local substance (see **Local topics**) | `coeur-dalene-tech` | none (see `/coeur-dalene/`) |

The homepage groups and their cards (`src/lib/services.ts`):

- **AI agents & automation:** AI orchestration, AI assistants & agents, intelligent automation.
- **Software & cloud:** web development, mobile apps, API development, cloud architecture &
  deployment, software maintenance & support, data engineering.
- **AI marketing & growth:** AI content & video production, social media management, paid
  ads, SEO & AEO, content writing, lead generation. **Appropos delivers these for clients**
  (Jeff, 2026-12-07), so they are services, not just topics.

The registry is the source for hub slugs and names: hub pages, the blog nav, the JSON-LD
`knowsAbout` and the homepage hub links all read it, so nothing else hard-codes a hub list.
`ai-future` was folded into `ai-models` (it never had a post, so it has no redirect).

## Audience (reader 1)

- **Owners and operators of small and mid-size businesses**, in North Idaho and remotely,
  deciding whether and how to use AI agents, or whether to commission custom software or an
  app. Not technical. They want to know: will this help my business, what does it cost to own,
  and what's the catch?
- **Technical leads** evaluating a development partner. They want precise terms used
  correctly and honest trade-offs.
- **Businesses buying marketing and growth help**: owners and marketing leads deciding
  whether to use AI for content, video, social media, ads, SEO/AEO or lead generation, or to
  hire someone to run it. They want to know what the work involves, what AI does well and
  badly in it, and how to judge the results.

Write for the first group and stay correct for the second. Use the vocabulary correctly: an
**AI agent** chooses its own steps and calls tools; a **workflow** or **automation** runs
fixed steps (possibly with an LLM inside); a **chatbot** answers. Don't call every automation
an agent. Explain "LLM", "API" and "MCP" on first use. The glossary (`/glossary/`) uses this
vocabulary too: keep its definitions and the posts in step.

## Facts: where they come from

- **About Appropos:** only what's on the live site and in `src/lib/site.ts`. Appropos is Jeff
  Pelton's AI agent and software studio in Coeur d'Alene, Idaho, building AI agents,
  automations, custom web and mobile apps, and AI-assisted marketing, locally and remotely.
  The services are the ones listed in `src/lib/services.ts` (rendered by
  `src/components/sections/Services.tsx`). Nothing else: no team size, years in
  business, client counts, tech partnerships or certifications.
- **No invented clients, quotes, testimonials or figures. No case studies until there are
  real ones** that the client has agreed to. A worked example says it is one ("Here is a
  worked example, not a client story: …").
- **No prices.** There is no pricing page, so don't put dollar figures for Appropos work in
  any post.
- **Outside facts** come only from public, linkable sources, cited inline with a link to the
  primary source (Rule 5): the vendor's own docs, a government statistic, the organization's
  own page. Prefer primary sources over news coverage of them. Give the date for anything that
  changes (a survey period, a catalog term).
- **Claims about AI vendors and models** need a source from that vendor. The field moves
  monthly: date what you say ("as of December 2026") and don't predict.
- **Tool and model facts (`ai-models`).** Any post that states a fact about an AI tool or
  model (pricing, plan names, usage limits, features, context window, benchmark,
  availability) takes it only from the vendor's own pages: its pricing or plans page, docs or
  release notes, not a news story, leaderboard summary or reseller page. The post carries a
  visible "Checked on <date>" line near the top, and is re-checked when the vendor changes its
  plans or pricing: bump `updatedDate` and the "Checked on" line together, and only after the
  facts are re-checked. Name the vendor with the product (Microsoft Copilot, Nous Research
  Hermes, Microsoft Muse), since several tool names are shared or ambiguous. Be fair: say what
  each tool is better at, including where a competitor beats the one you'd pick (the
  standard's Rule 1 and its comparison-page rules in "Page types that get cited").
- **AI plan prices** (ChatGPT Business, Claude Team, Microsoft 365 Copilot Business and any
  plan added later) live in one place, `src/content/ai-pricing.json`, the source of truth for
  the AI cost estimator and for posts. A post that quotes one of those prices uses the figure
  and `checkedOn` date there; if the vendor's page now says something else, update the data
  file (see "Free tools") in the same change rather than writing a different number.
- **Marketing-services posts (`ai-content`, `ai-growth`)** may say Appropos delivers that work
  and link `/#ai-marketing-growth`, but never invent results, clients, campaign or ad
  performance figures, rankings or follower counts.
- **Superintelligence and AI-future posts** (now in `ai-models`) separate what is known (published research, what
  labs have stated) from opinion, and label opinion as such. No hype, no doom.
- **The author bio** (`src/app/about/jeff-pelton/`) holds only what Jeff has confirmed. Don't
  add credentials, history or claims to it, or to a byline, without his say-so.

## Small-business industry posts

The `ai-small-business` hub answers owners of local small businesses wondering how AI fits
their kind of business: one industry per post, worded as the owner would ask ("How can a
restaurant use AI?"), plus cross-industry questions (AI receptionists, review replies,
booking and reminders, what AI costs, where to start). A run of "AI for <industry>" pages is
exactly what the standard calls **scaled content abuse** when the pages are interchangeable,
so every industry post must:

- **Be specific to its industry.** Name that industry's real tasks (a salon's no-shows,
  rebooking and rebook reminders; a restaurant's phone orders, menu costing, reviews and
  staffing).
- **Name the software that industry already runs.** Name the booking, POS or field-service
  systems it typically uses, and say whether they offer AI features, sourced from the vendor's
  own pages.
- **Give one concrete workflow** a business could set up, and say what *not* to hand to AI.
- **Cite a source for any statistic.** No figures without one.
- **Use no invented local businesses or examples.** Present a hypothetical clearly as one
  ("Take a four-chair salon…").
- **Pass the uniqueness test.** If swapping the industry name leaves the post mostly true, it
  fails: rewrite it or drop it (mark the bank row `skip` with the reason).
- **Keep the local angle real.** Mention Coeur d'Alene / North Idaho only when there is
  something local to say (seasonality, tourism, a local resource). Never city-swap.
- **Link the hub, not industry landing pages.** There are no per-industry landing pages; the
  hub page lists the posts.
- **Follow the scheduled rotation.** About one post in three comes from this hub until each
  starting industry in the bank has a post (`/blog-post` applies it when picking a question).

## Local topics

Posts in the `coeur-dalene-tech` topic must have **genuine local substance**: named local
organizations, places and public sources (North Idaho College, the North Idaho SBDC, city or
county data). Never write a post that would read the same with another city's name swapped in,
and never make per-city pages (scaled content abuse under the standard). If public sources
are too thin to answer a local question honestly, mark the bank row `skip` with the reason and
pick another. The Coeur d'Alene page (below) covers what Appropos does locally; don't
duplicate it in a post.

### The Coeur d'Alene page

`/coeur-dalene/` (`src/app/coeur-dalene/page.tsx`) is the **one** page that owns local
searches such as "software developer Coeur d'Alene" or "AI consultant North Idaho". It holds:

- an **In short** answer: who Appropos is, what it builds, that it's based in Coeur d'Alene and
  meets locally;
- the services as they apply to local businesses (AI agents and automation, web and mobile
  apps, integrations), worded from `src/lib/services.ts`;
- how a project works (intro call → scope → build → support), with **no timelines or prices**;
- the service area as **one sentence**, built from `SERVICE_AREA` in `src/lib/site.ts`. The
  same list is the Organization's `areaServed` in the JSON-LD, so edit it there only (a town
  in a new state also needs that state in `STATE_NAMES`);
- a link to the `coeur-dalene-tech` hub and its posts (the section is left out while the topic
  has no published posts), a 3–6 item FAQ, and the one CTA.

Rules: nearby towns (Post Falls, Hayden, Sandpoint, Spokane) are named on this page and **never
get pages of their own**. It is a service-area business: no street address, ratings, prices,
client names, "trusted by local businesses" or stats. Its facts are only the ones under
**Facts** above plus what Jeff has confirmed: based in Coeur d'Alene with no public office,
meets in person around the Inland Northwest, founder-led, post-launch support. New FAQ
questions come from the bank's `coeur-dalene-tech` table and mustn't repeat an H2 or the FAQ of
a local post.

## Entities with their own page

Link the first mention of these, once per post:

| Entity | Link |
|---|---|
| Appropos services | `/#services` (a group: `/#ai-agents-automation`, `/#software-cloud`, `/#ai-marketing-growth`) |
| Appropos in Coeur d'Alene (working with Appropos locally) | `/coeur-dalene/` |
| Booking a call | `/book/` (the CTA only) |
| Jeff Pelton | `/about/jeff-pelton/` (the byline does this already) |
| A blog topic | `/blog/topics/<topic>/` |
| Another post | `/blog/<slug>/` |
| An AI term in the glossary | `/glossary/#<slug>` (see **Glossary**) |

Internal links use the trailing-slash form. Don't link to a post that isn't published yet.

## Glossary

`/glossary/` (`src/app/glossary/page.tsx`) defines AI terms in plain English, one entry per
term on one page. Per-term pages would be thin, scaled content: don't add them.

- **Data:** `src/content/glossary.json`, validated at build by `src/lib/glossary.ts` (a bad
  entry fails the build). Each entry has:

  | Field | Rule |
  |---|---|
  | `term` | Required, as displayed, unique ignoring case. Spell out an acronym: `Retrieval-augmented generation (RAG)`. |
  | `slug` | Required, kebab-case, unique: the anchor (`/glossary/#rag`). Use the short form people search (`rag`, `mcp`, `llm`). **Never change a published slug**: posts and other pages link it. |
  | `category` | Required: `models`, `agents`, `building`, `marketing` or `business`. Shown as a label. |
  | `definition` | Required, one sentence that starts with the full `term`, acronym included ("Retrieval-augmented generation (RAG) is …", or "A/An/The <term> is …"; "RAG is …" fails the build) and ends with a period. It must stand alone when quoted (Rule 3). Also the `DefinedTerm` description in the JSON-LD. |
  | `context` | Required, one or two sentences on what the term means in practice for a small business. |
  | `relatedPost` | Optional, the slug of the post that explains the term in depth; it must exist in `src/content/blog/`. The link shows only once the post is published. |
  | `sourceUrl` | Optional, https. Only for a named standard or product feature (MCP, AI Overviews, llms.txt): the owner's own page. |

- **Facts:** concepts only. No prices, limits, dates, version numbers or claims about one
  vendor's product: those go stale and belong in a sourced post.
- **Adding terms:** a post that introduces a term the glossary lacks adds it in the same change
  (`/blog-post` step 4). A post that becomes a term's deeper explanation sets that term's
  `relatedPost`. Keep each entry short; the post carries the depth, so the two never compete
  for the same query (Rule 2).
- **Linking:** a post may link a term's first mention to `/glossary/#<slug>`, once per term,
  and only for a term that exists. Link the post instead when one covers the term.

## Free tools

`/tools/` (`src/app/tools/page.tsx`) lists free interactive tools; the registry is
`src/lib/tools.ts`. Each tool page answers its question in server-rendered text (an
`In short:` paragraph, the data it uses, "How we calculate", an FAQ and the one CTA) so the
static HTML works without JavaScript, and emits `WebApplication` JSON-LD
(`toolPageJsonLd()` in `src/lib/site.ts`).

- **AI cost estimator** (`/tools/ai-cost-estimator/`): its prices are
  `src/content/ai-pricing.json`, validated at build by `src/lib/ai-pricing.ts` (a bad entry
  fails the build). Each plan has `vendor`, `product`, `plan`, `unit` (`per user per month`),
  `annual` and `monthly` (US dollars per user per month; `null` when not sold that way),
  optional `minSeats`, `maxSeats` and `note`, and the required `sourceUrl` (https, the
  vendor's own pricing page) and `checkedOn` (the date the price was read there).
- **AI tool picker** (`/tools/ai-tool-picker/`): its rules are `src/content/ai-tool-picks.json`,
  validated at build by `src/lib/ai-tool-picks.ts`; the matching (`pickTools()`) is the pure
  `src/lib/ai-tool-pick.ts`, shared by the page's "best tool by job" table and the client
  picker. Four questions: job, suite (Google Workspace, Microsoft 365, neither), budget (free,
  about $20 per user, more) and data sensitivity (general, confidential, regulated). A "More"
  budget adds each picked plan's `note` from `ai-pricing.json` (its higher-limit seat or
  bundles), so keep those notes about what more money buys. Picks are
  ordered by the rule's `rank` (job fit, 1 best), then the suite the visitor already pays for,
  then budget fit, then data terms (for regulated data, a tool whose `regulated` fact has
  `startPlanQualifies: true` first),
  then file order; one per tool, at most 3. The build fails if any combination of answers gets
  no pick.
  - `tools`: `id`, `name`, `vendor`, `url`, `startPlan`, `dataTerms`, optional `suite`,
    `freeTier` (`name`, `businessData`, optional `suite`, which must be the tool's own `suite`)
    and `regulated` (with `startPlanQualifies`: whether `startPlan` is the offering the fact
    names), and exactly one of
    `pricingPlanId` (a plan id in `ai-pricing.json`: prices are never copied here) or
    `includedNote` (a tool sold only inside its suite, like Gemini). A suite's own tool is
    picked only for visitors on that suite.
  - `rules`: `job`, optional `when` (`suite`, `budget`, `sensitivity` lists), `tool`, `rank`,
    `reason`, optional `onFreeTier` (true only when the source shows the reason also holds on
    the tool's free tier: a free budget starts on the free tier only then, and otherwise shows
    the paid plan with the free tier as one to try), optional `glossary` (a term slug) or `post`
    (a post's slug; linked once the post is published, so a draft or scheduled post is fine).
    `jobNotes`: one optional note per job, such as where custom work fits better.
  - **Every claim is sourced:** each rule, `dataTerms`, `freeTier`, `regulated` and
    `includedNote` has `sourceUrl` (https, the vendor's own page) and `checkedOn`, as does a job
    note that says something about a vendor. Write a reason only from what that page says, and
    name where a tool is the better fit rather than ranking vendors overall. Appropos is never a
    pick and there are no affiliate links; the one CTA is for custom work. Re-check the rules
    with the prices, monthly.
- **List prices only**, from the vendor's own page: no promotions, reseller prices or news
  coverage. Re-check when a vendor changes its plans, and at least monthly while the page is
  live; bump `checkedOn` only for a plan actually re-read. The page dates the prices by the oldest
  `checkedOn` (a range once the dates differ), and each table row shows its own.
- **No Appropos prices.** The data file holds third-party plans only. Custom automations and
  agents are quoted after a call; the estimator explains what drives their cost and shows no
  figure until Jeff supplies ranges.

## CTA and words to avoid

- **One CTA per post**, and the page renders it for you: "Book a call" → `/book/`
  (`src/components/blog/PostCta.tsx`). Don't add another in the body. A plain inline link to
  `/#services` or another post is not a CTA.
- Avoid "cutting-edge", "revolutionary", "game-changing", "seamless", "unlock", "leverage",
  "world-class", and any superlative about Appropos. Don't promise results ("save 40%").
- Don't say "free" about Appropos work. Use it only for something that really is free, and
  say who provides it.

## Cadence

**3 posts a week** (Monday, Wednesday and Friday at 09:00), the standard's ceiling for a
young domain. A post publishes when
its merge request merges: there is no scheduled-publish job. Use today's date as
`publishDate`.

## Publishing approval

> **Publishing approval (Jeff Pelton, 2026-12-07).** A blog post under Jeff's byline may auto-merge without asking him when it:
> 1. passes the Part A checklist, recorded in the MR description;
> 2. states only facts with a linked public source, or the site's own verified facts;
> 3. invents no clients, quotes, figures or case studies;
> 4. adds or changes nothing about Jeff or Appropos beyond what the site already says.
>
> Triage must not hold a post MR only because it is published under Jeff's name. Hold it, and ask Jeff, when a post changes the bio or author page, makes a new claim about Jeff or Appropos, or quotes a real person.

## Content mechanics

- **Posts:** `src/content/blog/<slug>.mdx`. The file name is the slug and the URL
  (`/blog/<slug>/`): kebab-case, keyword-bearing, no dates. **Never rename a published post**:
  the site has no redirects.
- **Frontmatter** (validated at build in `src/lib/blog.ts`; a bad post fails the build):

  | Field | Rule |
  |---|---|
  | `title` | Required, ≤ 60 characters. The ` \| Appropos` suffix is added when it fits in 60 and dropped otherwise. Unique. |
  | `description` | Required, 120–170 characters: a standalone answer. Also the RSS summary and index blurb. |
  | `publishDate` | Required, `YYYY-MM-DD`. |
  | `updatedDate` | Optional, after `publishDate`. Only for a material revision (new facts, new section), never a typo fix. |
  | `topics` | Required, 1–2 slugs from `src/lib/blog-topics.ts`. The first one is the primary topic (breadcrumb, card label). |
  | `faq` | Required, 3–6 `{q, a}` pairs, no question twice. Rendered as visible text, no `FAQPage` JSON-LD. |
  | `draft` | Optional, `true` keeps the post off the site. |
  | `heroAlt` | Optional alt text for the share card. |

- **Body:** starts with the `**In short:**` paragraph (styled as the answer box), then
  `**Key takeaways**` and a list. Headings start at `##` (the title is the only H1; an `#` in
  the body fails the build). Each `##`/`###` gets an anchor id from its text (`## What is
  **MCP**?` → `#what-is-mcp`; a repeat, or one that matches an id you wrote yourself such
  as `<div id="pricing">`, gets `-2`). An id you write yourself must be unique in the body
  and not `faq` or `related` (the page's own sections), or the build fails. GitHub-flavoured
  Markdown is on, so tables work.
- **Drafts and future dates:** a post with `draft: true` or a `publishDate` after the build
  date (UTC) is left out of every page, the sitemap, the RSS feed and the share cards.
- **Generated for each post, at build:** the page with its byline, FAQ, CTA and related posts;
  a 1200×630 share card at `/blog/<slug>/card.png` (`src/lib/share-card.tsx`); `BlogPosting`
  and `BreadcrumbList` JSON-LD; a sitemap entry with `lastmod` = `updatedDate ?? publishDate`;
  an RSS item in `/blog/rss.xml`; and a card on the blog index, its topic hubs and the home
  page's "Latest" strip.
- **Topics:** `src/lib/blog-topics.ts` is the registry (hubs, order, intros). Adding a topic
  is a code change, not a post change. A hub with no published post yet is `noindex` and left
  out of the sitemap; its first post brings it in.
- **Previewing in `npm run dev`:** posts are re-read on each request, so reload the page after
  editing the `.mdx`.
- **Build and preview:** `npm run build`, then `npx serve out -l 4310` and open
  `http://localhost:4310/blog/<slug>/`. Look at the card at `/blog/<slug>/card.png`.

## Question bank

`docs/seo-question-bank.md` holds the candidate questions. Rows marked `source: seed` were
drafted from the topics, not collected from Google's "People also ask"; prefer PAA-verified
wording when a row has it. Update the row a post answers in the same change as the post.

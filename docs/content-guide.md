# Content guide: appropos.ai

The project-specific rules for public content on appropos.ai: blog posts, topic hubs and
marketing copy. It is the companion doc (Part D) to the shared standard,
**`~/aws-jeffshouse/guides/seo-aeo-content.md`** (agents load it through the
`seo-aeo-content` skill). Read that guide's **Part A** before writing anything. This file only
adds what is specific to Appropos and doesn't repeat the standard.

To write a post, run **`/blog-post`** (`.claude/commands/blog-post.md`). It walks through
this guide, the question bank and the Part A checklist.

## Audience (reader 1)

- **Owners and operators of small and mid-size businesses**, in North Idaho and remotely,
  deciding whether and how to use AI agents, or whether to commission custom software or an
  app. Not technical. They want to know: will this help my business, what does it cost to own,
  and what's the catch?
- **Technical leads** evaluating a development partner. They want precise terms used
  correctly and honest trade-offs.

Write for the first group and stay correct for the second. Use the vocabulary correctly: an
**AI agent** chooses its own steps and calls tools; a **workflow** or **automation** runs
fixed steps (possibly with an LLM inside); a **chatbot** answers. Don't call every automation
an agent. Explain "LLM", "API" and "MCP" on first use.

## Facts: where they come from

- **About Appropos:** only what's on the live site and in `src/lib/site.ts`. Appropos is Jeff
  Pelton's AI agent and software studio in Coeur d'Alene, Idaho, building AI agents,
  automations and custom web and mobile apps, locally and remotely. The services are the ones
  listed in `src/components/sections/Services.tsx`. Nothing else: no team size, years in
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
- **Superintelligence and AI-future posts** separate what is known (published research, what
  labs have stated) from opinion, and label opinion as such. No hype, no doom.
- **The author bio** (`src/app/about/jeff-pelton/`) holds only what Jeff has confirmed. Don't
  add credentials, history or claims to it, or to a byline, without his say-so.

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
  apps, integrations), worded from `Services.tsx`;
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
| Appropos services | `/#services` |
| Appropos in Coeur d'Alene (working with Appropos locally) | `/coeur-dalene/` |
| Booking a call | `/book/` (the CTA only) |
| Jeff Pelton | `/about/jeff-pelton/` (the byline does this already) |
| A blog topic | `/blog/topics/<topic>/` |
| Another post | `/blog/<slug>/` |

Internal links use the trailing-slash form. Don't link to a post that isn't published yet.

## CTA and words to avoid

- **One CTA per post**, and the page renders it for you: "Book a call" → `/book/`
  (`src/components/blog/PostCta.tsx`). Don't add another in the body. A plain inline link to
  `/#services` or another post is not a CTA.
- Avoid "cutting-edge", "revolutionary", "game-changing", "seamless", "unlock", "leverage",
  "world-class", and any superlative about Appropos. Don't promise results ("save 40%").
- Don't say "free" about Appropos work. Use it only for something that really is free, and
  say who provides it.

## Cadence

**At most 3 posts a week**; the schedule files 2 (Monday and Thursday). A post publishes when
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
  **MCP**?` → `#what-is-mcp`; a repeat gets `-2`). GitHub-flavoured Markdown is on, so tables work.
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

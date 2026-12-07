# SEO / AEO question bank ("People also ask"): appropos.ai

The questions real searchers ask about our topics, from Google's **People also ask** box and from
Search Console queries. Each is mapped to the page on appropos.ai that answers it, or marked as a
gap. This is the source list for new posts and FAQ additions. The method is in
`~/aws-jeffshouse/guides/seo-aeo-content.md` § Part C; project rules are in
`docs/content-guide.md`; `/blog-post` (`.claude/commands/blog-post.md`) writes from it.

## How to collect

1. Search a head term in a private window, signed out, location US. Use the head terms below plus
   the top queries from the latest Search Console review.
2. Expand 3–4 PAA questions so more appear; copy or screenshot the whole list. Note which site
   Google answers each from (the page to beat).
3. Add each question to a table below with the date and head term, and map it:
   - an existing page answers it in other words → **phrasing**: add the exact wording to that
     page's FAQ;
   - a real gap → a new post, or an FAQ if a short answer covers it.
4. Skip what isn't ours, and anything we can't answer truthfully.

Collect by hand (scraping Google breaks its terms). Re-collect each head term about once a quarter.

**Collected so far:** none yet. Every row below is `source: seed`: drafted from the blog's
topics on 2026-12-06, not yet seen in a PAA box. When a seed question turns up in PAA, change its
source to `PAA <head term> (YYYY-MM-DD)` and adopt Google's exact wording.

**Head terms to collect next:** "AI agent", "AI agent for small business", "custom software
development", "app development cost", "AI consultant Coeur d'Alene", "software developer Coeur
d'Alene", "superintelligence".

## How to use it when writing

If a post's question is here, use the searcher's exact wording for the title / H1 and the
`**In short:**`; put related bank questions in the FAQ verbatim where they read naturally; update
the row's **Status** and **Answered by** in the same change. A post written from a
`Blog post: <question>` work item updates the row the item names.

## The bank

Status: **covered** (a page answers it in those words) · **phrasing** (a page answers it; add the
exact wording to its FAQ) · **filed** (an item exists) · **gap** · **skip** (not ours, or we can't
answer it truthfully; say why).

Source: **seed** (drafted, unverified) · **PAA** (seen in People also ask, with head term and
date) · **GSC** (a Search Console query).

### Topic: AI agents & orchestration (`ai-agents`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| What is an AI agent, and when does a business need one? | covered | seed | `/blog/what-is-an-ai-agent/` |
| What is the difference between an AI agent and a chatbot? | covered | seed | `/blog/what-is-an-ai-agent/` (H2) |
| What is MCP (Model Context Protocol), and why does it matter for business software? | gap | seed | |
| How much does it cost to build an AI agent? | gap | seed | |
| What tasks can AI agents automate in a small business? | gap | seed | |
| How do you keep an AI agent from making mistakes? | phrasing | seed | `/blog/what-is-an-ai-agent/` (FAQ); a full post is still a gap |
| What is multi-agent orchestration? | gap | seed | |
| Should a business build its own AI agent or buy one? | gap | seed | |

### Topic: AI strategy & the road to superintelligence (`ai-future`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| What is superintelligence? | gap | seed | |
| What is the difference between AGI and superintelligence? | gap | seed | |
| How should a small business prepare for AI? | gap | seed | |
| Will AI replace small business jobs? | gap | seed | |
| How do you write an AI policy for a small business? | gap | seed | |
| Which AI model should a business use? | gap | seed | |
| Is it safe to put company data into ChatGPT or Claude? | gap | seed | |

### Topic: Software development (`software-development`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| How much does custom software cost? | gap | seed | |
| Custom software vs off-the-shelf: which is right for a small business? | gap | seed | |
| How do you choose a software development company? | gap | seed | |
| How long does it take to build custom software? | gap | seed | |
| What is an MVP in software development? | gap | seed | |
| Who owns the code when you hire a developer? | gap | seed | |
| What does it cost to maintain software after launch? | gap | seed | |

### Topic: Web & mobile apps (`app-development`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| How much does it cost to build an app? | gap | seed | |
| Native vs cross-platform apps: which should you build? | gap | seed | |
| Web app vs mobile app: which does a business need? | gap | seed | |
| What is a progressive web app (PWA)? | gap | seed | |
| How long does it take to get an app into the App Store? | gap | seed | |
| React Native vs Flutter: what's the difference? | gap | seed | |

### Topic: Technology & business in Coeur d'Alene (`coeur-dalene-tech`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| Where can Coeur d'Alene businesses get help with AI? | covered | seed | `/blog/coeur-dalene-business-ai-help/` |
| How do Coeur d'Alene businesses use AI today? | skip | seed | No public data on AI use by Coeur d'Alene or Kootenai County businesses (the Census survey is national); answered at the national level in `/blog/coeur-dalene-business-ai-help/` instead. Revisit if local data appears. |
| Is there free small business help in Coeur d'Alene? | phrasing | seed | `/blog/coeur-dalene-business-ai-help/` (FAQ) |
| How do you hire a software developer in Coeur d'Alene? | phrasing | seed | `/coeur-dalene/` (answers it as "What does Appropos build…" and "How does a project work?"; add the exact wording if it turns up in PAA) |
| What does Appropos build for Coeur d'Alene businesses? | covered | seed | `/coeur-dalene/` (H2) |
| How does a project with Appropos work? | covered | seed | `/coeur-dalene/` (H2) |
| Do you work with businesses outside Coeur d'Alene? | covered | seed | `/coeur-dalene/` (H2) |
| Can we meet in person? | covered | seed | `/coeur-dalene/` (FAQ) |
| Who will I work with? | covered | seed | `/coeur-dalene/` (FAQ) |
| Do you support software after it launches? | covered | seed | `/coeur-dalene/` (FAQ) |
| Does Appropos have an office I can visit? | covered | seed | `/coeur-dalene/` (FAQ) |
| Is there a tech industry in Coeur d'Alene? | gap | seed | |
| Where can you learn to code in North Idaho? | gap | seed | |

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
topics on 2026-12-06, and for the hubs added with "What we cover" (`docs/content-guide.md`) on
2026-12-07, not yet seen in a PAA box. When a seed question turns up in PAA, change its
source to `PAA <head term> (YYYY-MM-DD)` and adopt Google's exact wording.

**Head terms to collect next:** "AI agent", "AI agent for small business", "custom software
development", "app development cost", "AI consultant Coeur d'Alene", "software developer Coeur
d'Alene", "superintelligence", "Claude vs GPT", "AI workflow automation", "AI video
generator", "answer engine optimization", "AI for restaurants", "AI receptionist".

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
| How do you orchestrate multiple AI agents? | gap | seed | |
| What is an AI agent persona, and how do you write one? | gap | seed | |
| What is an AI harness, and how is Claude Code different from an agent SDK? | gap | seed | |
| How do AI agents use tools? | gap | seed | |
| How do you build an MCP server? | gap | seed | |
| How do you give an AI agent access to company data safely? | gap | seed | |

### Topic: AI models compared (`ai-models`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| What is superintelligence? | gap | seed | |
| What is the difference between AGI and superintelligence? | gap | seed | |
| Will AI replace small business jobs? | gap | seed | |
| How do you write an AI policy for a small business? | gap | seed | |
| Which AI model should a business use? | gap | seed | |
| Is it safe to put company data into ChatGPT or Claude? | gap | seed | |
| Claude vs GPT vs Gemini for coding: which is better? | gap | seed | |
| Which AI model is best for writing? | gap | seed | |
| What is a context window in an AI model? | gap | seed | |
| How do AI model prices compare? | gap | seed | |
| Open-source vs closed AI models: which should a business use? | gap | seed | |
| How do you test which AI model works best for a task? | gap | seed | |
| What changed in the latest Claude, GPT and Gemini releases? | gap | seed | |
| When will AI reach superintelligence? | gap | seed | |

### Topic: AI workflows & automation (`ai-automation`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| How do I automate a workflow with AI? | gap | seed | |
| What is the difference between AI automation and an AI agent? | gap | seed | |
| What is human-in-the-loop AI? | gap | seed | |
| Which business processes should you automate with AI first? | gap | seed | |
| How do you make an AI workflow reliable? | gap | seed | |
| How much does it cost to run an AI workflow? | gap | seed | |
| Zapier vs n8n vs Make for AI automation: which should you use? | gap | seed | |

### Topic: Building software with AI (`software-development`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| How much does custom software cost? | gap | seed | |
| Custom software vs off-the-shelf: which is right for a small business? | gap | seed | |
| How do you choose a software development company? | gap | seed | |
| How long does it take to build custom software? | gap | seed | |
| What is an MVP in software development? | gap | seed | |
| Who owns the code when you hire a developer? | gap | seed | |
| What does it cost to maintain software after launch? | gap | seed | |
| Can AI write production-ready code? | gap | seed | |
| How do you build software with AI coding tools? | gap | seed | |
| How do you deploy an AI app to the cloud? | gap | seed | |
| What cloud architecture does an AI-powered app need? | gap | seed | |
| How do you maintain code written by AI? | gap | seed | |
| Is AI-generated code secure? | gap | seed | |

### Topic: Web & mobile apps (`app-development`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| How much does it cost to build an app? | gap | seed | |
| Native vs cross-platform apps: which should you build? | gap | seed | |
| Web app vs mobile app: which does a business need? | gap | seed | |
| What is a progressive web app (PWA)? | gap | seed | |
| How long does it take to get an app into the App Store? | gap | seed | |
| React Native vs Flutter: what's the difference? | gap | seed | |

### Topic: AI content & media (`ai-content`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| Can AI make marketing videos? | gap | seed | |
| What is the best AI video generator for business? | gap | seed | |
| How do you edit video with AI? | gap | seed | |
| Can you use AI-generated images commercially? | gap | seed | |
| How do you keep AI-generated content on-brand? | gap | seed | |
| Can AI manage your social media posting? | gap | seed | |

### Topic: AI growth marketing (`ai-growth`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| What is answer engine optimization? | gap | seed | |
| What is the difference between SEO and AEO? | gap | seed | |
| How do you get your business mentioned in ChatGPT answers? | gap | seed | |
| Can AI run Google Ads? | gap | seed | |
| Does AI-written content rank on Google? | gap | seed | |
| How do you use AI for lead generation? | gap | seed | |
| Is AI good at writing ad copy? | gap | seed | |
| How do you measure traffic from AI search? | gap | seed | |

### Topic: AI for small businesses (`ai-small-business`)

Industry rows follow the guardrails in `docs/content-guide.md` ("Small-business industry posts"): one post per industry, specific to its tasks and software, never city-swapped. About one scheduled post in three comes from this hub until every industry row has a post.

**Industries** (in order: food & hospitality, recreation & tourism, personal services, home & trade, professional & health, retail & other):

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| How can a restaurant or café use AI? | gap | seed | |
| How can a brewery, winery or distillery use AI? | gap | seed | |
| How can caterers and food trucks use AI? | gap | seed | |
| How can a hotel, inn or B&B use AI? | gap | seed | |
| How can vacation rental hosts use AI? | gap | seed | |
| How can an event or wedding venue use AI? | gap | seed | |
| How can outdoor outfitters and guides use AI? | gap | seed | |
| How can a boat, marina or watercraft rental business use AI? | gap | seed | |
| How can a golf course use AI? | gap | seed | |
| How can a ski or bike shop use AI? | gap | seed | |
| How can a tour operator use AI? | gap | seed | |
| What AI tools do hair salons and barbers use? | gap | seed | |
| How can a nail salon, spa or esthetician use AI? | gap | seed | |
| How can a gym or fitness studio use AI? | gap | seed | |
| How can pet groomers and boarding kennels use AI? | gap | seed | |
| How can HVAC, plumbing and electrical contractors use AI? | gap | seed | |
| How can roofers and general contractors use AI? | gap | seed | |
| How can a landscaping or snow removal business use AI? | gap | seed | |
| How can a cleaning business use AI? | gap | seed | |
| How can an auto repair shop use AI? | gap | seed | |
| How can real estate agents use AI? | gap | seed | |
| How can property managers use AI? | gap | seed | |
| How can an insurance agency use AI? | gap | seed | |
| How can accountants and bookkeepers use AI? | gap | seed | |
| How can a small law office use AI? | gap | seed | |
| How can a dental office use AI? | gap | seed | |
| How can a chiropractic or physical therapy clinic use AI? | gap | seed | |
| How can a veterinary clinic use AI? | gap | seed | |
| How can a boutique or gift shop use AI? | gap | seed | |
| How can a nonprofit use AI? | gap | seed | |

**Cross-industry:**

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| How should a small business prepare for AI? | gap | seed | |
| Is an AI receptionist worth it for a small business? | gap | seed | |
| Can AI answer my business phone? | gap | seed | |
| Should you reply to Google reviews with AI? | gap | seed | |
| Can AI handle appointment booking and reminders? | gap | seed | |
| How can a small business use AI for social media posts and ads on a small budget? | gap | seed | |
| Can AI do bookkeeping for a small business? | gap | seed | |
| How much does AI cost a small business? | gap | seed | |
| Where should a small business start with AI? | gap | seed | |

### Topic: Coeur d'Alene / North Idaho tech (`coeur-dalene-tech`)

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

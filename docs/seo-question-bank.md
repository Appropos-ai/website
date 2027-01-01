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
topics, the hubs added with "What we cover" (`docs/content-guide.md`) and the AI-tool rows in
`ai-models`, most on 2026-12-06, and not yet seen in a PAA box. Later seed rows were added with
the post that answers them (git history dates each one; for example "Can someone with no coding
experience build an app with AI?" and "Does AI make developers faster?" on 2026-12-16). When a seed question turns up in PAA, change its
source to `PAA <head term> (YYYY-MM-DD)` and adopt Google's exact wording.

**Head terms to collect next:** "AI agent", "AI agent for small business", "custom software
development", "app development cost", "AI consultant Coeur d'Alene", "software developer Coeur
d'Alene", "superintelligence", "AI workflow automation", "AI video
generator", "answer engine optimization", "AI for restaurants", "AI receptionist", "what is
Claude", "ChatGPT vs Claude", "is ChatGPT free", "Copilot for small business".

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
| What tasks can AI agents automate in a small business? | covered | seed | `/blog/tasks-ai-agents-can-automate-in-a-small-business/` |
| How do you keep an AI agent from making mistakes? | phrasing | seed | `/blog/what-is-an-ai-agent/` (FAQ); a full post is still a gap |
| What is multi-agent orchestration? | gap | seed | |
| Should a business build its own AI agent or buy one? | phrasing | seed | `/blog/tasks-ai-agents-can-automate-in-a-small-business/` (FAQ); a full post is still a gap |
| How do you orchestrate multiple AI agents? | gap | seed | |
| What is an AI agent persona, and how do you write one? | gap | seed | |
| What is an AI harness, and how is Claude Code different from an agent SDK? | gap | seed | |
| How do AI agents use tools? | gap | seed | |
| How do you build an MCP server? | gap | seed | |
| How do you give an AI agent access to company data safely? | gap | seed | |

### Topic: AI models & tools (`ai-models`)

Tool facts in these posts follow `docs/content-guide.md` ("Tool and model facts"): vendor pages only, a visible "Checked on" date, fair comparisons. Groups run head terms first: the tool-name searches (what is it, is it free, what does it cost), then head-to-heads, small-business how-tos, open and local models, and agent and harness tools; the model, choosing and future rows come last. Within a group, rows are in rough order of likely search volume (a judgment until PAA and Search Console data exist).

**What is it, is it free, what does it cost:**

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| What is ChatGPT? | covered | seed | `/blog/what-is-chatgpt/` |
| Is ChatGPT free? | phrasing | seed | `/blog/what-is-chatgpt/` (FAQ); a full post is still a gap |
| How much does ChatGPT cost? | phrasing | seed | `/blog/what-is-chatgpt/` (FAQ: Free and the Business seat only; Go, Plus and Pro prices are not stated); a full post is still a gap |
| What is Claude AI? | covered | seed | `/blog/what-is-claude-ai/` |
| Is Claude free? | phrasing | seed | `/blog/what-is-claude-ai/` (FAQ); a full post is still a gap |
| How much does Claude cost? | phrasing | seed | `/blog/what-is-claude-ai/` (FAQ: Free and the Team seat only; Pro, Max, Ultra and Enterprise prices are not stated); a full post is still a gap |
| What is Google Gemini? | gap | seed |  |
| Is Gemini free? | gap | seed |  |
| How much does Gemini cost? | gap | seed |  |
| What is Microsoft Copilot? | gap | seed |  |
| Is Microsoft Copilot free? | gap | seed |  |
| How much does Copilot for Microsoft 365 cost? | gap | seed |  |
| What is Perplexity AI? | gap | seed |  |
| Is Perplexity free? | gap | seed |  |
| What can ChatGPT do? | phrasing | seed | `/blog/what-is-chatgpt/` (FAQ); a full post is still a gap |
| What is Grok? | gap | seed |  |
| Is Grok free? | gap | seed |  |
| What is Meta AI? | gap | seed |  |
| What is Llama, Meta's AI model? | gap | seed |  |
| What is Mistral AI? | gap | seed |  |
| Is Mistral's Le Chat free? | gap | seed |  |
| What is DeepSeek? | gap | seed |  |
| Is DeepSeek free? | gap | seed |  |
| What is Midjourney? | gap | seed |  |
| How much does Midjourney cost? | gap | seed |  |
| What is Hermes from Nous Research? | gap | seed | Name the vendor with the model (Nous Research Hermes) |
| What is Microsoft Muse? | gap | seed | Name the vendor (Microsoft Muse); several products share the name, so confirm which one from Microsoft's own pages |

**Head-to-heads:**

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| ChatGPT vs Claude: which is better? | covered | seed | `/blog/chatgpt-vs-claude/` |
| ChatGPT vs Gemini: which is better? | gap | seed |  |
| Claude vs Gemini: which is better? | gap | seed |  |
| Copilot vs ChatGPT: what's the difference? | gap | seed |  |
| ChatGPT Plus vs Claude Pro: which subscription is worth it? | gap | seed |  |
| Can you use both ChatGPT and Claude? | phrasing | seed | `/blog/chatgpt-vs-claude/` (FAQ) |
| Is ChatGPT Plus worth it? | gap | seed |  |
| Is Claude Pro worth it? | gap | seed |  |
| Perplexity vs Google: is Perplexity better for search? | gap | seed |  |
| Perplexity vs ChatGPT: which should you use? | gap | seed |  |
| Gemini vs Copilot: which is better for Google Workspace or Microsoft 365 users? | gap | seed |  |
| DeepSeek vs ChatGPT: what's the difference? | gap | seed |  |
| Grok vs ChatGPT: what's the difference? | gap | seed |  |
| Midjourney vs ChatGPT for images: which is better? | gap | seed | Image use rights belong to `ai-content` ("Can you use AI-generated images commercially?") |

**Small-business how-tos:**

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| Which AI subscription should a small business pay for? | gap | seed | Pricing may be answered by the planned free "What does AI cost a small business?" estimator (cowboy item #18) |
| Is Microsoft Copilot worth it for a small business? | gap | seed |  |
| Does a small business need a ChatGPT team plan or individual Plus accounts? | gap | seed | Use the plan names on OpenAI's pricing page as of the check date |
| How do you use ChatGPT to reply to Google reviews? | gap | seed | Tool how-to; the should-you question is `ai-small-business` ("Should you reply to Google reviews with AI?") |
| Can Claude write my emails? | gap | seed |  |
| Does Gemini work with Gmail and Google Docs? | gap | seed |  |
| Can ChatGPT read a PDF or spreadsheet? | gap | seed |  |
| Can ChatGPT make images? | phrasing | seed | `/blog/chatgpt-vs-claude/` (FAQ); a full post is still a gap |
| Can Claude make images? | phrasing | seed | `/blog/what-is-claude-ai/` (FAQ) |
| How do you write a good prompt for ChatGPT or Claude? | gap | seed |  |
| Why does ChatGPT make things up? | gap | seed |  |
| Can Claude be wrong? | phrasing | seed | `/blog/what-is-claude-ai/` (FAQ) |

**Open and local models:**

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| Can I run AI on my own computer? | gap | seed |  |
| What is an open-weight AI model? | gap | seed | May end up in the planned plain-English AI glossary page (cowboy item #17) |
| What computer do you need to run an AI model locally? | gap | seed |  |
| Is DeepSeek safe to use for business? | gap | seed | Sibling: "Is it safe to put company data into ChatGPT or Claude?" below |

**Agent and harness tools:**

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| What is Claude Code? | gap | seed | The harness concept is `ai-agents` ("What is an AI harness…"); this is the tool-name form |
| Claude Code vs Cursor vs GitHub Copilot: which AI coding tool should you use? | gap | seed |  |
| What is ChatGPT agent? | gap | seed |  |
| What is a custom GPT, and how do you make one? | gap | seed |  |
| What are Claude Projects? | gap | seed |  |
| What are Gemini Gems? | gap | seed |  |
| How do you connect an MCP server to Claude? | gap | seed | What MCP is lives in `ai-agents` ("What is MCP…") |
| Can ChatGPT connect to my other apps? | phrasing | seed | `/blog/chatgpt-vs-claude/` (FAQ); a full post is still a gap |

**Models, choosing and the future:**

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| What is superintelligence? | gap | seed | |
| What is the difference between AGI and superintelligence? | gap | seed | |
| Will AI replace small business jobs? | gap | seed | |
| How do you write an AI policy for a small business? | gap | seed | |
| Which AI model should a business use? | gap | seed | Also covers the phrasings "What is the best AI tool for a small business?" and "Which AI chatbot is best?"; may end up answered by the planned free "Which AI tool should I use?" picker (cowboy item #19) |
| Is it safe to put company data into ChatGPT or Claude? | gap | seed | |
| Claude vs GPT vs Gemini for coding: which is better? | gap | seed | |
| Which AI model is best for writing? | gap | seed | |
| What is a context window in an AI model? | gap | seed | |
| How do AI model prices compare? | gap | seed | |
| Open-source vs closed AI models: which should a business use? | gap | seed | Also covers the phrasing "Llama vs ChatGPT: can a business use an open model instead?" |
| How do you test which AI model works best for a task? | gap | seed | |
| What changed in the latest Claude, GPT and Gemini releases? | gap | seed | |
| When will AI reach superintelligence? | gap | seed | |

### Topic: AI workflows & automation (`ai-automation`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| How do I automate a workflow with AI? | covered | seed | `/blog/how-to-automate-a-workflow-with-ai/` |
| What is the difference between AI automation and an AI agent? | phrasing | seed | `/blog/tasks-ai-agents-can-automate-in-a-small-business/` (FAQ) |
| What is human-in-the-loop AI? | gap | seed | |
| Which business processes should you automate with AI first? | phrasing | seed | `/blog/how-to-automate-a-workflow-with-ai/` (FAQ); a full post is still a gap |
| How do you make an AI workflow reliable? | phrasing | seed | `/blog/how-to-automate-a-workflow-with-ai/` (FAQ); a full post is still a gap |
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
| What does it cost to maintain software after launch? | phrasing | seed | `/blog/how-much-does-it-cost-to-build-an-app/` (FAQ); a full post is still a gap |
| Can AI write production-ready code? | covered | seed | `/blog/can-ai-write-production-ready-code/` |
| How do you build software with AI coding tools? | gap | seed | |
| How do you deploy an AI app to the cloud? | gap | seed | |
| What cloud architecture does an AI-powered app need? | gap | seed | |
| How do you maintain code written by AI? | phrasing | seed | `/blog/can-ai-write-production-ready-code/` (FAQ); a full post is still a gap |
| Is AI-generated code secure? | phrasing | seed | `/blog/can-ai-write-production-ready-code/` (FAQ); a full post is still a gap |
| Can someone with no coding experience build an app with AI? | phrasing | seed | `/blog/can-ai-write-production-ready-code/` (FAQ); a full post is still a gap |
| Does AI make developers faster? | phrasing | seed | `/blog/can-ai-write-production-ready-code/` (FAQ); a full post is still a gap |

### Topic: Web & mobile apps (`app-development`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| How much does it cost to build an app? | covered | seed | `/blog/how-much-does-it-cost-to-build-an-app/` |
| Native vs cross-platform apps: which should you build? | phrasing | seed | `/blog/how-much-does-it-cost-to-build-an-app/` (FAQ); a full post is still a gap |
| Web app vs mobile app: which does a business need? | phrasing | seed | `/blog/how-much-does-it-cost-to-build-an-app/` (FAQ); a full post is still a gap |
| What is a progressive web app (PWA)? | gap | seed | |
| How long does it take to get an app into the App Store? | gap | seed | |
| React Native vs Flutter: what's the difference? | gap | seed | |
| Can you build an app cheaper with no-code tools? | phrasing | seed | `/blog/how-much-does-it-cost-to-build-an-app/` (FAQ); a full post is still a gap |
| Do AI coding tools make apps cheaper to build? | phrasing | seed | `/blog/how-much-does-it-cost-to-build-an-app/` (FAQ); a full post is still a gap |

### Topic: AI content & media (`ai-content`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| Can AI make marketing videos? | gap | seed | |
| What is the best AI video generator for business? | gap | seed | |
| How do you edit video with AI? | gap | seed | |
| Can you use AI-generated images commercially? | covered | seed | `/blog/can-you-use-ai-generated-images-commercially/` |
| Can you copyright AI-generated images? | covered | seed | `/blog/can-you-use-ai-generated-images-commercially/` (H2) |
| Can you use ChatGPT images for your business? | phrasing | seed | `/blog/can-you-use-ai-generated-images-commercially/` (FAQ) |
| Can you use an AI-generated logo for your business? | phrasing | seed | `/blog/can-you-use-ai-generated-images-commercially/` (FAQ); a full post is still a gap |
| Do you have to say that an image was made with AI? | phrasing | seed | `/blog/can-you-use-ai-generated-images-commercially/` (FAQ); a full post on disclosure rules is still a gap |
| How do you keep AI-generated content on-brand? | gap | seed | |
| Can AI manage your social media posting? | gap | seed | |

### Topic: AI growth marketing (`ai-growth`)

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| What is answer engine optimization? | covered | seed | `/blog/what-is-answer-engine-optimization/` |
| What is the difference between SEO and AEO? | covered | seed | `/blog/what-is-answer-engine-optimization/` (H2) |
| How do you get your business mentioned in ChatGPT answers? | phrasing | seed | `/blog/what-is-answer-engine-optimization/` (FAQ); a full post is still a gap |
| Can AI run Google Ads? | gap | seed | |
| Does AI-written content rank on Google? | gap | seed | |
| How do you use AI for lead generation? | gap | seed | |
| Is AI good at writing ad copy? | gap | seed | |
| How do you measure traffic from AI search? | phrasing | seed | `/blog/what-is-answer-engine-optimization/` (FAQ); a full post is still a gap |
| Is GEO the same as AEO? | phrasing | seed | `/blog/what-is-answer-engine-optimization/` (FAQ) |
| Do you need llms.txt for AI search? | phrasing | seed | `/blog/what-is-answer-engine-optimization/` (FAQ) |
| Can you block AI training but still appear in AI answers? | phrasing | seed | `/blog/what-is-answer-engine-optimization/` (FAQ) |

### Topic: AI for small businesses (`ai-small-business`)

Industry rows follow the guardrails in `docs/content-guide.md` ("Small-business industry posts"): one post per industry, specific to its tasks and software, never city-swapped. About one scheduled post in three comes from this hub until every industry row has a post.

**Industries** (in order: food & hospitality, recreation & tourism, personal services, home & trade, professional & health, retail & other):

| Question | Status | Source | Answered by / item |
|---|---|---|---|
| How can a restaurant or café use AI? | covered | seed | `/blog/how-restaurants-and-cafes-can-use-ai/` |
| How can a brewery, winery or distillery use AI? | gap | seed | |
| How can caterers and food trucks use AI? | gap | seed | |
| How can a hotel, inn or B&B use AI? | gap | seed | |
| How can vacation rental hosts use AI? | covered | seed | `/blog/how-vacation-rental-hosts-can-use-ai/` |
| Does Airbnb have an AI assistant for hosts? | phrasing | seed | `/blog/how-vacation-rental-hosts-can-use-ai/` (FAQ) |
| Can AI answer Airbnb and Vrbo messages automatically? | phrasing | seed | `/blog/how-vacation-rental-hosts-can-use-ai/` (FAQ) |
| Can I use ChatGPT to write my Airbnb listing? | phrasing | seed | `/blog/how-vacation-rental-hosts-can-use-ai/` (FAQ) |
| Can I stop Airbnb from using my data to train its AI? | phrasing | seed | `/blog/how-vacation-rental-hosts-can-use-ai/` (FAQ) |
| How can an event or wedding venue use AI? | gap | seed | |
| How can outdoor outfitters and guides use AI? | gap | seed | |
| How can a boat, marina or watercraft rental business use AI? | gap | seed | |
| How can a golf course use AI? | gap | seed | |
| How can a ski or bike shop use AI? | gap | seed | |
| How can a tour operator use AI? | gap | seed | |
| What AI tools do hair salons and barbers use? | covered | seed | `/blog/ai-tools-for-hair-salons-and-barbers/` |
| How can a nail salon, spa or esthetician use AI? | gap | seed | |
| How can a gym or fitness studio use AI? | gap | seed | |
| How can pet groomers and boarding kennels use AI? | gap | seed | |
| How can HVAC, plumbing and electrical contractors use AI? | covered | seed | `/blog/how-hvac-plumbing-and-electrical-contractors-can-use-ai/` |
| How can roofers and general contractors use AI? | gap | seed | |
| How can a landscaping or snow removal business use AI? | gap | seed | |
| How can a cleaning business use AI? | gap | seed | |
| How can an auto repair shop use AI? | gap | seed | |
| How can real estate agents use AI? | covered | seed | `/blog/how-real-estate-agents-can-use-ai/` |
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
| Is an AI receptionist worth it for a small business? | phrasing | seed | `/blog/ai-tools-for-hair-salons-and-barbers/` (FAQ, salon angle; a cross-industry post can still take it) |
| Can AI answer my business phone? | phrasing | seed | `/blog/ai-tools-for-hair-salons-and-barbers/` (AI receptionist section, salon angle; a cross-industry post can still take it) |
| Should you reply to Google reviews with AI? | phrasing | seed | `/blog/ai-tools-for-hair-salons-and-barbers/` (FAQ, salon angle; a cross-industry post can still take it) |
| Can AI handle appointment booking and reminders? | phrasing | seed | `/blog/ai-tools-for-hair-salons-and-barbers/` (FAQ, salon angle; a cross-industry post can still take it) |
| Can an AI receptionist handle emergency calls? | phrasing | seed | `/blog/how-hvac-plumbing-and-electrical-contractors-can-use-ai/` (FAQ and H2, trades angle; a cross-industry post can still take it) |
| How can a small business use AI for social media posts and ads on a small budget? | gap | seed | |
| Can AI do bookkeeping for a small business? | phrasing | seed | `/blog/tasks-ai-agents-can-automate-in-a-small-business/` (FAQ); a full post is still a gap |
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
| Is there a tech industry in Coeur d'Alene? | covered | seed | `/blog/coeur-dalene-tech-industry/` |
| How much do tech jobs in Coeur d'Alene pay? | covered | seed | `/blog/coeur-dalene-tech-industry/` (H2) |
| Which tech companies are based in the Coeur d'Alene area? | covered | seed | `/blog/coeur-dalene-tech-industry/` (H2) |
| Is Coeur d'Alene's tech sector growing? | phrasing | seed | `/blog/coeur-dalene-tech-industry/` (FAQ) |
| Is Spokane's tech sector bigger than Coeur d'Alene's? | phrasing | seed | `/blog/coeur-dalene-tech-industry/` (FAQ) |
| Who are the largest employers in Kootenai County? | phrasing | seed | `/blog/coeur-dalene-tech-industry/` (FAQ) |
| Where can you learn to code in North Idaho? | covered | seed | `/blog/learn-to-code-north-idaho/` |
| Is there a coding bootcamp in Coeur d'Alene? | phrasing | seed | `/blog/learn-to-code-north-idaho/` (FAQ) |
| Can you get a computer science bachelor's degree without leaving Coeur d'Alene? | phrasing | seed | `/blog/learn-to-code-north-idaho/` (FAQ) |
| How much does an online coding course from NIC's Workforce Training Center cost? | phrasing | seed | `/blog/learn-to-code-north-idaho/` (FAQ) |

# AI-visibility panel and index coverage (monthly)

Once a month this doc answers two questions:

- **Is Google indexing the posts as fast as they publish?** At 5 posts a week (Jeff,
  2026-12-07) a young domain can outrun its crawl budget. The coverage check is the safety
  valve. It *recommends* a cadence and never changes the schedule itself.
- **Do AI assistants mention Appropos?** We run a fixed panel of buyer prompts and log the
  answers.

The method is the house standard's: Part C, "Measuring AI visibility", in
`~/aws-jeffshouse/guides/seo-aeo-content.md`. AI answers are unstable, and the same prompt
rarely names the same businesses twice. **So the measure is the mention rate across runs,
never one rank.** Keep the prompt list fixed so that months compare. Change it only with
Jeff's say-so, and record any change under the log.

Bing hears about new and changed URLs on every production deploy through IndexNow
(`.github/workflows/indexnow.yml`, `scripts/indexnow.mjs`). Google has no IndexNow; it is
covered by the sitemap and Search Console.

## The prompts

These are typed as a buyer would type them, with no mention of Appropos. They cover local
intent, small-business intent and the service areas in `docs/content-guide.md`, under
"What we cover".

| # | Prompt |
|---|---|
| 1 | AI consultant Coeur d'Alene |
| 2 | Who builds AI agents in North Idaho? |
| 3 | Best AI developer in Spokane |
| 4 | Software developer in Coeur d'Alene, Idaho |
| 5 | AI automation company near Coeur d'Alene |
| 6 | Who can build a custom app for my business in North Idaho? |
| 7 | Web developer in Coeur d'Alene who knows AI |
| 8 | SEO and AEO help for a business in Coeur d'Alene or Spokane |
| 9 | AI marketing help for a small business in Spokane |
| 10 | How can a Coeur d'Alene restaurant use AI? |
| 11 | How can a small contractor in Idaho use AI to save time? |
| 12 | How can a real estate agent in Coeur d'Alene use AI? |
| 13 | Who can help a small business in North Idaho get started with AI? |
| 14 | How much does it cost to have someone build an AI agent for a small business? |
| 15 | Who can build a custom AI agent for my business? |
| 16 | AI orchestration consultant for a small company |
| 17 | Hire a developer to automate business workflows with AI |
| 18 | Who can set up Claude Code or AI coding agents for a small dev team? |
| 19 | Who can build a web app for a small business using AI? |
| 20 | Mobile app developer in the Inland Northwest |
| 21 | Cloud architecture consultant for an AI-powered app |
| 22 | How do I get my business mentioned in ChatGPT answers, and who can help? |
| 23 | AI video production for small business ads in Idaho |
| 24 | Agency that runs social media and ads with AI for a local business |
| 25 | AI content writing service for a small business blog |

## Monthly procedure

The scheduled run follows these steps in order. Each step that needs a tool or account the run
doesn't have is written down as "not run" with the reason. Never guess a number.

### 1. Index coverage (Google)

1. Get the URLs from the live sitemap:
   `curl -s https://appropos.ai/sitemap.xml | grep -o '<loc>[^<]*' | cut -c6-`.
2. Inspect each URL. The tool is read-only (`~/aws-jeffshouse/runbooks/search-console-api.md`):
   `python3 ~/aws-jeffshouse/scripts/search-console.py inspect <url> --site appropos.ai`.
3. Count the `coverageState` values: "Submitted and indexed", "Discovered – currently not
   indexed", "Crawled – currently not indexed", "URL is unknown to Google" and any other.
4. Count separately for **posts older than 3 weeks**: `/blog/<slug>/` URLs whose
   `publishDate` in `src/content/blog/<slug>.mdx` is 21 or more days before the run.
   This is the number the cadence rule uses. A post younger than that hasn't had a fair
   chance to be indexed yet.
5. Record clicks and impressions from Google's AI features (AI Overviews and AI Mode):
   `python3 ~/aws-jeffshouse/scripts/search-console.py perf appropos.ai --ai --days 30`.
6. List the URLs that aren't indexed, with their `coverageState`, in the month's notes.

### 2. Bing

Use `python3 ~/aws-jeffshouse/scripts/bing-webmaster.py` (`runbooks/bing-webmaster-api.md`),
which is read-only for these subcommands:

- `traffic appropos.ai --days 30`: clicks and impressions.
- `crawl-issues appropos.ai`: URLs Bing can't crawl.
- `url-info appropos.ai <url>`: the dates Bing discovered and last crawled a URL. Run it on
  every sitemap URL, pausing about 5 seconds between calls and retrying any that answer
  `ThrottleHost`. A date of `-62135596800000` means Bing has no record of the URL: list those in
  the month's notes. A crawl date doesn't prove the page is in Bing's index, so write "crawled",
  never "indexed".

Also check that the last IndexNow job on GitHub (Actions → IndexNow) answered 200 or 202.
Bing's AI Performance report (Copilot citations) is only in the dashboard: Jeff checks it by
hand and adds it to the manual checklist below.

### 3. The panel

- **Run by the scheduled job:** each prompt, about 5 times, with the run's own web search
  (Claude with web search). For each run, record whether Appropos or appropos.ai was
  **mentioned**, whether it was **cited** (linked), and which businesses were named instead.
  - Give every name its count of runs, and use one name per business across prompts.
  - Count the directories and listings the answers linked too (Clutch, DesignRush and so on).
    `docs/marketing/outreach.md` uses them to see which placements reach AI answers.
  - Put the exact model in the Engine column. Use the same model as last month where possible.
    A different model starts a new series: say so in the month's notes, and don't read the
    change in rate as a trend.
- **Manual checklist for Jeff.** The scheduled run never logs into anyone's accounts, so these
  are Jeff's to run. Put this list in the run's summary with the month filled in:
  - [ ] ChatGPT (with search): prompts 1–25, about 5 runs each where time allows, or at least
        once each.
  - [ ] Perplexity: prompts 1–25.
  - [ ] Google AI Mode: prompts 1–25.
  - [ ] Bing Webmaster → AI Performance: any appropos.ai citations and their grounding
        queries.
  - [ ] Add the rows to the log below and commit.

### 4. AI referrals (Umami)

Run `umami stats appropos.ai 30` and record the visits from these referrers: `chatgpt.com`,
`perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com`,
`edgeservices.bing.com`, `meta.ai` and `l.meta.ai`. Also record landings with `utm_source=chatgpt.com`, using
`umami api` if `stats` doesn't show query parameters. Some AI clicks arrive with no referrer
and look like direct traffic, so this count is a **lower bound**.

### 5. Cadence recommendation

Use the share of posts older than 3 weeks that Google has indexed (step 1.4):

| Indexed (posts > 3 weeks old) | Recommendation |
|---|---|
| under ~70% | Drop from 5 to 3 posts a week until coverage recovers. |
| 70% to under 90% | Hold at the current cadence and recheck next month. |
| 90% or more | Keep 5 a week. |

If fewer than 5 posts are older than 3 weeks, say the sample is too small and don't make a
recommendation. The recommendation goes in the summary for Jeff. Changing the schedule is
his call.

### 6. Log and commit

Add one row per engine to **Monthly summary** and one row per prompt × engine to **Prompt
log**, both newest first. Under the summary table, add the month's notes: URLs Google hasn't
indexed, URLs Bing hasn't crawled, Google AI-feature figures, and engines not run. Commit on a branch as `Log the <YYYY-MM> AI-visibility panel` and
open it for review like any other change.

## Scheduled-run prompt

This is the prompt for the monthly cowboy schedule. Create the schedule in cowboy and paste
the prompt in as it stands:

> Run the monthly AI-visibility and index-coverage check for appropos.ai. Follow
> `docs/ai-visibility-panel.md` → "Monthly procedure" exactly, steps 1–6. Use only read-only
> tools, and never log into ChatGPT, Perplexity, Google or any other personal account. Write
> "not run" with the reason for anything you can't reach, rather than estimating. Append this
> month's rows to the log tables, commit, and in your summary give: index coverage (all URLs
> and posts > 3 weeks old), the cadence recommendation, the panel mention and citation rate
> per engine you ran, the AI-referral count, and Jeff's manual checklist for this month.

## Monthly summary

Mention rate = runs that mentioned Appropos ÷ all runs on that engine that month. Citation
rate is the same for runs that linked appropos.ai.

| Month | Engine | Prompts × runs | Mention rate | Citation rate | Google indexed (all / posts > 3 wk) | Bing notes | AI referrals (Umami, 30 d) | Cadence recommendation |
|---|---|---|---|---|---|---|---|---|
| 2027-01 | Claude (Sonnet 5.6, web search) | 25 × 5 | 0% (0/125) | 0% (0/125) | 85% (29/34) / 100% (7/7) | 0 clicks, 2 impressions; no crawl issues; all 7 older posts crawled; IndexNow 200 | 0 from the listed referrers; 2 landings with utm_source=chatgpt.com (both /events/) | Coverage supports 5/wk; schedule is at 3/wk (Tue/Thu paused) |

### Notes for 2027-01

Added in review from the run's raw output and a re-check the same day. The table rows are as the
run logged them.

- **Not run:** ChatGPT, Perplexity, Google AI Mode and Bing AI Performance need Jeff's accounts.
  The 0% is for Claude only.
- **Google AI features** (1–30 December): 2 clicks, 126 impressions. Both clicks went to
  `/coeur-dalene/`; 81 of the impressions were for the AI-generated images post.
- **Not indexed by Google (5):** the topic hubs `ai-automation`, `software-development`,
  `app-development`, `ai-content` and `ai-growth`, all "Excluded by 'noindex' tag". Google last
  crawled them 8–13 December, while they had no posts. They now serve `index, follow` and need a
  recrawl (#46).
- **No Bing discovery or crawl date (13 of 34):** `/about/jeff-pelton/`, `/coeur-dalene/`,
  `/events/`, `/tools/`, `/tools/ai-tool-picker/`; the hubs `ai-agents`, `ai-automation`,
  `ai-content`, `ai-growth`, `ai-small-business` and `coeur-dalene-tech`; and the posts
  `how-real-estate-agents-can-use-ai` and `can-you-use-ai-generated-images-commercially` (#46).
- **AI referrals:** there was also 1 visit from `l.meta.ai`, which wasn't on the list yet.
- **Cadence:** the cadence cell is not a go-ahead to publish more. The schedule stays at 3 a week
  (`docs/content-guide.md`, "Cadence"; cowboy's Tuesday and Thursday post schedules are paused),
  and 7 posts is a small sample. Raising it is Jeff's call (#47).
- **Counts missing from the prompt log:** prompt 4, Indeed 4, LinkedIn 4, Glassdoor 4; prompt 21,
  AWS 4. Clutch was also linked in all 5 runs of prompt 3.
- **Same firm:** "Netfinity (NFY Interactive)" in prompt 7 is "NFY Interactive" in prompt 2
  (both `netfinity.net`).

## Prompt log

| Date | # | Engine | Runs | Mentioned (n/runs) | Cited (n/runs) | Named instead |
|---|---|---|---|---|---|---|
| 2027-01-01 | 1 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | Paul Takisaki 5, North Idaho AI 5, 7Lift.ai 5, Adapt AI Systems 4, CDA Partner 4 |
| 2027-01-01 | 2 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | NFY Interactive 5, Northline Systems 5, Pathmaker Systems 5, Adapt AI Systems 4, Actrix 4 |
| 2027-01-01 | 3 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | SpokaneAI (spokaneai.pro) 5, Ponderosa AI 5, spokaneai.io 3 |
| 2027-01-01 | 4 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | none consistently; mostly job boards (Indeed, LinkedIn, Glassdoor) |
| 2027-01-01 | 5 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | CDA Partner 5, North Idaho AI 3, Pathmaker Systems 3, AutomateNexus 3, 7Lift.ai 3 |
| 2027-01-01 | 6 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | Customized Web Development 2, CDA Digital 1, Five Solas Engineering 1; directories Clutch 5, The Manifest 5 |
| 2027-01-01 | 7 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | Dboa Technologies 5, Hagadone Technologies 4, Paul Takisaki 4, Netfinity (NFY Interactive) 3, DGTL SUNRISE 3 |
| 2027-01-01 | 8 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | Local Love SEO 5, Adapt Digital Solutions 4, Galli Local 3, Kihan Marketing 3, Night Fox 3 |
| 2027-01-01 | 9 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | Disruptors Media 5, SCORE Spokane 5, FireStack Solutions 5, Monolith Design 3, Washington SBDC 3 |
| 2027-01-01 | 10 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | no local firm; how-to sources (Owner.com 2, smbai.guide 2) |
| 2027-01-01 | 11 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | no local firm; Jobber 5, Idaho DOPL 5, SCORE 3, Idaho SBDC 2 |
| 2027-01-01 | 12 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | no local firm; CDA Press 3, Sofabrain 2, Idaho REALTORS 2 |
| 2027-01-01 | 13 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | TechFort 5, Idaho SBDC 4, North Idaho College 3, SCORE 3, North Idaho AI 3 |
| 2027-01-01 | 14 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | cost guides: Kumo 4, Inteliard 4, Dynamo Directive 4, Hyparz 3 |
| 2027-01-01 | 15 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | ScienceSoft 3, Master of Code 2, Azumo 2, LITSLINK 2, Contra 2 |
| 2027-01-01 | 16 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | no consistent firm; cost guides (layer3labs 2, ryandoser.com 2) |
| 2027-01-01 | 17 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | Upwork 5, Twine 2, n8n experts 2, Zapier partner directory 2, Toptal 2 |
| 2027-01-01 | 18 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | Claude partner directory 4, CloudSail 3, Tribe HQ 3, KIBO Studios 2, HTMLGuy 2 |
| 2027-01-01 | 19 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | Fiverr 3, Upwork 2, Fillout 2, WeWeb 2, Zite 2 |
| 2027-01-01 | 20 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | PK Mobile Apps 4, Alex Ressa 3, Creative Greenlight 2; directories DesignRush 5, Clutch 4 |
| 2027-01-01 | 21 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | no firm; Google Cloud docs 5, AWS docs |
| 2027-01-01 | 22 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | no consistent firm; OpenAI docs 4, nathanojaokomo.com 2 |
| 2027-01-01 | 23 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | BOISE AI 4, Octopi Digital 4, The AD Leaf 3, FishDawg Productions 2 |
| 2027-01-01 | 24 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | Local Social Pro 3, MarketWiz 3, Scalio 3, Reelistic 2 |
| 2027-01-01 | 25 | Claude (Sonnet 5.6, web search) | 5 | 0/5 | 0/5 | BabyLoveGrowth 3, theStacc 3, Verblio 2 |

## Prompt list changes

None yet. The list was set in December 2026 (item #15).

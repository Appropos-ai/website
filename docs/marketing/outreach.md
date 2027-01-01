# Local outreach and meetup plan: Appropos

A working plan and checklist for getting Appropos talked about **off** appropos.ai: listings,
local organizations, a monthly meetup, press, YouTube, directories and communities. For AI
answers, mentions on other sites matter more than anything on our own pages (house standard
Part E, `~/aws-jeffshouse/guides/seo-aeo-content.md`).

**How to use it**

- This doc is a plan, not a record of things done. Every row starts at `todo`, except a row
  already researched as a dead end, which starts at `skip` with the reason. Jeff takes or
  approves each step. An agent helping him may draft a pitch, a listing or a talk outline, but
  contacts no one and creates no account without Jeff's say-so.
- **The house standard's Rule 1 applies off-site too** ("everything must be true, and
  checkable", `~/aws-jeffshouse/guides/seo-aeo-content.md`). Nothing here, and nothing we send,
  claims a membership, partnership, booking, client or result that doesn't exist yet. Facts
  about Appropos are the ones in `docs/content-guide.md` § Facts: where they come from.
- **Work items cited by number:** #15 is the monthly AI-visibility panel
  (`docs/ai-visibility-panel.md`, live); #16 is the planned events calendar at
  appropos.ai `/events/` (not built yet). Anything that depends on #16 waits until it ships.
- **Status values:** `todo` · `asked` (date) · `in progress` · `done` (date, link) · `declined`
  · `skip` (why). When a row that produces a public placement (a listing, article, video, talk
  listing or comment) reaches `done`, add a line to the [placement log](#8-placement-log).
  Decision and question rows ("Decide whether to join", "Ask the cost") don't go in the log.
- URLs were checked on 2026-12-06 and come from each organization's own site. A few sites block
  automated checks (marked *bot-protected*); open those in a browser.

---

## 1. Entity basics

The same name, description and links everywhere, so engines treat every mention as the same
business.

**The one-line description** (verbatim from `SITE_DESCRIPTION` in `src/lib/site.ts`; if that
changes, update the listings below to match):

> Appropos builds AI agents, automation and custom web and mobile software for businesses in
> Coeur d'Alene, Idaho, and remotely. Founded by Jeff Pelton.

Other facts to enter: name **Appropos**, website `https://appropos.ai`, email
`contact@appropos.ai`, category close to "software company" / "computer consultant". Service area
from `SERVICE_AREA` in `src/lib/site.ts` (Coeur d'Alene, Post Falls, Hayden, Sandpoint and Spokane;
keep the listings in step with that list). **No street address** and no hours that imply a walk-in office: it
is a service-area business.

| Profile | URL (own site) | The ask | Status |
|---|---|---|---|
| Google Business Profile, as a service-area business with the address hidden | https://business.google.com/us/business-profile/ (service-area help: https://support.google.com/business/answer/9157481) | Create the profile; set the service area to the region; description above; link appropos.ai | todo |
| Bing Places for Business | https://www.bing.com/forbusiness/ | Create or import from Google; same facts (Copilot answers draw on Bing) | todo |
| LinkedIn company page | https://www.linkedin.com/help/linkedin/answer/a543852 | Create the Appropos page; same description; Jeff's profile lists Appropos as employer | todo |
| GitHub organization | https://github.com/Appropos-ai | Already linked. Check the bio uses the description above | todo |
| X | https://x.com/appropos_ai | Already linked. Check the bio uses the description above | todo |
| YouTube channel | https://www.youtube.com/ | Create when the first video is ready (section 5) | todo |

**Keeping `sameAs` in step.** `SAME_AS` in `src/lib/site.ts` lists the company's own profiles.
It is the Organization's `sameAs` in the JSON-LD. The visible links are separate, hand-written
lists that read only `SAME_AS.github` and `SAME_AS.x`: `socialLinks` in
`src/components/layout/Footer.tsx` and `profiles` in `src/app/about/jeff-pelton/page.tsx`. When
a new **company** profile goes live (LinkedIn company page, YouTube channel, Google Business
Profile share link), add it to `SAME_AS` and to both lists (with a lucide icon) in one small
commit; otherwise it reaches the JSON-LD but no visitor sees it. Add it only once it is public and filled
in. Jeff's personal LinkedIn stays on the Person (`BUSINESS.founder.linkedin`), never in
`SAME_AS`. A Wikidata item comes later and only if defensible
(https://www.wikidata.org/wiki/Wikidata:Notability).

## 2. Local organizations

| Organization | URL (own site) | The ask | Status |
|---|---|---|---|
| Coeur d'Alene Regional Chamber | Join: https://cdachamber.com/become-a-member/ · contact: https://cdachamber.com/contact/ | Decide whether to join. Its page says members are listed in the chamber's business directory with a link to their website, and get networking events and forums. Ask the cost, and whether members can present at a chamber event | todo |
| Greater Spokane Inc. (GSI) | Join: https://greaterspokane.org/partnership/join-us/ · contact: https://greaterspokane.org/contact/ | Ask what the member-partner tiers include (directory listing, events) and whether Coeur d'Alene businesses join; decide whether it's worth it alongside the CDA chamber | todo |
| North Idaho SBDC (Idaho Small Business Development Center, Region 1) | https://idahosbdc.org/locations/north-idaho/ · training calendar: https://business.idahosbdc.org/Events.aspx | Offer a free "AI for small business" workshop for its training calendar; ask to be on its list of local resources for AI questions | todo |
| NIC Workforce Training Center | Instructors: https://www.nic.edu/wtc/for-instructors/ · center: https://www.nic.edu/wtc/ | Ask to teach a short non-credit course (AI tools for small business) or guest-speak in a business class | todo |
| Coeur d'Alene Public Library | Contact: https://cdalibrary.org/location-hours-contact/ · events: https://cdalibrary.org/events/ | Offer a free talk for its adult programs; ask how to book its meeting room for the meetup (section 3). No booking page on the site, so ask | todo |
| Community Library Network (Kootenai County: Post Falls, Hayden, Rathdrum and more) | Meeting rooms: https://communitylibrary.net/services/ · programs: https://communitylibrary.net/programs/ | Offer the same free talk at a branch; ask about meeting rooms | todo |
| StartUp Spokane (a program of Spokane Public Library and Spokane County Library District) | https://startupspokane.com/about/ · events: https://startupspokane.com/events/ | Offer a free talk or workshop for its business events; ask to be listed as a local resource | todo |
| Spokane County Library District | Meeting rooms: https://www.scld.org/meeting-rooms/ | Free talk at a branch, through StartUp Spokane or directly | todo |
| Spokane Public Library | https://www.spokanelibrary.org/ (*bot-protected*) | Free talk at Central Library, through StartUp Spokane | todo |

The events calendar (#16) draws on the same organizations; keep the names the same in both.

## 3. Monthly "AI for Small Business" meetup in Coeur d'Alene

**Format:** free to attend, monthly, about 45 minutes of talk then Q&A. One question per evening, answered
plainly for owners and staff of small local businesses, with no pitch beyond one line at the end
on who Jeff is and where the notes live. Same night each month (pick once a venue says yes).

**Venues to approach.** None is booked. Ask each about cost, capacity, A/V and a regular monthly
slot.

| Venue | URL (own site) | The ask | Status |
|---|---|---|---|
| Coeur d'Alene Public Library meeting room | https://cdalibrary.org/location-hours-contact/ | Monthly evening slot for a free public talk | todo |
| Community Library Network branch meeting room | https://communitylibrary.net/services/ | Same, for a Post Falls or Hayden edition | todo |
| NIC Workforce Training Center rooms | https://www.nic.edu/wtc/room-rentals--events/ | Room rental, or co-host if NIC adds it to its own calendar | todo |
| Coeur d'Alene Regional Chamber room | https://cdachamber.com/room-rental/ | Room rental; ask whether members get a rate | todo |
| Spaces Coeur d'Alene (co-working) | https://www.spacesworks.com/en/us/idaho/coeur-dalene/coworking | Event or meeting-room use | todo |
| Regus Coeur d'Alene (co-working) | https://www.regus.com/en/us/idaho/coeur-dalene | Meeting-room use | todo |
| A brewery or taproom back room | — (pick one; use its own site) | Free room on a quiet weeknight; a casual edition | todo |

**Listing it.** Once a venue and date are confirmed, and not before:

| Where | URL (own site) | The ask | Status |
|---|---|---|---|
| Meetup | https://www.meetup.com/how-to-start-a-group/ | Meetup charges organizers a subscription to run a group; check the current price on its site and decide whether it's worth it alongside the free Eventbrite listing. If yes, start the group "AI for Small Business – Coeur d'Alene" and post each month's talk | todo |
| Eventbrite | https://www.eventbrite.com/organizer/overview/ | A free event per month | todo |
| appropos.ai `/events/` | (#16) | List it once #16 ships and the meetup is real | todo |
| Chamber community calendar | https://business.cdachamber.com/community-events-calendar (*bot-protected*) | Submit each date | todo |

**The first six talks**, each drawn from a blog hub (five hubs; `ai-models` has two) and each a
question from `docs/seo-question-bank.md`. The other hubs get talks after these six.
Write the matching post first, or soon after, so the talk and the page reinforce each other.

| # | Talk (bank question) | Hub (`src/lib/blog-topics.ts`) | Page today | Status |
|---|---|---|---|---|
| 1 | Where should a small business start with AI? | AI for small businesses (`ai-small-business`) | gap | todo |
| 2 | Which AI model should a business use? | AI models & tools (`ai-models`) | gap | todo |
| 3 | What is an AI agent, and when does a business need one? | AI agents & orchestration (`ai-agents`) | `/blog/what-is-an-ai-agent/` | todo |
| 4 | Which business processes should you automate with AI first? | AI workflows & automation (`ai-automation`) | gap | todo |
| 5 | How do you get your business mentioned in ChatGPT answers? | AI growth marketing (`ai-growth`) | gap | todo |
| 6 | Is it safe to put company data into ChatGPT or Claude? | AI models & tools (`ai-models`) | gap | todo |

Any fact about a tool or vendor in a talk follows the content guide's `ai-models` rule: from the
vendor's own pages, dated.

## 4. Local press and newsletters

Pitch only what's real and new: a meetup that has a confirmed first date, a calendar that's live,
or data we actually collected.

| Outlet | URL (own site) | The ask | Status |
|---|---|---|---|
| Coeur d'Alene Press | https://cdapress.com/contact-us/ (newsroom contacts) · events: https://cdapress.com/events/ | Newsroom: the meetup launch and any local data. Events listing for each meetup | todo |
| Journal of Business (Spokane) | https://www.spokanejournal.com/contactus · newsroom: https://www.spokanejournal.com/Newsroom · events: https://www.spokanejournal.com/events | Editor: local data or a story on AI use by Inland Northwest small businesses. Events listing for the meetup | todo |
| Spokesman-Review business desk | https://www.spokesman.com/staff/business-division/ · newsletters: https://www.spokesman.com/newsletters/ | Business reporters: the local data angle | todo |
| Spokane Public Radio (regional news) | https://www.spokanepublicradio.org/contact-us · https://www.spokanepublicradio.org/regional-news | A regional-news story or interview on small businesses and AI, if there is a data hook | todo |
| KVNI (Coeur d'Alene AM radio) | — | The Coeur d'Alene Press reported on 2026-11-01 (https://cdapress.com/news/2026/nov/01/end-of-a-local-radio-era/) that KVNI's local news programming ended. Revisit only if a local news desk returns | skip (no local news desk) |
| Chamber and GSI newsletters | https://cdachamber.com/contact/ · https://greaterspokane.org/newsletter-sign-up/ | Ask whether they list member or community events (only after joining, if membership is required) | todo |

**Pitch angles**

1. **The meetup:** a free monthly AI talk for local small businesses, from a Coeur d'Alene
   founder. Pitch once the first date and venue are confirmed.
2. **The events calendar:** a local list of AI and small-business events in North Idaho and
   Spokane, once #16 is live.
3. **Original local data:** (a) what the monthly AI-visibility panel (#15,
   `docs/ai-visibility-panel.md`) shows about how assistants answer local business questions, or
   (b) a short survey of local owners at the meetup and through the chamber: how they use AI
   today. Publish it on appropos.ai first, with the method and sample size. There is no public
   data on AI use by Coeur d'Alene businesses (the bank marks that question `skip`), which is why
   a real survey would be news. Never pitch numbers we don't have.

## 5. YouTube

**Channel plan:** short videos (3–8 minutes), each answering one question from the bank, the
title worded as that question.

For every video:

- **Title:** the bank question, verbatim.
- **Say the name out loud:** "I'm Jeff Pelton from Appropos, in Coeur d'Alene", so it's in the
  transcript.
- **Captions:** upload accurate captions, not just the auto ones
  (https://support.google.com/youtube/answer/2734796).
- **Chapters:** timestamps in the description (https://support.google.com/youtube/answer/9884579).
- **Link back:** the matching post first, then `https://appropos.ai`.
- Vendor and tool facts are dated, from the vendor's own pages (content guide, `ai-models`).

**First ten titles**

| # | Title (bank question) | Answered on site | Status |
|---|---|---|---|
| 1 | What is an AI agent, and when does a business need one? | `/blog/what-is-an-ai-agent/` | todo |
| 2 | What is the difference between an AI agent and a chatbot? | `/blog/what-is-an-ai-agent/` | todo |
| 3 | Where can Coeur d'Alene businesses get help with AI? | `/blog/coeur-dalene-business-ai-help/` | todo |
| 4 | Where should a small business start with AI? | gap | todo |
| 5 | ChatGPT vs Claude: which is better? | `/blog/chatgpt-vs-claude/` | todo |
| 6 | Is it safe to put company data into ChatGPT or Claude? | gap | todo |
| 7 | Can AI answer my business phone? | gap | todo |
| 8 | Should you reply to Google reviews with AI? | gap | todo |
| 9 | How do I automate a workflow with AI? | `/blog/how-to-automate-a-workflow-with-ai/` | todo |
| 10 | What is answer engine optimization? | `/blog/what-is-answer-engine-optimization/` | todo |

A meetup talk (section 3) recorded with the venue's permission can become a video too.

## 6. Directories

Honest listings only: the description above, the real service list (`src/lib/services.ts`), no
invented portfolio items, client counts or awards. **Reviews only from real clients**, asked for
after a finished project; never written or paid for by us.

| Directory | URL (own site) | The ask | Status |
|---|---|---|---|
| Clutch | https://clutch.co/ (*bot-protected*) | Free company profile; reviews from real clients only | todo |
| GoodFirms | https://www.goodfirms.co/ (*bot-protected*) | Free company profile | todo |
| DesignRush | https://www.designrush.com/ (*bot-protected*) | Free agency profile | todo |
| UpCity | https://upcity.com/ (*bot-protected*) | Free business profile | todo |
| Google Business Profile | see section 1 | Reviews from real clients only, after a project | todo |
| Bing Places | see section 1 | Same facts as Google | todo |
| Chamber directory | https://cdachamber.com/become-a-member/ | Comes with membership, if Jeff joins | todo |

Skip any directory that requires a paid placement to be listed at all, or that ranks by payment
without saying so.

## 7. Reddit and communities

Help as Jeff, under his own name, **always disclosing Appropos** when it is relevant ("I run
Appropos, a small AI and software studio here"). Answer the question asked; link a post only when
it answers it better than the comment can. **Never sockpuppets, vote games or planted
questions.** Follow each community's rules and Reddit's (https://redditinc.com/policies/reddit-rules).

| Community | URL | The ask | Status |
|---|---|---|---|
| r/CoeurdAlene | https://www.reddit.com/r/CoeurdAlene/ (*bot-protected*) | Read the rules; answer local tech and small-business questions; post the meetup only if the rules allow events | todo |
| r/Spokane | https://www.reddit.com/r/Spokane/ (*bot-protected*) | Same | todo |
| r/smallbusiness | https://www.reddit.com/r/smallbusiness/ (*bot-protected*) | Helpful answers on AI tools and automation; no self-promotion beyond disclosure | todo |

## 8. Placement log

One row per placement that is live: a listing, an article, a video, a talk listing, a comment
thread that names Appropos. Read it alongside the monthly AI-visibility panel
(`docs/ai-visibility-panel.md`, #15) to see which placements show up in AI answers.

| Date | Where | What it says | Link |
|---|---|---|---|
| | | | |

# Local AI and tech events calendar (`/events/`)

`https://appropos.ai/events/` lists AI and tech events in Coeur d'Alene, North Idaho and
Spokane. It has upcoming events, recurring groups and past events from the last 12 months.
A useful, locally specific page that stays current is the kind of thing other local sites
link to and mention (house standard, Part E). It only earns that while every entry is true.
**So the page is sourced, never guessed.**

A weekly cowboy run keeps it current (Jeff, 2026-12-07). The run follows this doc, and its
work items auto-merge. Anyone else editing the data by hand follows the same rules.

## How the page works

- **Data:** `src/content/events.json`. `src/lib/events.ts` validates it at build time, and
  any bad entry fails the build with the file, the entry and the field.
- **Upcoming or past** is decided at build time. An event is past once its `end` has gone by.
  An event with no `end` counts as two hours long. Upcoming shows soonest first. Past shows
  the last 365 days, newest first, inside a closed `<details>`. Older entries stay in the
  file but don't render.
- Production rebuilds on every push to `master`, and posts publish several times a week.
  The weekly events commit is a push too. So finished events move to Past within days even
  in a quiet week.
- **JSON-LD:** each upcoming event becomes an `Event` in an `ItemList`, built by
  `eventJsonLd()` in `src/lib/site.ts`. A group has no date, so it gets no `Event`. There's
  never an `offers` price. `isAccessibleForFree` is set only when `cost` is `free` or `paid`.
- **Last checked** on the page is the top-level `checkedOn`.
- **Sitemap:** `lastmod` for `/events/` is the git date of the data file (and of the page's
  code), so each "Events update" commit refreshes it.

## The data file

```json
{
  "checkedOn": "2026-12-06",
  "groups": [
    {
      "name": "Example AI Meetup",
      "schedule": "Monthly, usually the second Tuesday, 6 PM",
      "city": "Spokane",
      "online": false,
      "organizer": "Example AI Meetup",
      "url": "https://www.meetup.com/example-ai-meetup/",
      "description": "One plain sentence: who meets and what about.",
      "sourceCheckedOn": "2026-12-06"
    }
  ],
  "events": [
    {
      "title": "The event's own title",
      "start": "2027-01-12T18:00:00-08:00",
      "end": "2027-01-12T20:00:00-08:00",
      "venue": "Venue name",
      "address": "123 W Main Ave",
      "city": "Spokane",
      "online": false,
      "organizer": "Who runs it",
      "url": "https://organizer.example/event-page",
      "cost": "free",
      "description": "One plain sentence about what happens there.",
      "sourceCheckedOn": "2026-12-06",
      "recurring": "Example AI Meetup"
    }
  ]
}
```

The build fails on any of these:

- **Unknown or missing fields.** `end`, `address` and `recurring` are the only optional ones.
- **`url`.** It must be `https://`, and it must be the organizer's own page for that event or
  group: their Meetup event, their Eventbrite listing, or their own site's calendar. It can't be
  an aggregator or a news story.
- **`start` and `end`.** They're ISO date-times with an offset. Pacific is `-08:00` in winter
  and `-07:00` from the second Sunday in March to the first Sunday in November. `end` can't be
  before `start`. Leave `end` out when the organizer doesn't state it.
- **`city`.** It's one of Coeur d'Alene, Post Falls, Hayden, Sandpoint, Moscow, Spokane or
  Spokane Valley (`EVENT_CITIES` in `src/lib/site.ts`), or `null`. An in-person event
  (`online: false`) needs both a `venue` and a `city`. An online-only event has `venue: null`.
  A hybrid event has a venue, a city and `online: true`. `venue` is the venue's name and
  `address` its street address ("418 E Lakeside Ave"), which goes into the event's JSON-LD;
  `address` needs a `venue`. A venue with no name is its street address in `venue` alone.
- **`cost`.** It's `free`, `paid` or `unknown`, and it's `unknown` unless the organizer's page
  says.
- **`sourceCheckedOn` and `checkedOn`.** They're real `YYYY-MM-DD` dates, not after the build
  date.
- **`recurring`.** It must name a group in `groups`.
- **Duplicates.** No two events can share the same title and start, and no two groups can
  share a name.

## Scope

- **Region:** the cities above, plus online events run by an organizer based in the region.
  It doesn't cover Seattle, Boise or national webinars.
- **Topics:** AI, machine learning, software development, and tech or startup events. It
  includes AI-for-business workshops (an SBDC or library class on using AI, for example).
  General business mixers stay out unless the organizer bills them as tech-focused.
- **Appropos's own events:** once the meetup in `docs/marketing/outreach.md` exists, it's
  listed like any other, with no special placement.

## Sources to check

Check each source every run, and note in the summary any you couldn't reach:

- **Meetup:** searches for "AI", "machine learning", "tech", "developers" and "startup" near
  Coeur d'Alene, ID and Spokane, WA, plus each group already in `groups`.
- **Eventbrite:** the same searches for Coeur d'Alene and Spokane.
- **North Idaho SBDC** (Idaho SBDC trainings calendar, North region) and **NIC Workforce
  Training** (North Idaho College).
- **Chambers:** the Coeur d'Alene Area Chamber of Commerce and Greater Spokane Inc.
- **Startup Spokane** and its partners' calendars.
- **Universities:** Gonzaga, WSU Spokane, EWU and the University of Idaho (Moscow) event
  calendars.
- **Libraries:** Spokane Public Library, Spokane County Library District, Coeur d'Alene Public
  Library and the Community Library Network (Kootenai and Shoshone counties).

## Rules

1. **Add only what the organizer's own page confirms:** the title, the date and time, the
   venue and the cost. If a detail isn't stated there, leave it out (`end`), or mark it
   `unknown` (`cost`). Never guess a date, and never infer "probably the second Tuesday again".
2. **Re-check every upcoming event and every group** on its organizer's page each run. Update
   anything that changed, then set its `sourceCheckedOn` to today.
   - If an event was cancelled, remove it.
   - If a page has gone and the event can't be confirmed anywhere else from the organizer,
     remove it.
3. **Groups must be active.** Keep a group only if it has held or announced an event in the
   last ~6 months. Remove a dormant one, and say so in the summary.
4. **Dated sessions of a group** go in `events` with `recurring` set to the group's name, but
   only once the organizer has posted that session.
5. **Descriptions** are one plain, factual sentence: what happens and who it's for. Don't
   use hype or copy marketing claims.
6. **Prune:** delete events that ended more than 12 months ago.
7. **Always bump `checkedOn`** to today, even when nothing else changed.
8. **Run the gate:** `npm run lint`, `npm run build` and `npm run typecheck:functions`.
9. **Commit only `src/content/events.json`**, with the subject `Events update <YYYY-MM-DD>`.
   In the summary, list events added, changed and removed, each with its source URL, and the
   sources you couldn't reach.

## Scheduled-run prompt

This is the prompt for the weekly cowboy schedule. Create the schedule in cowboy and paste the
prompt in as it stands:

> Run the weekly events update for appropos.ai. Follow `docs/events.md` → "Sources to check"
> and "Rules" exactly. Add or update an event only after reading its organizer's own page, and
> never guess a date, time, venue or cost. Re-check every listed event and group, remove
> cancelled or dormant ones, prune events older than 12 months and bump `checkedOn`. Run the
> gate, then commit `src/content/events.json` as `Events update <today's date>`. In your
> summary list the events added, changed and removed, each with its source URL, and the
> sources you couldn't reach.

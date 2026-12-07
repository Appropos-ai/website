import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Mail, Repeat } from "lucide-react";
import { BlogShell, Breadcrumbs, JsonLd } from "@/components/blog";
import { formatDate } from "@/lib/blog";
import { topicPath } from "@/lib/blog-topics";
import {
  COST_LABELS,
  eventDateParts,
  eventPlace,
  formatEventTime,
  getEvents,
  type LocalEvent,
} from "@/lib/events";
import { cardPath } from "@/lib/share-card";
import { BUSINESS, EVENTS_PATH, eventsPageJsonLd, LOCAL_PATH, shareMetadata, SITE_NAME } from "@/lib/site";

// The local AI and tech events calendar. Data: src/content/events.json, validated by
// src/lib/events.ts, which also splits it into upcoming and past by the build time.
// Kept current by a weekly run that follows docs/events.md: sourced events only, each
// confirmed on its organizer's own page, never a guessed date.
const title = "AI & Tech Events in Coeur d'Alene & Spokane";
const description =
  "Upcoming AI and tech events, meetups and workshops in Coeur d'Alene, Post Falls, Sandpoint, Moscow and Spokane, each linked to its organizer's own page.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "./" },
  ...shareMetadata({
    title: `${title} | ${SITE_NAME}`,
    description,
    imageAlt: `${title}: ${SITE_NAME}`,
    image: cardPath(EVENTS_PATH),
  }),
};

const linkClass = "text-primary hover:underline";
const suggestHref = `mailto:${BUSINESS.email}?subject=${encodeURIComponent("Event for appropos.ai/events")}`;

function EventCard({ event, past = false }: { event: LocalEvent; past?: boolean }) {
  const date = eventDateParts(event);
  return (
    <li
      className={`flex flex-col gap-4 rounded-2xl border border-border bg-card sm:flex-row sm:items-start ${
        past ? "p-4 opacity-80" : "p-6"
      }`}
    >
      <time
        dateTime={date.iso}
        className={`flex flex-shrink-0 flex-row items-baseline gap-2 self-start rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 text-primary sm:w-20 sm:flex-col sm:items-center sm:gap-0 sm:px-2 ${
          past ? "sm:py-2" : "sm:py-3"
        }`}
      >
        <span className="text-sm font-semibold uppercase tracking-wide">{date.month}</span>
        <span className={`font-bold leading-none ${past ? "text-xl" : "text-3xl"}`}>{date.day}</span>
      </time>
      <div className="min-w-0 flex-1">
        <h3 className={`mb-2 font-semibold ${past ? "text-base" : "text-lg"}`}>{event.title}</h3>
        <p className="mb-2 text-sm text-foreground-secondary">
          {formatEventTime(event)}
          <span aria-hidden="true"> · </span>
          {event.venue ? `${event.venue}, ${event.address ? `${event.address}, ` : ""}` : ""}
          {eventPlace(event)}
        </p>
        <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-foreground-secondary">
          <span>By {event.organizer}</span>
          <span
            className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
              event.cost === "free"
                ? "border-secondary/40 bg-secondary/10 text-secondary"
                : "border-border text-foreground-secondary"
            }`}
          >
            {COST_LABELS[event.cost]}
          </span>
        </p>
        {!past && <p className="mb-3 leading-relaxed text-foreground-secondary">{event.description}</p>}
        <a
          href={event.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          Event page
          <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only">: {event.title} (opens in a new tab)</span>
        </a>
      </div>
    </li>
  );
}

export default function EventsPage() {
  const { checkedOn, groups, upcoming, past } = getEvents();
  return (
    <BlogShell size="md">
      <JsonLd nodes={eventsPageJsonLd({ name: `${title} | ${SITE_NAME}`, description, upcoming, groups })} />
      <Breadcrumbs crumbs={[{ name: "Home", path: "/" }, { name: "Events", path: EVENTS_PATH }]} />

      <header className="mb-12 max-w-3xl">
        <h1 className="mb-6 text-4xl font-bold leading-tight sm:text-5xl">
          AI &amp; tech events in <span className="gradient-text">Coeur d&apos;Alene, North Idaho &amp; Spokane</span>
        </h1>
        <p className="rounded-2xl border border-border bg-card p-6 text-lg leading-relaxed text-foreground-secondary">
          <strong className="text-foreground">In short:</strong> AI and tech events in the Inland Northwest happen in
          Coeur d&apos;Alene, Post Falls, Hayden, Sandpoint and Moscow in Idaho and in Spokane and Spokane Valley in
          Washington, plus online sessions run by groups based here. This page lists the upcoming ones we could
          confirm on each organizer&apos;s own page, and the standing groups that meet regularly. Always check the
          organizer&apos;s page before you go: dates and venues change.
        </p>
        <p className="mt-4 text-sm text-foreground-secondary">
          Last checked <time dateTime={checkedOn}>{formatDate(checkedOn)}</time>. Times are Pacific.
        </p>
      </header>

      <section aria-labelledby="upcoming" className="mb-14">
        <h2 id="upcoming" className="mb-6 text-2xl font-bold md:text-3xl">
          Upcoming events
        </h2>
        {upcoming.length > 0 ? (
          <ul className="space-y-4">
            {upcoming.map((e) => (
              <EventCard key={`${e.title}-${e.start}`} event={e} />
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-border bg-card p-6 text-foreground-secondary">
            No upcoming events are listed right now; see the recurring groups below.
          </p>
        )}
      </section>

      <section aria-labelledby="recurring" className="mb-14">
        <h2 id="recurring" className="mb-6 text-2xl font-bold md:text-3xl">
          Recurring groups
        </h2>
        {groups.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {groups.map((g) => (
              <li key={g.name} className="flex flex-col rounded-2xl border border-border bg-card p-6">
                <h3 className="mb-2 flex items-start gap-2 text-lg font-semibold">
                  <Repeat size={18} className="mt-1 flex-shrink-0 text-secondary" aria-hidden="true" />
                  {g.name}
                </h3>
                <p className="mb-1 text-sm text-foreground">{g.schedule}</p>
                <p className="mb-3 text-sm text-foreground-secondary">
                  {eventPlace(g)} <span aria-hidden="true">·</span> By {g.organizer}
                </p>
                <p className="mb-4 flex-1 leading-relaxed text-foreground-secondary">{g.description}</p>
                <a
                  href={g.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  Group page
                  <ExternalLink size={14} aria-hidden="true" />
                  <span className="sr-only">: {g.name} (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-border bg-card p-6 text-foreground-secondary">
            No standing groups are listed yet.
          </p>
        )}
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past" className="mb-14">
          <h2 id="past" className="mb-6 text-2xl font-bold md:text-3xl">
            Past events
          </h2>
          <details className="group rounded-2xl border border-border bg-card/50 p-4">
            <summary className="cursor-pointer select-none font-medium text-foreground-secondary hover:text-foreground">
              Show {past.length} past {past.length === 1 ? "event" : "events"} from the last 12 months
            </summary>
            <ul className="mt-4 space-y-3">
              {past.map((e) => (
                <EventCard key={`${e.title}-${e.start}`} event={e} past />
              ))}
            </ul>
          </details>
        </section>
      )}

      <section aria-labelledby="suggest" className="mb-14 rounded-2xl border border-primary/30 bg-primary/5 p-6">
        <h2 id="suggest" className="mb-3 text-2xl font-bold">
          Suggest an event
        </h2>
        <p className="mb-4 leading-relaxed text-foreground-secondary">
          Running or attending an AI or tech event in North Idaho or Spokane? Send the organizer&apos;s page and
          we&apos;ll add it once the details are confirmed there.
        </p>
        <a href={suggestHref} className="inline-flex items-center gap-2 font-medium text-primary hover:underline">
          <Mail size={16} aria-hidden="true" />
          {BUSINESS.email}
        </a>
      </section>

      <p className="text-foreground-secondary">
        {SITE_NAME} is an AI and software studio in Coeur d&apos;Alene; see{" "}
        <Link href={LOCAL_PATH} className={linkClass}>
          AI and software development in Coeur d&apos;Alene
        </Link>{" "}
        and the <Link href={topicPath("coeur-dalene-tech")} className={linkClass}>Coeur d&apos;Alene tech</Link> posts
        on the blog.
      </p>
    </BlogShell>
  );
}

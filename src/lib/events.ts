import fs from "node:fs";
import path from "node:path";
import { EVENT_CITIES, type EventCity } from "@/lib/site";

// The local AI and tech events calendar (/events/). The data is src/content/events.json,
// read and validated at build time: a bad entry fails the build. Events are split into
// upcoming and past by comparing them with the build time, so a weekly build moves
// finished events to Past without anyone editing the file. How the file is kept up to
// date (sources, rules, the weekly run) is in docs/events.md.

const EVENTS_FILE = "src/content/events.json";

// Times on the page are Pacific: every city in the region is on it.
export const EVENTS_TIME_ZONE = "America/Los_Angeles";

export type EventCost = "free" | "paid" | "unknown";
const COSTS: readonly EventCost[] = ["free", "paid", "unknown"];

// A standing group or program with a usual schedule (a monthly meetup, say). It has no
// fixed date, so it is listed as text and gets no Event JSON-LD.
export type EventGroup = {
  name: string;
  schedule: string;
  city: EventCity | null;
  online: boolean;
  organizer: string;
  url: string;
  description: string;
  sourceCheckedOn: string; // YYYY-MM-DD
};

export type LocalEvent = {
  title: string;
  start: string; // ISO 8601 date-time with offset
  end?: string;
  venue: string | null; // the venue's name (or its street address when it has no name)
  address?: string; // the street address, e.g. "418 E Lakeside Ave"; needs a venue
  city: EventCity | null;
  online: boolean;
  organizer: string;
  url: string; // the organizer's own page for the event
  cost: EventCost;
  description: string;
  sourceCheckedOn: string; // YYYY-MM-DD
  recurring?: string; // the name of the group this session belongs to
};

export type EventsData = { checkedOn: string; groups: EventGroup[]; events: LocalEvent[] };

class EventsError extends Error {
  constructor(where: string, message: string) {
    super(`${EVENTS_FILE} ${where}: ${message}`);
  }
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
// Hours 00–23, minutes and seconds 00–59: Date.parse would roll T24:00 over to the next day.
const DATE_TIME_RE = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

// A real calendar date in YYYY-MM-DD form (2027-02-30 fails).
function isRealDate(s: string): boolean {
  return DATE_RE.test(s) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
}

// The build date (UTC), as in src/lib/blog.ts.
function today(): string {
  return new Date().toISOString().slice(0, 10);
}

type Obj = Record<string, unknown>;

function checkFields(where: string, o: unknown, required: string[], optional: string[]): Obj {
  if (typeof o !== "object" || o === null || Array.isArray(o)) throw new EventsError(where, "must be an object");
  const obj = o as Obj;
  for (const key of Object.keys(obj)) {
    if (!required.includes(key) && !optional.includes(key)) throw new EventsError(where, `unknown field \`${key}\``);
  }
  for (const key of required) {
    if (!(key in obj)) throw new EventsError(where, `\`${key}\` is required`);
  }
  return obj;
}

function str(where: string, field: string, value: unknown): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new EventsError(where, `\`${field}\` must be a non-empty string`);
  }
  return value.trim();
}

function strOrNull(where: string, field: string, value: unknown): string | null {
  return value === null ? null : str(where, field, value);
}

function bool(where: string, field: string, value: unknown): boolean {
  if (typeof value !== "boolean") throw new EventsError(where, `\`${field}\` must be true or false`);
  return value;
}

function url(where: string, value: unknown): string {
  const s = str(where, "url", value);
  let parsed: URL;
  try {
    parsed = new URL(s);
  } catch {
    throw new EventsError(where, `\`url\` is not a URL: ${s}`);
  }
  if (parsed.protocol !== "https:") throw new EventsError(where, `\`url\` must be https://: ${s}`);
  return s;
}

function checkedOn(where: string, field: string, value: unknown): string {
  const s = str(where, field, value);
  if (!isRealDate(s)) throw new EventsError(where, `\`${field}\` must be a real date in YYYY-MM-DD form (got ${s})`);
  if (s > today()) throw new EventsError(where, `\`${field}\` is after the build date: ${s}`);
  return s;
}

function dateTime(where: string, field: string, value: unknown): string {
  const s = str(where, field, value);
  const m = DATE_TIME_RE.exec(s);
  if (!m || !isRealDate(m[1]) || Number.isNaN(Date.parse(s))) {
    throw new EventsError(where, `\`${field}\` must be an ISO date-time with an offset, e.g. 2027-01-14T18:00:00-08:00 (got ${s})`);
  }
  return s;
}

function city(where: string, value: unknown): EventCity | null {
  const s = strOrNull(where, "city", value);
  if (s !== null && !(s in EVENT_CITIES)) {
    throw new EventsError(where, `\`city\` must be one of ${Object.keys(EVENT_CITIES).join(", ")}, or null (got ${s})`);
  }
  return s as EventCity | null;
}

function validateGroup(o: unknown, i: number): EventGroup {
  const where = `groups[${i}]`;
  const g = checkFields(
    where,
    o,
    ["name", "schedule", "city", "online", "organizer", "url", "description", "sourceCheckedOn"],
    [],
  );
  const group: EventGroup = {
    name: str(where, "name", g.name),
    schedule: str(where, "schedule", g.schedule),
    city: city(where, g.city),
    online: bool(where, "online", g.online),
    organizer: str(where, "organizer", g.organizer),
    url: url(where, g.url),
    description: str(where, "description", g.description),
    sourceCheckedOn: checkedOn(where, "sourceCheckedOn", g.sourceCheckedOn),
  };
  if (!group.online && group.city === null) throw new EventsError(where, "an in-person group needs a `city`");
  return group;
}

function validateEvent(o: unknown, i: number, groupNames: Set<string>): LocalEvent {
  const where = `events[${i}]`;
  const e = checkFields(
    where,
    o,
    ["title", "start", "venue", "city", "online", "organizer", "url", "cost", "description", "sourceCheckedOn"],
    ["end", "recurring", "address"],
  );
  const event: LocalEvent = {
    title: str(where, "title", e.title),
    start: dateTime(where, "start", e.start),
    venue: strOrNull(where, "venue", e.venue),
    city: city(where, e.city),
    online: bool(where, "online", e.online),
    organizer: str(where, "organizer", e.organizer),
    url: url(where, e.url),
    cost: e.cost as EventCost,
    description: str(where, "description", e.description),
    sourceCheckedOn: checkedOn(where, "sourceCheckedOn", e.sourceCheckedOn),
  };
  if (!COSTS.includes(event.cost)) {
    throw new EventsError(where, `\`cost\` must be one of ${COSTS.join(", ")} (got ${JSON.stringify(e.cost)})`);
  }
  if (e.end !== undefined) {
    event.end = dateTime(where, "end", e.end);
    if (Date.parse(event.end) < Date.parse(event.start)) throw new EventsError(where, "`end` is before `start`");
  }
  if (e.address !== undefined) {
    event.address = str(where, "address", e.address);
    if (event.venue === null) throw new EventsError(where, "an event with an `address` needs a `venue`");
  }
  if (e.recurring !== undefined) {
    event.recurring = str(where, "recurring", e.recurring);
    if (!groupNames.has(event.recurring)) {
      throw new EventsError(where, `\`recurring\` must name a group in \`groups\` (got ${event.recurring})`);
    }
  }
  if (!event.online && (event.venue === null || event.city === null)) {
    throw new EventsError(where, "an in-person event needs a `venue` and a `city`");
  }
  if (event.venue !== null && event.city === null) throw new EventsError(where, "an event with a `venue` needs a `city`");
  return event;
}

export function validateEvents(raw: unknown): EventsData {
  const top = checkFields("(top level)", raw, ["checkedOn", "groups", "events"], []);
  if (!Array.isArray(top.groups)) throw new EventsError("(top level)", "`groups` must be an array");
  if (!Array.isArray(top.events)) throw new EventsError("(top level)", "`events` must be an array");
  const groups = top.groups.map(validateGroup);
  const groupNames = new Set<string>();
  for (const g of groups) {
    if (groupNames.has(g.name)) throw new EventsError("groups", `duplicate group name: ${g.name}`);
    groupNames.add(g.name);
  }
  const events = top.events.map((e, i) => validateEvent(e, i, groupNames));
  const keys = new Set<string>();
  for (const e of events) {
    const key = `${e.title}\u0000${Date.parse(e.start)}`;
    if (keys.has(key)) throw new EventsError("events", `duplicate event: ${e.title} at ${e.start}`);
    keys.add(key);
  }
  return { checkedOn: checkedOn("(top level)", "checkedOn", top.checkedOn), groups, events };
}

function readEvents(): EventsData {
  const file = path.join(process.cwd(), EVENTS_FILE);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    throw new EventsError("", `could not be read as JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
  return validateEvents(raw);
}

// An event with no `end` counts as two hours long when deciding whether it has finished.
const DEFAULT_LENGTH_MS = 2 * 60 * 60 * 1000;
// Past events older than this don't render; the weekly run prunes them from the file.
const PAST_WINDOW_MS = 365 * 24 * 60 * 60 * 1000;

export function eventEnd(e: LocalEvent): number {
  return e.end ? Date.parse(e.end) : Date.parse(e.start) + DEFAULT_LENGTH_MS;
}

export type EventsPage = {
  checkedOn: string;
  groups: EventGroup[];
  upcoming: LocalEvent[]; // soonest first; includes events in progress
  past: LocalEvent[]; // most recent first, the last 12 months
};

// The page's sections as of `now` (the build time).
export function getEvents(now: Date = new Date()): EventsPage {
  const data = readEvents();
  const t = now.getTime();
  const byStart = (a: LocalEvent, b: LocalEvent) => Date.parse(a.start) - Date.parse(b.start);
  return {
    checkedOn: data.checkedOn,
    groups: data.groups,
    upcoming: data.events.filter((e) => eventEnd(e) >= t).sort(byStart),
    past: data.events
      .filter((e) => eventEnd(e) < t && eventEnd(e) >= t - PAST_WINDOW_MS)
      .sort((a, b) => byStart(b, a)),
  };
}

// "Thu, Jan 14, 2027, 6:00 – 8:00 PM PT", or a range across days for a multi-day event.
export function formatEventTime(e: LocalEvent): string {
  const fmt = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: EVENTS_TIME_ZONE,
  });
  const start = new Date(e.start);
  return `${e.end ? fmt.formatRange(start, new Date(e.end)) : fmt.format(start)} PT`;
}

// The date block on an event card: { month: "Jan", day: "14" } in Pacific time.
export function eventDateParts(e: LocalEvent): { month: string; day: string; iso: string } {
  const start = new Date(e.start);
  const part = (opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { ...opts, timeZone: EVENTS_TIME_ZONE }).format(start);
  return { month: part({ month: "short" }), day: part({ day: "numeric" }), iso: e.start };
}

// "Spokane, WA", "Online", or "Coeur d'Alene, ID and online". An event with no venue is
// online-only even if its organizer's city is set; a group has no venue field.
export function eventPlace(e: { venue?: string | null; city: EventCity | null; online: boolean }): string {
  const city = e.city && e.venue !== null ? `${e.city}, ${EVENT_CITIES[e.city]}` : null;
  if (city && e.online) return `${city} and online`;
  return city ?? "Online";
}

export const COST_LABELS: Record<EventCost, string> = { free: "Free", paid: "Paid", unknown: "Cost not stated" };

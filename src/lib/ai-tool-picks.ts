import fs from "node:fs";
import path from "node:path";
import { getAiPricing } from "@/lib/ai-pricing";
import {
  BUDGETS,
  type Fact,
  type FreeTier,
  JOBS,
  type JobNote,
  pickTools,
  type RelatedLink,
  type Rule,
  SENSITIVITIES,
  SUITES,
  type Tool,
  type ToolPicks,
  type ToolPrice,
} from "@/lib/ai-tool-pick";
import { getAllPosts, isPublished, postPath } from "@/lib/blog";
import { getGlossary } from "@/lib/glossary";
import { GLOSSARY_PATH } from "@/lib/paths";

// The AI tool picker's recommendation rules (/tools/ai-tool-picker/). The data is
// src/content/ai-tool-picks.json, read and validated at build time: a bad entry fails the
// build. Every capability, data-terms or price statement carries the vendor page it was
// read on and the date (docs/content-guide.md, "Free tools"). Prices are never copied into
// this file: a tool names its plan in src/content/ai-pricing.json by `pricingPlanId`.

const PICKS_FILE = "src/content/ai-tool-picks.json";

class PicksError extends Error {
  constructor(where: string, message: string) {
    super(`${PICKS_FILE} ${where}: ${message}`);
  }
}

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type Obj = Record<string, unknown>;

function checkFields(where: string, o: unknown, required: string[], optional: string[]): Obj {
  if (typeof o !== "object" || o === null || Array.isArray(o)) throw new PicksError(where, "must be an object");
  const obj = o as Obj;
  for (const key of Object.keys(obj)) {
    if (!required.includes(key) && !optional.includes(key)) throw new PicksError(where, `unknown field \`${key}\``);
  }
  for (const key of required) {
    if (!(key in obj)) throw new PicksError(where, `\`${key}\` is required`);
  }
  return obj;
}

function str(where: string, field: string, value: unknown): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new PicksError(where, `\`${field}\` must be a non-empty string`);
  }
  return value.trim();
}

function httpsUrl(where: string, field: string, value: unknown): string {
  const s = str(where, field, value);
  let url: URL;
  try {
    url = new URL(s);
  } catch {
    throw new PicksError(where, `\`${field}\` is not a URL: ${s}`);
  }
  if (url.protocol !== "https:") throw new PicksError(where, `\`${field}\` must be https://: ${s}`);
  return s;
}

// A real YYYY-MM-DD date, not after tomorrow in UTC (a day of slack for builds that run in a
// time zone behind UTC's date).
function checkedOn(where: string, value: unknown): string {
  const s = str(where, "checkedOn", value);
  const d = new Date(`${s}T00:00:00Z`);
  if (!DATE_RE.test(s) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) {
    throw new PicksError(where, `\`checkedOn\` must be a real YYYY-MM-DD date (got ${s})`);
  }
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  if (s > tomorrow) throw new PicksError(where, `\`checkedOn\` is in the future (${s})`);
  return s;
}

function fact(where: string, o: unknown, extra: string[] = []): Fact & Obj {
  const f = checkFields(where, o, ["text", "sourceUrl", "checkedOn", ...extra.filter((e) => !e.endsWith("?"))], extra.filter((e) => e.endsWith("?")).map((e) => e.slice(0, -1)));
  return { ...f, text: str(where, "text", f.text), sourceUrl: httpsUrl(where, "sourceUrl", f.sourceUrl), checkedOn: checkedOn(where, f.checkedOn) };
}

function oneOf<T extends string>(where: string, field: string, value: unknown, options: readonly { value: T }[]): T {
  const allowed = options.map((o) => o.value);
  if (typeof value !== "string" || !allowed.includes(value as T)) {
    throw new PicksError(where, `\`${field}\` must be one of ${allowed.join(", ")} (got ${JSON.stringify(value)})`);
  }
  return value as T;
}

function listOf<T extends string>(where: string, field: string, value: unknown, options: readonly { value: T }[]): T[] {
  if (!Array.isArray(value) || value.length === 0) throw new PicksError(where, `\`${field}\` must be a non-empty array`);
  return value.map((v) => oneOf(where, field, v, options));
}

const PAID_SUITES = SUITES.filter((s) => s.value !== "neither");

// `posts` maps a published post's slug to its title; `allPosts` holds every post's slug,
// drafts and future-dated posts included.
type Links = { glossary: Map<string, string>; posts: Map<string, string>; allPosts: Set<string> };

// A rule's or note's `glossary` (a term slug) or `post` (a post's slug), as a link. A post that
// exists but isn't published yet (a draft, or dated after the build) gets no link until it is,
// like the glossary's `relatedPost`; only a slug with no post at all fails the build.
function related(where: string, o: Obj, links: Links): RelatedLink | undefined {
  if (o.glossary !== undefined && o.post !== undefined) throw new PicksError(where, "give `glossary` or `post`, not both");
  if (o.glossary !== undefined) {
    const slug = str(where, "glossary", o.glossary);
    const term = links.glossary.get(slug);
    if (!term) throw new PicksError(where, `\`glossary\` is not a term in src/content/glossary.json: ${slug}`);
    return { href: `${GLOSSARY_PATH}#${slug}`, label: `Glossary: ${term}` };
  }
  if (o.post !== undefined) {
    const slug = str(where, "post", o.post);
    if (!links.allPosts.has(slug)) throw new PicksError(where, `\`post\` names no post in src/content/blog/: ${slug}`);
    const title = links.posts.get(slug);
    return title ? { href: postPath(slug), label: title } : undefined;
  }
  return undefined;
}

function validateTool(o: unknown, i: number, plans: Map<string, ToolPrice>): Tool {
  const where = `tools[${i}]`;
  const t = checkFields(
    where,
    o,
    ["id", "name", "vendor", "url", "startPlan", "dataTerms"],
    ["suite", "pricingPlanId", "includedNote", "freeTier", "regulated"],
  );
  const id = str(where, "id", t.id);
  const at = `${where} (${id})`;
  if (!ID_RE.test(id)) throw new PicksError(at, "`id` must be kebab-case");
  if ((t.pricingPlanId === undefined) === (t.includedNote === undefined)) {
    throw new PicksError(at, "give exactly one of `pricingPlanId` (a plan in ai-pricing.json) or `includedNote`");
  }
  let price: ToolPrice;
  if (t.pricingPlanId !== undefined) {
    const planId = str(at, "pricingPlanId", t.pricingPlanId);
    const plan = plans.get(planId);
    if (!plan) throw new PicksError(at, `\`pricingPlanId\` is not a plan id in src/content/ai-pricing.json: ${planId}`);
    price = plan;
  } else {
    price = { kind: "included", ...pickFact(fact(`${at} includedNote`, t.includedNote)) };
  }
  const tool: Tool = {
    id,
    name: str(at, "name", t.name),
    vendor: str(at, "vendor", t.vendor),
    url: httpsUrl(at, "url", t.url),
    startPlan: str(at, "startPlan", t.startPlan),
    price,
    dataTerms: pickFact(fact(`${at} dataTerms`, t.dataTerms)),
  };
  if (t.suite !== undefined) tool.suite = oneOf(at, "suite", t.suite, PAID_SUITES);
  if (price.kind === "included" && !tool.suite) throw new PicksError(at, "a tool with `includedNote` needs the `suite` it comes with");
  if (t.freeTier !== undefined) {
    const w = `${at} freeTier`;
    const f = fact(w, t.freeTier, ["name", "businessData", "suite?"]);
    if (typeof f.businessData !== "boolean") throw new PicksError(w, "`businessData` must be true or false");
    const free: FreeTier = { ...pickFact(f), name: str(w, "name", f.name), businessData: f.businessData };
    if (f.suite !== undefined) {
      free.suite = oneOf(w, "suite", f.suite, PAID_SUITES);
      // A suite-only free tier belongs to a tool of that suite.
      if (free.suite !== tool.suite) {
        throw new PicksError(w, `\`suite\` must match the tool's own \`suite\` (got ${free.suite}, tool has ${tool.suite ?? "none"})`);
      }
    }
    tool.freeTier = free;
  }
  if (t.regulated !== undefined) {
    const w = `${at} regulated`;
    const r = fact(w, t.regulated, ["startPlanQualifies"]);
    if (typeof r.startPlanQualifies !== "boolean") throw new PicksError(w, "`startPlanQualifies` must be true or false");
    tool.regulated = { ...pickFact(r), startPlanQualifies: r.startPlanQualifies };
  }
  return tool;
}

function pickFact(f: Fact): Fact {
  return { text: f.text, sourceUrl: f.sourceUrl, checkedOn: f.checkedOn };
}

function validateRule(o: unknown, i: number, tools: Map<string, Tool>, links: Links): Rule {
  const where = `rules[${i}]`;
  const r = checkFields(where, o, ["job", "tool", "rank", "reason", "sourceUrl", "checkedOn"], ["when", "onFreeTier", "glossary", "post"]);
  const job = oneOf(where, "job", r.job, JOBS);
  const toolId = str(where, "tool", r.tool);
  const at = `${where} (${job}, ${toolId})`;
  const tool = tools.get(toolId);
  if (!tool) throw new PicksError(at, `\`tool\` is not a tool id: ${toolId}`);
  if (typeof r.rank !== "number" || !Number.isInteger(r.rank) || r.rank < 1) {
    throw new PicksError(at, "`rank` must be a whole number, 1 or more (1 is the best fit)");
  }
  const when: Rule["when"] = {};
  if (r.when !== undefined) {
    const w = checkFields(`${at} when`, r.when, [], ["suite", "budget", "sensitivity"]);
    if (w.suite !== undefined) when.suite = listOf(at, "when.suite", w.suite, SUITES);
    if (w.budget !== undefined) when.budget = listOf(at, "when.budget", w.budget, BUDGETS);
    if (w.sensitivity !== undefined) when.sensitivity = listOf(at, "when.sensitivity", w.sensitivity, SENSITIVITIES);
  }
  // A suite's own tool is recommended only to visitors on that suite.
  if (tool.suite && !(when.suite?.length === 1 && when.suite[0] === tool.suite)) {
    throw new PicksError(at, `a rule for ${tool.name} needs \`when.suite\` of exactly ["${tool.suite}"]`);
  }
  const rule: Rule = {
    job,
    when,
    tool: toolId,
    rank: r.rank,
    reason: str(at, "reason", r.reason),
    sourceUrl: httpsUrl(at, "sourceUrl", r.sourceUrl),
    checkedOn: checkedOn(at, r.checkedOn),
    onFreeTier: false,
  };
  if (r.onFreeTier !== undefined) {
    if (typeof r.onFreeTier !== "boolean") throw new PicksError(at, "`onFreeTier` must be true or false");
    if (r.onFreeTier && !tool.freeTier) throw new PicksError(at, `\`onFreeTier\` is set but ${tool.name} has no \`freeTier\``);
    rule.onFreeTier = r.onFreeTier;
  }
  const link = related(at, r, links);
  if (link) rule.related = link;
  return rule;
}

function validateJobNote(o: unknown, i: number, links: Links): JobNote {
  const where = `jobNotes[${i}]`;
  const n = checkFields(where, o, ["job", "text"], ["sourceUrl", "checkedOn", "glossary", "post"]);
  const note: JobNote = { job: oneOf(where, "job", n.job, JOBS), text: str(where, "text", n.text) };
  if ((n.sourceUrl === undefined) !== (n.checkedOn === undefined)) {
    throw new PicksError(where, "give `sourceUrl` and `checkedOn` together");
  }
  if (n.sourceUrl !== undefined) {
    note.source = { sourceUrl: httpsUrl(where, "sourceUrl", n.sourceUrl), checkedOn: checkedOn(where, n.checkedOn) };
  }
  const link = related(where, n, links);
  if (link) note.related = link;
  return note;
}

export function validatePicks(raw: unknown, plans: Map<string, ToolPrice>, links: Links): ToolPicks {
  const top = checkFields("(top level)", raw, ["tools", "rules", "jobNotes"], []);
  for (const key of ["tools", "rules"] as const) {
    if (!Array.isArray(top[key]) || top[key].length === 0) throw new PicksError("(top level)", `\`${key}\` must be a non-empty array`);
  }
  if (!Array.isArray(top.jobNotes)) throw new PicksError("(top level)", "`jobNotes` must be an array");
  const tools = (top.tools as unknown[]).map((t, i) => validateTool(t, i, plans));
  const byId = new Map<string, Tool>();
  for (const t of tools) {
    if (byId.has(t.id)) throw new PicksError("tools", `duplicate id: ${t.id}`);
    byId.set(t.id, t);
  }
  const rules = (top.rules as unknown[]).map((r, i) => validateRule(r, i, byId, links));
  const jobNotes = (top.jobNotes as unknown[]).map((n, i) => validateJobNote(n, i, links));
  const noted = new Set<string>();
  for (const n of jobNotes) {
    if (noted.has(n.job)) throw new PicksError("jobNotes", `more than one note for ${n.job}`);
    noted.add(n.job);
  }
  for (const t of tools) {
    if (!rules.some((r) => r.tool === t.id)) throw new PicksError("tools", `${t.id} is in no rule`);
  }
  const data = { tools, rules, jobNotes };
  // Every combination of answers must get at least one pick.
  for (const job of JOBS)
    for (const suite of SUITES)
      for (const budget of BUDGETS)
        for (const sensitivity of SENSITIVITIES) {
          if (pickTools(data, { job: job.value, suite: suite.value, budget: budget.value, sensitivity: sensitivity.value }).picks.length === 0) {
            throw new PicksError("rules", `no pick for ${job.value} / ${suite.value} / ${budget.value} / ${sensitivity.value}`);
          }
        }
  return data;
}

// The slugs every rule and job note names in `post`, read straight from the file (the sitemap
// dates the picker from them; getAiToolPicks() validates them).
export function linkedPostSlugs(): Set<string> {
  const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), PICKS_FILE), "utf8")) as { rules?: Obj[]; jobNotes?: Obj[] };
  const slugs = [...(raw.rules ?? []), ...(raw.jobNotes ?? [])].map((o) => o.post);
  return new Set(slugs.filter((s): s is string => typeof s === "string").map((s) => s.trim()));
}

// The tools, rules and job notes, in file order, with prices and related links resolved.
export async function getAiToolPicks(): Promise<ToolPicks> {
  const file = path.join(process.cwd(), PICKS_FILE);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    throw new PicksError("", `could not be read as JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
  const plans = new Map<string, ToolPrice>(
    getAiPricing().plans.map((p) => [
      p.id,
      {
        kind: "plan",
        planId: p.id,
        annual: p.annual,
        monthly: p.monthly,
        ...(p.note ? { note: p.note } : {}),
        sourceUrl: p.sourceUrl,
        checkedOn: p.checkedOn,
      },
    ]),
  );
  const allPosts = await getAllPosts();
  const links: Links = {
    glossary: new Map(getGlossary().map((t) => [t.slug, t.term])),
    posts: new Map(allPosts.filter((p) => isPublished(p)).map((p) => [p.slug, p.title])),
    allPosts: new Set(allPosts.map((p) => p.slug)),
  };
  return validatePicks(raw, plans, links);
}

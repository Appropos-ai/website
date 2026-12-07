// The AI tool picker's types, questions and matching (/tools/ai-tool-picker/). Pure, with
// no Node imports, so the server page (its "best tool by job" table) and the client picker
// share one pickTools() and always give the same answer. The data is
// src/content/ai-tool-picks.json, loaded and validated by src/lib/ai-tool-picks.ts; prices
// come from src/content/ai-pricing.json through each tool's `pricingPlanId`.

import { formatUsd } from "@/lib/ai-cost";

export const JOBS = [
  { value: "writing", label: "Writing", hint: "Emails, posts, proposals and documents." },
  { value: "customer-replies", label: "Customer replies", hint: "Answering customer emails and messages." },
  { value: "research", label: "Research", hint: "Finding, reading and summarizing sources." },
  { value: "images-video", label: "Images and video", hint: "Graphics, photos and short clips." },
  { value: "coding", label: "Coding", hint: "Scripts, spreadsheet formulas and small apps." },
  { value: "automation", label: "Automation", hint: "Repeated, multi-step tasks across your tools." },
] as const;

export const SUITES = [
  { value: "google", label: "Google Workspace", hint: "Gmail, Docs, Drive and Meet." },
  { value: "microsoft", label: "Microsoft 365", hint: "Outlook, Word, Excel and Teams." },
  { value: "neither", label: "Neither, or not sure", hint: "No business suite, or something else." },
] as const;

export const BUDGETS = [
  { value: "free", label: "Free", hint: "Nothing extra per month to start." },
  { value: "about-20", label: "About $20 per user", hint: "One business seat a month." },
  { value: "more", label: "More", hint: "Room for higher-limit seats or bundles." },
] as const;

export const SENSITIVITIES = [
  { value: "general", label: "General", hint: "Public or everyday business information." },
  { value: "confidential", label: "Customer or confidential", hint: "Customer details, contracts, finances." },
  { value: "regulated", label: "Regulated", hint: "Health, legal or financial data with legal duties." },
] as const;

export type Job = (typeof JOBS)[number]["value"];
export type Suite = (typeof SUITES)[number]["value"];
export type Budget = (typeof BUDGETS)[number]["value"];
export type Sensitivity = (typeof SENSITIVITIES)[number]["value"];

export type Answers = { job: Job; suite: Suite; budget: Budget; sensitivity: Sensitivity };

// The answers the picker starts on, and the "best tool by job" table's assumptions.
export const DEFAULT_ANSWERS: Answers = { job: "writing", suite: "neither", budget: "about-20", sensitivity: "general" };

// The most picks a result shows.
export const MAX_PICKS = 3;

// A sourced statement: the text a page shows, the vendor page it was read on, and when.
export type Fact = { text: string; sourceUrl: string; checkedOn: string };

export type FreeTier = Fact & {
  name: string; // "ChatGPT Free"
  // Only visitors on this suite get it (Copilot Chat comes with Microsoft 365 business plans).
  suite?: Exclude<Suite, "neither">;
  // The free option carries the vendor's business data terms, so it may hold customer data.
  businessData: boolean;
};

// A tool's price, resolved at build time: a plan in ai-pricing.json, or a sourced note for
// a tool sold only inside a suite (Gemini comes with Google Workspace business plans).
export type ToolPrice =
  | {
      kind: "plan";
      planId: string;
      annual: number | null;
      monthly: number | null;
      note?: string; // the plan's note in ai-pricing.json: its higher-limit seat or bundles
      sourceUrl: string;
      checkedOn: string;
    }
  | ({ kind: "included" } & Fact);

export type Tool = {
  id: string; // kebab-case
  name: string; // "ChatGPT"
  vendor: string; // "OpenAI"
  url: string; // the vendor's product page
  suite?: Exclude<Suite, "neither">; // the suite the tool is part of, if any
  startPlan: string; // the paid plan to start on: "Business (Standard seat)"
  price: ToolPrice;
  freeTier?: FreeTier;
  dataTerms: Fact; // how the business plan treats your data
  regulated?: Regulated; // the vendor's offering for regulated data, if it publishes one
};

// The vendor's offering for regulated data, and whether the plan the picker starts on
// (`startPlan`) is that offering. Only a qualifying start plan ranks ahead for regulated data.
export type Regulated = Fact & { startPlanQualifies: boolean };

export type RelatedLink = { href: string; label: string };

export type Rule = {
  job: Job;
  when: { suite?: Suite[]; budget?: Budget[]; sensitivity?: Sensitivity[] };
  tool: string; // a Tool id
  rank: number; // job fit: 1 is the best fit
  reason: string;
  sourceUrl: string;
  checkedOn: string;
  // The reason also holds on the tool's free tier (its source says so). Only then does a free
  // budget start the pick on the free tier; otherwise the reason is a paid-plan feature.
  onFreeTier: boolean;
  related?: RelatedLink; // resolved from the rule's `glossary` or `post`
};

// A note shown with every result for a job: where the assistants fall short, or a caution.
// A note that states something about a vendor carries its source.
export type JobNote = { job: Job; text: string; source?: { sourceUrl: string; checkedOn: string }; related?: RelatedLink };

export type ToolPicks = { tools: Tool[]; rules: Rule[]; jobNotes: JobNote[] };

export type Pick = {
  tool: Tool;
  rule: Rule;
  plan: string; // the plan to start on, for these answers
  price: string; // its price, in words
  priceSource: { sourceUrl: string; checkedOn: string };
  free: boolean; // starting on a free option
  // A "More" budget: the vendor's higher-limit seat or bundles for the plan (its note in
  // ai-pricing.json, from the same pricing page).
  more?: string;
  // A free budget, and the tool has a free tier the visitor could get, but the pick starts on
  // the paid plan: because of the data (`data`) or because the reason is a paid-plan feature
  // (`features`).
  freeSkipped?: { tier: FreeTier; why: "data" | "features" };
};

export type PickResult = {
  picks: Pick[];
  // A free budget with sensitive data, and some pick passed over a free tier the visitor could
  // get because its data terms don't cover that data.
  freeWithSensitiveData: boolean;
};

function matches<T>(list: T[] | undefined, value: T): boolean {
  return list === undefined || list.includes(value);
}

// On a free budget: the free tier the pick starts on, or the one it passes over and why.
function freeStart(tool: Tool, rule: Rule, a: Answers): { start?: FreeTier; skipped?: Pick["freeSkipped"] } {
  const f = tool.freeTier;
  if (a.budget !== "free" || !f) return {};
  if (f.suite && f.suite !== a.suite) return {};
  if (a.sensitivity !== "general" && !f.businessData) return { skipped: { tier: f, why: "data" } };
  if (!rule.onFreeTier) return { skipped: { tier: f, why: "features" } };
  return { start: f };
}

// 0 when the pick fits the budget, 1 when it doesn't.
function budgetMiss(tool: Tool, rule: Rule, a: Answers): number {
  if (tool.price.kind === "included") return 0; // no extra cost on the suite it comes with
  if (a.budget === "free") return freeStart(tool, rule, a).start ? 0 : 1;
  if (a.budget === "about-20") {
    const p = tool.price.annual ?? tool.price.monthly ?? Infinity;
    return p <= 25 ? 0 : 1;
  }
  return 0;
}

// 0 when the tool's published data terms suit the data, 1 when they fall short.
function dataMiss(tool: Tool, a: Answers): number {
  if (a.sensitivity === "regulated") return tool.regulated?.startPlanQualifies ? 0 : 1;
  return 0;
}

export function planPrice(price: ToolPrice): string {
  if (price.kind === "included") return price.text;
  const { annual, monthly } = price;
  if (annual !== null && monthly !== null) {
    return `${formatUsd(annual)} per user per month billed annually, ${formatUsd(monthly)} billed monthly`;
  }
  if (annual !== null) return `${formatUsd(annual)} per user per month, billed annually`;
  return `${formatUsd(monthly as number)} per user per month, billed monthly`;
}

// The 1–3 tools for a set of answers. Rules for the job whose conditions hold are ordered by
// job fit (rank), then the suite the visitor already pays for, then budget fit, then data
// terms, then file order; one pick per tool, at most MAX_PICKS.
export function pickTools(data: ToolPicks, a: Answers): PickResult {
  const byId = new Map(data.tools.map((t) => [t.id, t]));
  const candidates = data.rules
    .map((rule, i) => ({ rule, i, tool: byId.get(rule.tool) as Tool }))
    .filter(
      ({ rule }) =>
        rule.job === a.job &&
        matches(rule.when.suite, a.suite) &&
        matches(rule.when.budget, a.budget) &&
        matches(rule.when.sensitivity, a.sensitivity),
    )
    .map((c) => ({
      ...c,
      key: [c.rule.rank, c.tool.suite && c.tool.suite === a.suite ? 0 : 1, budgetMiss(c.tool, c.rule, a), dataMiss(c.tool, a), c.i],
    }))
    .sort((x, y) => {
      for (let k = 0; k < x.key.length; k++) if (x.key[k] !== y.key[k]) return x.key[k] - y.key[k];
      return 0;
    });

  const seen = new Set<string>();
  const picks: Pick[] = [];
  for (const { rule, tool } of candidates) {
    if (seen.has(tool.id)) continue;
    seen.add(tool.id);
    const { start: free, skipped } = freeStart(tool, rule, a);
    const pick: Pick = {
      tool,
      rule,
      plan: free ? free.name : tool.startPlan,
      price: free ? free.text : planPrice(tool.price),
      priceSource: free ?? tool.price,
      free: free !== undefined,
    };
    if (skipped) pick.freeSkipped = skipped;
    if (a.budget === "more" && tool.price.kind === "plan" && tool.price.note) pick.more = tool.price.note;
    picks.push(pick);
    if (picks.length === MAX_PICKS) break;
  }
  const freeWithSensitiveData = picks.some((p) => p.freeSkipped?.why === "data");
  return { picks, freeWithSensitiveData };
}

export function label<T extends string>(options: readonly { value: T; label: string }[], value: T): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

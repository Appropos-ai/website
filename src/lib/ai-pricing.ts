import fs from "node:fs";
import path from "node:path";
import type { AiPlan, AiPricing } from "@/lib/ai-cost";

// Published list prices of off-the-shelf AI business plans: the AI cost estimator and its
// pricing table (/tools/ai-cost-estimator/) read them, and posts quoting a plan's price use
// the same figures (docs/content-guide.md, "Free tools"). The data is
// src/content/ai-pricing.json, read and validated at build time: a bad entry fails the
// build. Third-party plans only: never an Appropos price.

const PRICING_FILE = "src/content/ai-pricing.json";

class PricingError extends Error {
  constructor(where: string, message: string) {
    super(`${PRICING_FILE} ${where}: ${message}`);
  }
}

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type Obj = Record<string, unknown>;

function checkFields(where: string, o: unknown, required: string[], optional: string[]): Obj {
  if (typeof o !== "object" || o === null || Array.isArray(o)) throw new PricingError(where, "must be an object");
  const obj = o as Obj;
  for (const key of Object.keys(obj)) {
    if (!required.includes(key) && !optional.includes(key)) throw new PricingError(where, `unknown field \`${key}\``);
  }
  for (const key of required) {
    if (!(key in obj)) throw new PricingError(where, `\`${key}\` is required`);
  }
  return obj;
}

function str(where: string, field: string, value: unknown): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new PricingError(where, `\`${field}\` must be a non-empty string`);
  }
  return value.trim();
}

// At most two decimals. value * 100 isn't exact in floating point (19.99 * 100 is
// 1998.9999999999998), so compare within a tolerance rather than for equality.
function wholeCents(value: number): boolean {
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
}

// A price in dollars: positive, at most two decimals. `null` means "not sold that way".
function price(where: string, field: string, value: unknown): number | null {
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0 || !wholeCents(value)) {
    throw new PricingError(where, `\`${field}\` must be a positive dollar amount or null (got ${JSON.stringify(value)})`);
  }
  return value;
}

function seats(where: string, field: string, value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) {
    throw new PricingError(where, `\`${field}\` must be a positive whole number (got ${JSON.stringify(value)})`);
  }
  return value;
}

// Today in UTC as YYYY-MM-DD: a checkedOn date after it is a typo.
function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function validatePlan(o: unknown, i: number): AiPlan {
  const where = `plans[${i}]`;
  const p = checkFields(
    where,
    o,
    ["id", "vendor", "product", "plan", "unit", "annual", "monthly", "sourceUrl", "checkedOn"],
    ["minSeats", "maxSeats", "note"],
  );
  const id = str(where, "id", p.id);
  const at = `${where} (${id})`;
  if (!ID_RE.test(id)) throw new PricingError(at, `\`id\` must be kebab-case`);
  if (p.unit !== "per user per month") throw new PricingError(at, '`unit` must be "per user per month"');
  const plan: AiPlan = {
    id,
    vendor: str(at, "vendor", p.vendor),
    product: str(at, "product", p.product),
    plan: str(at, "plan", p.plan),
    unit: "per user per month",
    annual: price(at, "annual", p.annual),
    monthly: price(at, "monthly", p.monthly),
    sourceUrl: str(at, "sourceUrl", p.sourceUrl),
    checkedOn: str(at, "checkedOn", p.checkedOn),
  };
  if (plan.annual === null && plan.monthly === null) {
    throw new PricingError(at, "`annual` and `monthly` can't both be null");
  }
  if (p.minSeats !== undefined) plan.minSeats = seats(at, "minSeats", p.minSeats);
  if (p.maxSeats !== undefined) plan.maxSeats = seats(at, "maxSeats", p.maxSeats);
  if (plan.minSeats !== undefined && plan.maxSeats !== undefined && plan.minSeats > plan.maxSeats) {
    throw new PricingError(at, "`minSeats` is more than `maxSeats`");
  }
  if (p.note !== undefined) plan.note = str(at, "note", p.note);
  let url: URL;
  try {
    url = new URL(plan.sourceUrl);
  } catch {
    throw new PricingError(at, `\`sourceUrl\` is not a URL: ${plan.sourceUrl}`);
  }
  if (url.protocol !== "https:") throw new PricingError(at, `\`sourceUrl\` must be https://: ${plan.sourceUrl}`);
  const d = new Date(`${plan.checkedOn}T00:00:00Z`);
  if (!DATE_RE.test(plan.checkedOn) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== plan.checkedOn) {
    throw new PricingError(at, `\`checkedOn\` must be a real YYYY-MM-DD date (got ${plan.checkedOn})`);
  }
  // A day of slack for builds that run in a time zone behind UTC's date.
  const tomorrow = new Date(Date.parse(`${today()}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  if (plan.checkedOn > tomorrow) throw new PricingError(at, `\`checkedOn\` is in the future (${plan.checkedOn})`);
  return plan;
}

export function validatePricing(raw: unknown): AiPricing {
  const top = checkFields("(top level)", raw, ["currency", "plans"], []);
  if (top.currency !== "USD") throw new PricingError("(top level)", '`currency` must be "USD"');
  if (!Array.isArray(top.plans) || top.plans.length === 0) {
    throw new PricingError("(top level)", "`plans` must be a non-empty array");
  }
  const plans = top.plans.map(validatePlan);
  const ids = new Set<string>();
  for (const p of plans) {
    if (ids.has(p.id)) throw new PricingError("plans", `duplicate id: ${p.id}`);
    ids.add(p.id);
  }
  return { currency: "USD", plans };
}

// Every plan, in file order (the order the table and the estimator show them).
export function getAiPricing(): AiPricing {
  const file = path.join(process.cwd(), PRICING_FILE);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    throw new PricingError("", `could not be read as JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
  return validatePricing(raw);
}

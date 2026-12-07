// The AI cost estimator's types and arithmetic (/tools/ai-cost-estimator/). Pure, with no
// Node imports, so the server page and the client component share one calculation. The
// data is loaded and validated by src/lib/ai-pricing.ts.

export type Billing = "annual" | "monthly";

export type AiPlan = {
  id: string; // stable key, kebab-case
  vendor: string; // "OpenAI"
  product: string; // "ChatGPT"
  plan: string; // "Business (Standard seat)"
  unit: "per user per month";
  annual: number | null; // per user per month, billed annually; null if not sold that way
  monthly: number | null; // per user per month, billed monthly; null if not sold that way
  minSeats?: number; // the vendor's published minimum
  maxSeats?: number; // the vendor's published maximum for this plan
  note?: string; // one or two sentences, from the same source page
  sourceUrl: string; // the vendor's own pricing page
  checkedOn: string; // YYYY-MM-DD, the day the price was read off sourceUrl
};

export type AiPricing = { currency: "USD"; plans: AiPlan[] };

export type LineEstimate = {
  key: string; // the plan's id; CUSTOM_LINE_KEY for the user's own subscription
  label: string;
  seats: number;
  perSeat: number;
  total: number; // per month
  notes: string[];
};

export const MAX_TEAM = 300;

// Not kebab-case, so it can't collide with a plan id.
export const CUSTOM_LINE_KEY = "_custom";

export function planName(p: AiPlan): string {
  return `${p.product} ${p.plan}`;
}

// The per-seat price for the chosen billing, falling back to the only one sold.
export function seatPrice(p: AiPlan, billing: Billing): { price: number; billing: Billing } {
  const preferred = billing === "annual" ? p.annual : p.monthly;
  if (preferred !== null) return { price: preferred, billing };
  const other: Billing = billing === "annual" ? "monthly" : "annual";
  return { price: (other === "annual" ? p.annual : p.monthly) as number, billing: other };
}

export function estimatePlan(p: AiPlan, team: number, billing: Billing): LineEstimate {
  const { price, billing: used } = seatPrice(p, billing);
  const seats = Math.max(team, p.minSeats ?? 1);
  const notes: string[] = [];
  if (used !== billing) notes.push(`Sold ${used === "annual" ? "with annual billing" : "monthly"} only.`);
  if (seats > team) notes.push(`Minimum of ${p.minSeats} seats.`);
  if (p.maxSeats !== undefined && team > p.maxSeats) notes.push(`This plan covers up to ${p.maxSeats} users.`);
  return { key: p.id, label: planName(p), seats, perSeat: price, total: price * seats, notes };
}

// The cheapest and dearest per-seat price for one billing choice, across the plans sold
// that way (a monthly-only price never counts as an annual one); null if none is.
export function priceRange(plans: AiPlan[], billing: Billing): { min: number; max: number } | null {
  const prices = plans.map((p) => (billing === "annual" ? p.annual : p.monthly)).filter((x): x is number => x !== null);
  if (prices.length === 0) return null;
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

// The oldest and newest checkedOn dates across plans (YYYY-MM-DD sorts as a string). A
// page date covering every plan is the oldest: newer checks don't vouch for the others.
export function pricesChecked(plans: AiPlan[]): { oldest: string; newest: string } {
  const dates = plans.map((p) => p.checkedOn).sort();
  return { oldest: dates[0], newest: dates[dates.length - 1] };
}

const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

// Whole dollars when exact ("$20"), cents otherwise ("$23.50").
export function formatUsd(n: number): string {
  return Number.isInteger(n) ? usd0.format(n) : usd2.format(n);
}

// "December 6, 2026" from "2026-12-06", without a time-zone shift.
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

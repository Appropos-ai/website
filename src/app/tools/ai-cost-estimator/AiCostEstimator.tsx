"use client";

import { useId, useState } from "react";
import {
  type AiPlan,
  type Billing,
  CUSTOM_LINE_KEY,
  estimatePlan,
  formatUsd,
  type LineEstimate,
  MAX_TEAM,
  planName,
  seatPrice,
} from "@/lib/ai-cost";

// The interactive part of /tools/ai-cost-estimator/. Plans come from the server page
// (validated src/content/ai-pricing.json), so the default state is in the static HTML.
// Everything runs in the browser; nothing is sent anywhere.

type Automation = "none" | "workflow" | "agent";

const AUTOMATION: { value: Automation; label: string; hint: string }[] = [
  { value: "none", label: "None", hint: "Subscriptions only." },
  { value: "workflow", label: "A simple workflow", hint: "A fixed series of steps, e.g. sort an inbox and draft replies." },
  {
    value: "agent",
    label: "An agent with integrations",
    hint: "Software that decides its next step and works in your other systems.",
  },
];

const AUTOMATION_DRIVERS: Record<Exclude<Automation, "none">, string[]> = {
  workflow: [
    "How many steps it has and how many of them need a model's judgment.",
    "Which systems it reads from and writes to (email, a spreadsheet, your CRM).",
    "Where a person reviews or approves the output before it goes out.",
    "Running costs: hosting and model usage, which grow with volume.",
  ],
  agent: [
    "How many tools and systems the agent can use, and how mature their APIs are.",
    "How much it may do on its own, and the guardrails and approvals around that.",
    "Testing against real cases until it is reliable enough to trust.",
    "Running costs: hosting and model usage, which grow with how much it does.",
    "Ongoing upkeep as your systems and the models change.",
  ],
};

const inputClass =
  "w-full rounded-xl border border-border bg-background px-4 py-2.5 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40";

function clampTeam(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.min(MAX_TEAM, Math.max(1, Math.round(n)));
}

export default function AiCostEstimator({ plans }: { plans: AiPlan[] }) {
  const id = useId();
  const [teamInput, setTeamInput] = useState("5");
  const [billing, setBilling] = useState<Billing>("annual");
  const [selected, setSelected] = useState<string[]>([]);
  const [customOn, setCustomOn] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [automation, setAutomation] = useState<Automation>("none");

  const team = clampTeam(Number(teamInput));
  const lines: LineEstimate[] = plans.filter((p) => selected.includes(p.id)).map((p) => estimatePlan(p, team, billing));
  const customValue = Number(customPrice);
  if (customOn && customPrice.trim() !== "" && Number.isFinite(customValue) && customValue > 0) {
    lines.push({
      key: CUSTOM_LINE_KEY,
      label: customName.trim() || "Custom subscription",
      seats: team,
      perSeat: customValue,
      total: customValue * team,
      notes: ["Your price."],
    });
  }
  const monthly = lines.reduce((sum, l) => sum + l.total, 0);
  // A ticked plan not sold with the chosen billing is priced on the one it is sold with.
  const fallback = plans.some((p) => selected.includes(p.id) && seatPrice(p, billing).billing !== billing);

  const toggle = (planId: string) =>
    setSelected((s) => (s.includes(planId) ? s.filter((x) => x !== planId) : [...s, planId]));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form
        className="space-y-7 rounded-2xl border border-border bg-card p-6"
        onSubmit={(e) => e.preventDefault()}
        aria-label="AI cost estimator inputs"
      >
        <div>
          <label htmlFor={`${id}-team`} className="mb-2 block font-semibold">
            How many people would use AI?
          </label>
          <input
            id={`${id}-team`}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_TEAM}
            step={1}
            value={teamInput}
            onChange={(e) => setTeamInput(e.target.value)}
            onBlur={() => setTeamInput(String(team))}
            className={`${inputClass} max-w-[10rem]`}
          />
          <p className="mt-1.5 text-sm text-foreground-secondary">1 to {MAX_TEAM} people. Every plan you pick covers all of them.</p>
        </div>

        <fieldset>
          <legend className="mb-2 font-semibold">Billing</legend>
          <div className="inline-flex rounded-xl border border-border p-1">
            {(["annual", "monthly"] as const).map((b) => (
              <label
                key={b}
                className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/60 ${
                  billing === b ? "bg-primary text-white" : "text-foreground-secondary hover:text-foreground"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-billing`}
                  value={b}
                  checked={billing === b}
                  onChange={() => setBilling(b)}
                  className="sr-only"
                />
                {b === "annual" ? "Billed annually" : "Billed monthly"}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-semibold">Which subscriptions are you considering?</legend>
          <div className="space-y-2">
            {plans.map((p) => {
              const { price, billing: used } = seatPrice(p, billing);
              return (
                <label
                  key={p.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 transition-colors hover:border-primary/60 has-[:checked]:border-primary has-[:checked]:bg-primary/10"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(p.id)}
                    onChange={() => toggle(p.id)}
                    className="mt-1 h-4 w-4 accent-primary"
                  />
                  <span className="flex-1">
                    <span className="block font-medium">{planName(p)}</span>
                    <span className="block text-sm text-foreground-secondary">
                      {p.vendor} · {formatUsd(price)} per user per month
                      {used !== billing && (used === "annual" ? ", annual billing only" : ", monthly billing only")}
                    </span>
                  </span>
                </label>
              );
            })}
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 transition-colors hover:border-primary/60 has-[:checked]:border-primary has-[:checked]:bg-primary/10">
              <input
                type="checkbox"
                checked={customOn}
                onChange={(e) => setCustomOn(e.target.checked)}
                className="mt-1 h-4 w-4 accent-primary"
              />
              <span className="flex-1">
                <span className="block font-medium">Another subscription</span>
                <span className="block text-sm text-foreground-secondary">Any per-user plan, at a price you enter.</span>
              </span>
            </label>
            {customOn && (
              <div className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${id}-custom-name`} className="mb-1 block text-sm font-medium">
                    Name
                  </label>
                  <input
                    id={`${id}-custom-name`}
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. Google Workspace"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor={`${id}-custom-price`} className="mb-1 block text-sm font-medium">
                    $ per user per month
                  </label>
                  <input
                    id={`${id}-custom-price`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={0.01}
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    placeholder="0.00"
                    className={inputClass}
                  />
                </div>
              </div>
            )}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-semibold">Would you want an automation or agent built? (optional)</legend>
          <div className="space-y-2">
            {AUTOMATION.map((a) => (
              <label
                key={a.value}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 transition-colors hover:border-primary/60 has-[:checked]:border-primary has-[:checked]:bg-primary/10"
              >
                <input
                  type="radio"
                  name={`${id}-automation`}
                  value={a.value}
                  checked={automation === a.value}
                  onChange={() => setAutomation(a.value)}
                  className="mt-1 h-4 w-4 accent-primary"
                />
                <span className="flex-1">
                  <span className="block font-medium">{a.label}</span>
                  <span className="block text-sm text-foreground-secondary">{a.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </form>

      <section
        aria-labelledby={`${id}-result`}
        className="h-fit rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/15 via-secondary/10 to-transparent p-6 lg:sticky lg:top-28"
      >
        <h2 id={`${id}-result`} className="mb-1 text-sm font-semibold uppercase tracking-wide text-foreground-secondary">
          Your estimate
        </h2>
        {/* Only the totals are live: the whole result re-renders on every keystroke. */}
        <div aria-live="polite" aria-atomic="true">
          {lines.length === 0 ? (
            <p className="mt-3 text-lg text-foreground-secondary">
              Pick at least one subscription to see a monthly cost for {team} {team === 1 ? "person" : "people"}.
            </p>
          ) : (
            <>
              <p className="text-4xl font-bold">
                {formatUsd(monthly)}
                <span className="text-lg font-medium text-foreground-secondary"> a month</span>
              </p>
              <p className="mb-5 text-foreground-secondary">
                {formatUsd(monthly * 12)} a year, at list price before tax,{" "}
                {billing === "annual" ? "billed annually" : "billed monthly"}
                {fallback && " where the plan offers it (see the notes below)"}.
              </p>
            </>
          )}
        </div>
        {lines.length > 0 && (
          <ul className="divide-y divide-border border-y border-border">
            {lines.map((l) => (
              <li key={l.key} className="flex items-start justify-between gap-4 py-3">
                <span>
                  <span className="block font-medium">{l.label}</span>
                  <span className="block text-sm text-foreground-secondary">
                    {l.seats} × {formatUsd(l.perSeat)}
                    {l.notes.length > 0 && ` · ${l.notes.join(" ")}`}
                  </span>
                </span>
                <span className="whitespace-nowrap font-semibold">{formatUsd(l.total)}</span>
              </li>
            ))}
          </ul>
        )}

        {automation !== "none" && (
          <div className="mt-6 rounded-xl border border-border bg-background/60 p-4">
            <h3 className="mb-2 font-semibold">
              {automation === "workflow" ? "A custom workflow" : "A custom agent"}: quoted after a call
            </h3>
            <p className="mb-3 text-sm text-foreground-secondary">
              Custom work has no list price; its cost depends on the job. What drives it:
            </p>
            <ul className="mb-3 list-disc space-y-1 pl-5 text-sm text-foreground-secondary">
              {AUTOMATION_DRIVERS[automation].map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p className="text-sm text-foreground-secondary">
              Appropos scopes and quotes custom work on a call; you can book one at the end of this page.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

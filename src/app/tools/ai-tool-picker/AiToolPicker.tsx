"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/ai-cost";
import {
  type Answers,
  BUDGETS,
  DEFAULT_ANSWERS,
  JOBS,
  type Pick,
  pickTools,
  SENSITIVITIES,
  SUITES,
  type ToolPicks,
} from "@/lib/ai-tool-pick";

// The interactive part of /tools/ai-tool-picker/. The rules come from the server page
// (validated src/content/ai-tool-picks.json) and the answers start on DEFAULT_ANSWERS, so a
// result is in the static HTML. Everything runs in the browser; nothing is sent anywhere.

type Question<K extends keyof Answers> = {
  key: K;
  legend: string;
  options: readonly { value: Answers[K]; label: string; hint: string }[];
};

const QUESTIONS = [
  { key: "job", legend: "1. What's the main job?", options: JOBS },
  { key: "suite", legend: "2. What does your business already use?", options: SUITES },
  { key: "budget", legend: "3. What's your budget per person?", options: BUDGETS },
  { key: "sensitivity", legend: "4. How sensitive is the data involved?", options: SENSITIVITIES },
] as const satisfies readonly Question<keyof Answers>[];

const linkClass = "inline-flex items-center gap-1 text-primary hover:underline";

function External({ href, children, label }: { href: string; children: React.ReactNode; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {children}
      <ExternalLink size={14} aria-hidden="true" />
      <span className="sr-only">: {label} (opens in a new tab)</span>
    </a>
  );
}

export default function AiToolPicker({ data }: { data: ToolPicks }) {
  const id = useId();
  const [answers, setAnswers] = useState<Answers>(DEFAULT_ANSWERS);
  const { picks, freeWithSensitiveData } = pickTools(data, answers);
  const note = data.jobNotes.find((n) => n.job === answers.job);
  const jobLabel = JOBS.find((j) => j.value === answers.job)?.label.toLowerCase();

  // A card's facts can be read on different days (the rule, the price, the data terms): it
  // shows the oldest, so its "checked" date holds for everything on it.
  const checkedOn = (p: Pick) =>
    [
      p.rule.checkedOn,
      p.priceSource.checkedOn,
      p.freeSkipped?.why === "features" ? p.freeSkipped.tier.checkedOn : undefined,
      answers.sensitivity !== "general" ? p.tool.dataTerms.checkedOn : undefined,
      answers.sensitivity === "regulated" ? p.tool.regulated?.checkedOn : undefined,
    ]
      .filter((d): d is string => d !== undefined)
      .sort()[0];

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => setAnswers((a) => ({ ...a, [key]: value }));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form
        className="space-y-7 rounded-2xl border border-border bg-card p-6"
        onSubmit={(e) => e.preventDefault()}
        aria-label="AI tool picker questions"
      >
        {QUESTIONS.map((q) => (
          <fieldset key={q.key}>
            <legend className="mb-2 font-semibold">{q.legend}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o) => (
                <label
                  key={o.value}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 transition-colors hover:border-primary/60 has-[:checked]:border-primary has-[:checked]:bg-primary/10"
                >
                  <input
                    type="radio"
                    name={`${id}-${q.key}`}
                    value={o.value}
                    checked={answers[q.key] === o.value}
                    onChange={() => set(q.key, o.value as Answers[typeof q.key])}
                    className="mt-1 h-4 w-4 accent-primary"
                  />
                  <span className="flex-1">
                    <span className="block font-medium">{o.label}</span>
                    <span className="block text-sm text-foreground-secondary">{o.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </form>

      <section
        aria-labelledby={`${id}-result`}
        className="h-fit rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/15 via-secondary/10 to-transparent p-6 lg:sticky lg:top-28"
      >
        <h2 id={`${id}-result`} className="mb-1 text-sm font-semibold uppercase tracking-wide text-foreground-secondary">
          Our picks
        </h2>
        <p aria-live="polite" aria-atomic="true" className="mb-5 text-lg">
          {picks.length === 1 ? "One tool fits" : `${picks.length} tools fit`} {jobLabel}
          {answers.suite !== "neither" && ` with ${SUITES.find((s) => s.value === answers.suite)?.label}`}:{" "}
          {picks.map((p) => p.tool.name).join(", ")}.
        </p>

        <ol className="space-y-4">
          {picks.map((p, i) => (
            <li key={p.tool.id} className="rounded-xl border border-border bg-background/60 p-4">
              <h3 className="text-lg font-semibold">
                {i + 1}. {p.tool.name}
                <span className="font-normal text-foreground-secondary"> · {p.tool.vendor}</span>
              </h3>
              <p className="mt-1 text-foreground-secondary">
                {p.rule.reason}{" "}
                <External href={p.rule.sourceUrl} label={`${p.tool.vendor}'s page for this claim`}>
                  Source
                </External>
              </p>
              <p className="mt-3 text-sm">
                <span className="font-semibold">Start on:</span> {p.plan}.{" "}
                <span className="text-foreground-secondary">{p.price}</span>
              </p>
              {p.more && (
                <p className="mt-2 text-sm">
                  <span className="font-semibold">With more budget:</span>{" "}
                  <span className="text-foreground-secondary">{p.more}</span>
                </p>
              )}
              {p.freeSkipped?.why === "features" && (
                <p className="mt-2 text-sm">
                  <span className="font-semibold">Free to try:</span>{" "}
                  <span className="text-foreground-secondary">
                    {p.freeSkipped.tier.name}. The reason above is from {p.tool.vendor}&apos;s page for {p.plan}, so check
                    that {p.freeSkipped.tier.name} includes it before you rely on it.
                  </span>
                </p>
              )}
              {answers.sensitivity !== "general" && (
                <p className="mt-2 text-sm">
                  <span className="font-semibold">Your data:</span>{" "}
                  <span className="text-foreground-secondary">{p.tool.dataTerms.text}</span>
                </p>
              )}
              {answers.sensitivity === "regulated" && p.tool.regulated && (
                <p className="mt-2 text-sm">
                  <span className="font-semibold">Regulated data:</span>{" "}
                  <span className="text-foreground-secondary">{p.tool.regulated.text}</span>
                </p>
              )}
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <External href={p.tool.url} label={`${p.tool.name} plans`}>
                  {p.tool.name} plans
                </External>
                {p.rule.related && (
                  <Link href={p.rule.related.href} className="text-primary hover:underline">
                    {p.rule.related.label}
                  </Link>
                )}
              </p>
              <p className="mt-2 text-xs text-foreground-secondary">
                Checked <time dateTime={checkedOn(p)}>{formatDate(checkedOn(p))}</time> on {p.tool.vendor}&apos;s own
                page.
              </p>
            </li>
          ))}
        </ol>

        {(freeWithSensitiveData || answers.sensitivity === "regulated" || note) && (
          <div className="mt-5 space-y-3 text-sm text-foreground-secondary">
            {freeWithSensitiveData && (
              <p>
                <span className="font-semibold text-foreground">Why not a free plan?</span> The vendors list their
                data terms, such as no training on your content by default, as business plan features. Those terms
                matter once customer or confidential information goes into a chat, so the picks start on a business
                plan.
              </p>
            )}
            {answers.sensitivity === "regulated" && (
              <p>
                <span className="font-semibold text-foreground">Regulated data:</span> health, legal and financial
                records come with legal duties. Before any of it goes into an AI tool, confirm in writing that the
                vendor&apos;s plan meets them (for health data in the US, a business associate agreement under HIPAA).
              </p>
            )}
            {note && (
              <p>
                {note.text}
                {note.source && (
                  <>
                    {" "}
                    <External href={note.source.sourceUrl} label="the vendor's page for this claim">
                      Source
                    </External>
                  </>
                )}
                {note.related && (
                  <>
                    {" "}
                    <Link href={note.related.href} className="text-primary hover:underline">
                      {note.related.label}
                    </Link>
                  </>
                )}
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { BlogShell, Breadcrumbs, Faq, JsonLd, PostCta } from "@/components/blog";
import { formatDate, formatUsd, planName, priceRange, pricesChecked } from "@/lib/ai-cost";
import { getAiPricing } from "@/lib/ai-pricing";
import { topicPath } from "@/lib/blog-topics";
import { cardPath } from "@/lib/share-card";
import { AI_COST_ESTIMATOR_PATH, GLOSSARY_PATH, shareMetadata, SITE_NAME, TOOLS_PATH, toolPageJsonLd } from "@/lib/site";
import AiCostEstimator from "./AiCostEstimator";

// The free AI cost estimator. Everything a reader needs without JavaScript (the answer, the
// pricing table, how it calculates, the FAQ) is server-rendered from the validated prices
// in src/content/ai-pricing.json; the interactive estimator is AiCostEstimator.tsx, fed the
// same plans. Third-party list prices only: no Appropos prices (docs/content-guide.md).
const title = "AI Cost Estimator for Small Businesses";
const description =
  "Free AI cost estimator: what ChatGPT Business, Claude Team and Microsoft 365 Copilot cost a small business per month, from each vendor's published list prices.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "./" },
  ...shareMetadata({
    title: `${title} | ${SITE_NAME}`,
    description,
    imageAlt: `${title}: ${SITE_NAME}`,
    image: cardPath(AI_COST_ESTIMATOR_PATH),
  }),
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Free tools", path: TOOLS_PATH },
  { name: "AI cost estimator", path: AI_COST_ESTIMATOR_PATH },
];
const linkClass = "text-primary hover:underline";
const EXAMPLE_TEAM = 5;

function range(min: number, max: number): string {
  return min === max ? formatUsd(min) : `${formatUsd(min)} to ${formatUsd(max)}`;
}

export default function AiCostEstimatorPage() {
  const { plans } = getAiPricing();
  // "on December 6, 2026", or "between ... and ..." once some plans are re-checked later.
  const checked = pricesChecked(plans);
  const checkedOn =
    checked.oldest === checked.newest
      ? `on ${formatDate(checked.oldest)}`
      : `between ${formatDate(checked.oldest)} and ${formatDate(checked.newest)}`;
  // The page quotes annual billing first, so at least one plan must be sold that way.
  const annual = priceRange(plans, "annual");
  if (!annual) throw new Error("src/content/ai-pricing.json: no plan has an `annual` price");
  const monthly = priceRange(plans, "monthly");
  // "ChatGPT Business" rather than "ChatGPT Business (Standard seat)" in running text.
  const names = plans.map((p) => planName(p).replace(/\s*\(.*\)$/, ""));
  const nameList = new Intl.ListFormat("en-GB", { style: "long", type: "conjunction" }).format(names);

  const faq = [
    {
      q: "How much does AI cost for a small business?",
      a: `For off-the-shelf AI assistants, the business plans of ${nameList} cost ${range(annual.min, annual.max)} per user per month at list price billed annually${
        monthly ? `, or ${range(monthly.min, monthly.max)} billed monthly where the vendor sells monthly billing` : ""
      } (prices checked ${checkedOn}). A ${EXAMPLE_TEAM}-person team on one of them pays about ${range(
        annual.min * EXAMPLE_TEAM,
        annual.max * EXAMPLE_TEAM,
      )} a month. Custom automations and agents are priced per project, because their cost depends on the work.`,
    },
    {
      q: "Is there a free version of these AI tools?",
      a: "ChatGPT, Claude and Microsoft Copilot each have a free option for individuals. The business plans in this estimator add things a company needs, such as a shared workspace, admin controls and business data terms; each vendor's pricing page lists what its plan includes.",
    },
    {
      q: "What about Google Gemini?",
      a: "Google includes Gemini in its Google Workspace business plans rather than selling it as a separate seat, so its cost is the Workspace subscription itself. Google's Workspace pricing page has the current plans. To add it here, tick \"Another subscription\" and enter the per-user price.",
    },
    {
      q: "Does the estimate include tax or discounts?",
      a: "No. It uses each vendor's published list price in US dollars, before tax. Limited-time promotions, volume discounts and reseller pricing are left out, so a quote you get may be lower.",
    },
    {
      q: "Why is monthly billing more expensive?",
      a: "Vendors charge less per user in exchange for a one-year commitment. Monthly billing costs more but lets you add or drop seats and cancel without being locked in for the year, which suits a trial. Some plans are sold with annual billing only.",
    },
    {
      q: "Does every employee need a seat?",
      a: "No. Business plans are priced per user, so most small businesses start with the people who would use the tool every day and add seats as others find a use for it.",
    },
    {
      q: "What does a custom AI automation or agent cost?",
      a: "There is no list price for custom work: the cost depends on how many steps and systems are involved, how much the software may do on its own, how it is tested and reviewed, and its running costs for hosting and model usage. Appropos quotes custom work after a call about the job.",
    },
  ];

  return (
    <BlogShell size="lg">
      <JsonLd
        nodes={toolPageJsonLd({
          path: AI_COST_ESTIMATOR_PATH,
          name: `${title} | ${SITE_NAME}`,
          description,
          appName: "AI cost estimator",
          appDescription:
            "Estimates the monthly and yearly cost of AI business subscriptions for a team, from vendors' published list prices.",
          crumbs,
        })}
      />
      <Breadcrumbs crumbs={crumbs} />

      <header className="mb-10 max-w-3xl">
        <h1 className="mb-6 text-4xl font-bold leading-tight sm:text-5xl">
          What does AI cost a <span className="gradient-text">small business?</span>
        </h1>
        <p
          id="in-short"
          className="rounded-2xl border border-border bg-card p-6 text-lg leading-relaxed text-foreground-secondary"
        >
          <strong className="text-foreground">In short:</strong> An off-the-shelf AI assistant on a business plan
          costs {range(annual.min, annual.max)} per user per month billed annually
          {monthly && <> ({range(monthly.min, monthly.max)} billed monthly, where offered)</>} for {nameList}. A {EXAMPLE_TEAM}-person
          team on one of them pays about {range(annual.min * EXAMPLE_TEAM, annual.max * EXAMPLE_TEAM)} a month. A custom
          automation or AI agent built for your business is a separate project, priced by its scope, plus its own
          running costs.
        </p>
        <p className="mt-4 text-sm text-foreground-secondary">
          Prices checked{" "}
          {checked.oldest === checked.newest ? (
            <>
              on <time dateTime={checked.oldest}>{formatDate(checked.oldest)}</time>
            </>
          ) : (
            <>
              between <time dateTime={checked.oldest}>{formatDate(checked.oldest)}</time> and{" "}
              <time dateTime={checked.newest}>{formatDate(checked.newest)}</time>
            </>
          )}{" "}
          on each vendor&apos;s own pricing
          page. US list prices, before tax.
        </p>
      </header>

      <section aria-labelledby="estimator" className="mb-16">
        <h2 id="estimator" className="mb-6 text-2xl font-bold md:text-3xl">
          Estimate your monthly cost
        </h2>
        <AiCostEstimator plans={plans} />
      </section>

      <div className="max-w-3xl">
        <section aria-labelledby="prices" className="mb-16">
          <h2 id="prices" className="mb-4 text-2xl font-bold md:text-3xl">
            AI business plan prices
          </h2>
          <p className="mb-6 leading-relaxed text-foreground-secondary">
            The plans the estimator uses, per user per month, as published on each vendor&apos;s pricing page (checked {checkedOn}; each row has its own date).
          </p>
          <div className="relative overflow-x-auto rounded-2xl border border-border">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">AI business plan list prices, per user per month, in US dollars</caption>
              <thead className="bg-card text-foreground">
                <tr>
                  <th scope="col" className="p-4 font-semibold">Plan</th>
                  <th scope="col" className="p-4 font-semibold">Billed annually</th>
                  <th scope="col" className="p-4 font-semibold">Billed monthly</th>
                  <th scope="col" className="p-4 font-semibold">Users</th>
                  <th scope="col" className="p-4 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-foreground-secondary">
                {plans.map((p) => (
                  <tr key={p.id} className="align-top">
                    <th scope="row" className="p-4 font-medium text-foreground">
                      {planName(p)}
                      <span className="block font-normal text-foreground-secondary">{p.vendor}</span>
                      {p.note && <span className="mt-1 block text-xs font-normal text-foreground-secondary">{p.note}</span>}
                    </th>
                    <td className="p-4 whitespace-nowrap">{p.annual !== null ? formatUsd(p.annual) : "Not offered"}</td>
                    <td className="p-4 whitespace-nowrap">{p.monthly !== null ? formatUsd(p.monthly) : "Not offered"}</td>
                    <td className="p-4 whitespace-nowrap">
                      {p.minSeats && p.maxSeats
                        ? `${p.minSeats} to ${p.maxSeats}`
                        : p.maxSeats
                          ? `Up to ${p.maxSeats}`
                          : p.minSeats
                            ? `${p.minSeats} or more`
                            : "Not stated"}
                    </td>
                    <td className="p-4">
                      <a
                        href={p.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        {p.vendor}
                        <ExternalLink size={14} aria-hidden="true" />
                        <span className="sr-only">: {planName(p)} pricing (opens in a new tab)</span>
                      </a>
                      <span className="block text-xs">
                        Checked <time dateTime={p.checkedOn}>{formatDate(p.checkedOn)}</time>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="how-we-calculate" className="mb-4">
          <h2 id="how-we-calculate" className="mb-4 text-2xl font-bold md:text-3xl">
            How we calculate
          </h2>
          <ul className="list-disc space-y-2 pl-5 leading-relaxed text-foreground-secondary">
            <li>
              Each plan you pick is priced for your whole team: the number of people × the plan&apos;s per-user price
              for the billing you choose. The total is the sum of the plans, and the yearly figure is the monthly total ×
              12.
            </li>
            <li>
              Where a vendor publishes a minimum number of users, the estimate counts at least that many seats; where a
              plan has a published maximum below your team size, the estimate says so.
            </li>
            <li>
              A plan sold with only one kind of billing uses that price whichever billing you pick, and the estimate
              notes it.
            </li>
            <li>
              Prices are the vendors&apos; published US list prices, read from each vendor&apos;s own pricing page on
              the date shown, before tax. Limited-time promotions and negotiated discounts are left out.
            </li>
            <li>
              Custom automations and agents have no list price, so the estimator explains what drives their cost
              instead of guessing a figure.
            </li>
            <li>The estimator runs in your browser. Nothing you enter is sent or stored.</li>
          </ul>
        </section>

        <Faq items={faq} />

        <p className="mt-10 leading-relaxed text-foreground-secondary">
          New to the terms? The <Link href={GLOSSARY_PATH} className={linkClass}>AI glossary</Link> explains them in
          plain English, and the blog covers{" "}
          <Link href={topicPath("ai-models")} className={linkClass}>AI models and tools</Link> and{" "}
          <Link href={topicPath("ai-small-business")} className={linkClass}>AI for small businesses</Link>.
        </p>

        <PostCta />
      </div>
    </BlogShell>
  );
}

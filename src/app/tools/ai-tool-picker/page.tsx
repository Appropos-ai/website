import type { Metadata } from "next";
import Link from "next/link";
import { BlogShell, Breadcrumbs, Faq, JsonLd, PostCta } from "@/components/blog";
import { formatDate, formatUsd, priceRange } from "@/lib/ai-cost";
import { getAiPricing } from "@/lib/ai-pricing";
import { DEFAULT_ANSWERS, type Job, JOBS, MAX_PICKS, pickTools, planPrice, SUITES, type Tool } from "@/lib/ai-tool-pick";
import { getAiToolPicks } from "@/lib/ai-tool-picks";
import { topicPath } from "@/lib/blog-topics";
import { cardPath } from "@/lib/share-card";
import {
  AI_COST_ESTIMATOR_PATH,
  AI_TOOL_PICKER_PATH,
  GLOSSARY_PATH,
  shareMetadata,
  SITE_NAME,
  TOOLS_PATH,
  toolPageJsonLd,
} from "@/lib/site";
import AiToolPicker from "./AiToolPicker";

// The free "Which AI tool should I use?" picker. Everything a reader needs without
// JavaScript (the answer, the best-tool-by-job table, how we choose, the FAQ) is
// server-rendered from the validated rules in src/content/ai-tool-picks.json; the table and
// the interactive AiToolPicker.tsx both call pickTools(), so they can't disagree. Vendor
// neutral: Appropos is never one of the picks (docs/content-guide.md, "Free tools").
const title = "Which AI Tool Should My Business Use?";
const description =
  "Free AI tool picker: answer four questions about the job, your software, budget and data, and get 1 to 3 sourced picks from ChatGPT, Claude, Copilot and Gemini.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "./" },
  ...shareMetadata({
    title: `${title} | ${SITE_NAME}`,
    description,
    imageAlt: `${title}: ${SITE_NAME}`,
    image: cardPath(AI_TOOL_PICKER_PATH),
  }),
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Free tools", path: TOOLS_PATH },
  { name: "AI tool picker", path: AI_TOOL_PICKER_PATH },
];
const linkClass = "text-primary hover:underline";

export default async function AiToolPickerPage() {
  const data = await getAiToolPicks();
  // The page's copy names these four tools, so each must stay in the data.
  const byId = (id: string): Tool => {
    const tool = data.tools.find((t) => t.id === id);
    if (!tool) throw new Error(`src/content/ai-tool-picks.json: the picker page needs the tool \`${id}\``);
    return tool;
  };
  const chatgpt = byId("chatgpt");
  const claude = byId("claude");
  const copilot = byId("microsoft-365-copilot");
  const gemini = byId("gemini-workspace");
  // The copy below says what ChatGPT and Claude do by job ("both handle writing, research and
  // coding", "ChatGPT is the one for images"). Fail the build if the rules stop saying so.
  const hasRule = (tool: Tool, job: Job) => data.rules.some((r) => r.tool === tool.id && r.job === job);
  for (const job of ["writing", "research", "coding"] as const) {
    for (const tool of [chatgpt, claude]) {
      if (!hasRule(tool, job)) throw new Error(`src/content/ai-tool-picks.json: the picker page says ${tool.name} handles ${job}, but no rule does`);
    }
  }
  if (!hasRule(chatgpt, "images-video") || hasRule(claude, "images-video")) {
    throw new Error("src/content/ai-tool-picks.json: the picker page says ChatGPT, not Claude, is the one for images; update its copy");
  }
  const samePrice = planPrice(chatgpt.price) === planPrice(claude.price);
  const annual = priceRange(getAiPricing().plans, "annual");
  if (!annual) throw new Error("src/content/ai-pricing.json: no plan has an `annual` price");
  const seatRange = annual.min === annual.max ? formatUsd(annual.min) : `${formatUsd(annual.min)} to ${formatUsd(annual.max)}`;

  // The "best tool by job" table: the picks for each job and suite at the default budget and
  // data answers (about $20 per user, general data).
  const table = JOBS.map((job) => ({
    job,
    bySuite: SUITES.map((suite) => pickTools(data, { ...DEFAULT_ANSWERS, job: job.value, suite: suite.value }).picks),
  }));

  // Every vendor page the rules and tools cite, with the oldest date it was read.
  const sources = new Map<string, string>();
  const cite = (url: string, date: string) => {
    const seen = sources.get(url);
    if (!seen || date < seen) sources.set(url, date);
  };
  for (const r of data.rules) cite(r.sourceUrl, r.checkedOn);
  for (const t of data.tools) {
    cite(t.price.sourceUrl, t.price.checkedOn);
    cite(t.dataTerms.sourceUrl, t.dataTerms.checkedOn);
    if (t.freeTier) cite(t.freeTier.sourceUrl, t.freeTier.checkedOn);
    if (t.regulated) cite(t.regulated.sourceUrl, t.regulated.checkedOn);
  }
  for (const n of data.jobNotes) if (n.source) cite(n.source.sourceUrl, n.source.checkedOn);
  const dates = [...sources.values()].sort();
  const checked = dates[0];

  const faq = [
    {
      q: "Which AI tool should a small business use?",
      a: `Start from the job and the software you already pay for. A business on Microsoft 365 usually gets the most from ${copilot.name}, which works inside Word, Outlook and Teams; a business on Google Workspace already has ${gemini.name} in Gmail. Otherwise ChatGPT and Claude are the general-purpose choices, and both business seats are ${samePrice ? planPrice(chatgpt.price) : "priced per user per month"}. Pick one tool for one job, try it for a month, and add another only if a job is left uncovered.`,
    },
    {
      q: "ChatGPT or Claude for my business?",
      a: `Both are strong general assistants${samePrice ? " with business plans at the same list price" : ""}, and both include research and a coding tool (Codex and Claude Code). ChatGPT is the one to pick if you need images, because image generation is in its Business plan and Claude's plans list none. Claude's Projects suit writing in a consistent voice from your own reference documents. If the job is plain drafting and summarizing, either works: choose the one your team finds easier to use.`,
    },
    {
      q: "I already pay for Microsoft 365 or Google Workspace. Do I need another AI tool?",
      a: `Often not at first. Microsoft includes Copilot Chat at no additional cost with eligible Microsoft 365 plans, and ${copilot.startPlan} (${planPrice(copilot.price)}) adds Copilot inside Word, Excel, PowerPoint, Outlook and Teams. Google includes Gemini in its Workspace business plans, with Gemini in Gmail on every plan and in Docs, Sheets and Meet from Business Standard. Add ChatGPT or Claude when you need something the suite's assistant doesn't cover, such as image generation or a coding tool.`,
    },
    {
      q: "Is a free AI plan good enough for a business?",
      a: "For trying a tool on public or everyday information, yes. The vendors list their business data terms, such as no training on your content by default, and admin controls as features of the paid business plans, so move to a business plan before customer details, contracts or finances go into a chat.",
    },
    {
      q: "Will the AI vendor train its models on my business data?",
      a: "On the business plans in this picker, the vendors say no by default. OpenAI lists no training on your business data by default for ChatGPT Business, and Anthropic lists no model training on your content by default for Claude Team. Microsoft keeps Copilot prompts and responses within the Microsoft 365 service boundary, and Google states that Workspace company data is not used to train models. Check each vendor's current terms for the plan you buy.",
    },
    {
      q: "Can I use these tools with health, legal or financial data?",
      a: "Only after checking that the vendor's plan meets your legal duties, in writing. For health data in the US that means a business associate agreement under HIPAA. Anthropic, for example, offers a HIPAA-ready option on Claude Enterprise but not on the Team plan. When the answer is unclear, keep regulated data out of the tool.",
    },
    {
      q: "What if none of these tools fits the job?",
      a: "Subscriptions cover general jobs well. Work that has to run on its own, connect several of your systems, or follow your exact process is usually a custom automation or AI agent instead. That is the work Appropos does; the picker never recommends Appropos itself.",
    },
  ];

  return (
    <BlogShell size="lg">
      <JsonLd
        nodes={toolPageJsonLd({
          path: AI_TOOL_PICKER_PATH,
          name: `${title} | ${SITE_NAME}`,
          description,
          appName: "AI tool picker",
          appDescription:
            "Recommends one to three AI assistants for a small business's main job, from its software, budget and data sensitivity, with each vendor's sourced reasons.",
          crumbs,
        })}
      />
      <Breadcrumbs crumbs={crumbs} />

      <header className="mb-10 max-w-3xl">
        <h1 className="mb-6 text-4xl font-bold leading-tight sm:text-5xl">
          Which AI tool should <span className="gradient-text">my business use?</span>
        </h1>
        <p
          id="in-short"
          className="rounded-2xl border border-border bg-card p-6 text-lg leading-relaxed text-foreground-secondary"
        >
          <strong className="text-foreground">In short:</strong> Pick by the job and the software you already pay for.
          On Microsoft 365, start with {copilot.name}; on Google Workspace, start with {gemini.name}. Otherwise
          choose ChatGPT or Claude: both handle writing, research and coding, and ChatGPT is the one for images. Business
          seats cost {seatRange} per user per month billed annually, and business plans keep your data out of model
          training by default. When no subscription fits the job, that is custom work.
        </p>
        <p className="mt-4 text-sm text-foreground-secondary">
          Every reason is sourced from the vendor&apos;s own page, checked{" "}
          {checked === dates[dates.length - 1] ? (
            <>
              on <time dateTime={checked}>{formatDate(checked)}</time>
            </>
          ) : (
            <>
              between <time dateTime={checked}>{formatDate(checked)}</time> and{" "}
              <time dateTime={dates[dates.length - 1]}>{formatDate(dates[dates.length - 1])}</time>
            </>
          )}
          . No affiliate links.
        </p>
      </header>

      <section aria-labelledby="picker" className="mb-16">
        <h2 id="picker" className="mb-6 text-2xl font-bold md:text-3xl">
          Find your AI tool
        </h2>
        <AiToolPicker data={data} />
      </section>

      <div className="max-w-3xl">
        <section aria-labelledby="by-job" className="mb-16">
          <h2 id="by-job" className="mb-4 text-2xl font-bold md:text-3xl">
            Best AI tool by job
          </h2>
          <p className="mb-6 leading-relaxed text-foreground-secondary">
            The picker&apos;s answers for each job and suite, at about $20 per user and everyday data, best fit first.
            A free budget or sensitive data can change the plan to start on; the picker above shows it.
          </p>
          <div className="relative overflow-x-auto rounded-2xl border border-border">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">Recommended AI tools by job and by the business suite you already use</caption>
              <thead className="bg-card text-foreground">
                <tr>
                  <th scope="col" className="p-4 font-semibold">Job</th>
                  {SUITES.map((s) => (
                    <th key={s.value} scope="col" className="p-4 font-semibold">
                      {s.value === "neither" ? "No suite" : `With ${s.label}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-foreground-secondary">
                {table.map(({ job, bySuite }) => (
                  <tr key={job.value} className="align-top">
                    <th scope="row" className="p-4 font-medium text-foreground">
                      {job.label}
                    </th>
                    {bySuite.map((picks, i) => (
                      <td key={SUITES[i].value} className="p-4">
                        {picks.map((p) => p.tool.name).join(", ")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="how-we-choose" className="mb-4">
          <h2 id="how-we-choose" className="mb-4 text-2xl font-bold md:text-3xl">
            How we choose
          </h2>
          <ul className="list-disc space-y-2 pl-5 leading-relaxed text-foreground-secondary">
            <li>
              The picker compares four AI assistants a small business can buy today: ChatGPT, Claude,{" "}
              {copilot.name} and {gemini.name}. Each pick comes from a written rule for the job, with a reason read off
              the vendor&apos;s own page and the date it was checked.
            </li>
            <li>
              When several tools fit, the order is: how well the tool fits the job; then the suite you already pay for,
              so you don&apos;t buy a second tool for what you have; then your budget; then the vendor&apos;s data
              terms for the data you named. It shows at most {MAX_PICKS} tools.
            </li>
            <li>
              A free budget starts you on a free plan only for everyday data, and only when the vendor&apos;s page
              shows the reason holds on the free plan; otherwise the pick names the paid plan the reason comes from and
              the free plan to try. With customer, confidential or regulated data it starts on a business plan,
              because that is where the vendors list their business data terms.
            </li>
            <li>
              Prices are list prices from the vendors&apos; pricing pages, shared with the{" "}
              <Link href={AI_COST_ESTIMATOR_PATH} className={linkClass}>AI cost estimator</Link>. There are no
              affiliate links, and Appropos is never one of the picks.
            </li>
            <li>The picker runs in your browser. Nothing you choose is sent or stored.</li>
          </ul>
          <p className="mt-6 text-sm text-foreground-secondary">Sources:</p>
          <ul className="mt-2 space-y-1 text-sm">
            {[...sources].map(([url, date]) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {new URL(url).hostname.replace(/^www\./, "")}
                  {new URL(url).pathname.replace(/\/$/, "")}
                </a>{" "}
                <span className="text-foreground-secondary">
                  (checked <time dateTime={date}>{formatDate(date)}</time>)
                </span>
              </li>
            ))}
          </ul>
        </section>

        <Faq items={faq} />

        <p className="mt-10 leading-relaxed text-foreground-secondary">
          To price a team on these plans, use the{" "}
          <Link href={AI_COST_ESTIMATOR_PATH} className={linkClass}>AI cost estimator</Link>. New to the terms? The{" "}
          <Link href={GLOSSARY_PATH} className={linkClass}>AI glossary</Link> explains them in plain English, and the
          blog covers <Link href={topicPath("ai-models")} className={linkClass}>AI models and tools</Link> and{" "}
          <Link href={topicPath("ai-small-business")} className={linkClass}>AI for small businesses</Link>. When no
          off-the-shelf tool fits the job, a custom automation might: talk it through below.
        </p>

        <PostCta />
      </div>
    </BlogShell>
  );
}

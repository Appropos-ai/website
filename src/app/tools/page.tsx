import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BlogShell, Breadcrumbs, JsonLd } from "@/components/blog";
import { cardPath } from "@/lib/share-card";
import { collectionJsonLd, shareMetadata, SITE_NAME, TOOLS_PATH } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

// The free tools index: one card per tool in src/lib/tools.ts.
const title = "Free AI Tools for Small Businesses";
const description =
  "Free tools from Appropos that answer common AI questions for small businesses, such as which AI tool fits a job and what ChatGPT, Claude and Copilot business plans cost a team.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "./" },
  ...shareMetadata({
    title: `${title} | ${SITE_NAME}`,
    description,
    imageAlt: `${title}: ${SITE_NAME}`,
    image: cardPath(TOOLS_PATH),
  }),
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Free tools", path: TOOLS_PATH },
];

export default function ToolsPage() {
  return (
    <BlogShell size="md">
      <JsonLd
        nodes={collectionJsonLd({
          path: TOOLS_PATH,
          name: `${title} | ${SITE_NAME}`,
          description,
          items: TOOLS.map((t) => ({ path: t.path, title: t.name })),
          crumbs,
        })}
      />
      <Breadcrumbs crumbs={crumbs} />

      <header className="mb-10 max-w-3xl">
        <h1 className="mb-6 text-4xl font-bold leading-tight sm:text-5xl">
          Free AI tools for <span className="gradient-text">small businesses</span>
        </h1>
        <p
          id="in-short"
          className="rounded-2xl border border-border bg-card p-6 text-lg leading-relaxed text-foreground-secondary"
        >
          <strong className="text-foreground">In short:</strong> These are free tools from {SITE_NAME} that answer
          common questions a small business has about AI. They run in your browser, need no sign-up, and use only
          published, sourced figures with the date they were checked.
        </p>
      </header>

      <ul className="space-y-4">
        {TOOLS.map((t) => (
          <li key={t.path}>
            <Link
              href={t.path}
              className="group block rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary"
            >
              <h2 className="mb-2 text-xl font-semibold group-hover:text-primary">{t.name}</h2>
              <p className="mb-3 leading-relaxed text-foreground-secondary">{t.description}</p>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                Open the {t.name.toLowerCase()}
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </BlogShell>
  );
}

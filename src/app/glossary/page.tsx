import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { BlogShell, Breadcrumbs, JsonLd } from "@/components/blog";
import { getPublishedPosts, postPath } from "@/lib/blog";
import { GLOSSARY_CATEGORIES, getGlossary, glossaryByLetter, type GlossaryTerm } from "@/lib/glossary";
import { cardPath } from "@/lib/share-card";
import { GLOSSARY_PATH, glossaryPageJsonLd, shareMetadata, SITE_NAME } from "@/lib/site";

// The plain-English AI glossary: one page, one anchor per term (/glossary/#rag), A–Z.
// Data: src/content/glossary.json, validated by src/lib/glossary.ts. The visible
// definitions and the DefinedTermSet JSON-LD are built from the same entries.
const title = "AI Glossary: Plain-English Definitions";
const description =
  "Plain-English definitions of AI terms for small businesses: LLMs, tokens, AI agents, MCP, RAG, fine-tuning, AEO and more, each with what it means in practice.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "./" },
  ...shareMetadata({
    title: `${title} | ${SITE_NAME}`,
    description,
    imageAlt: `${title}: ${SITE_NAME}`,
    image: cardPath(GLOSSARY_PATH),
  }),
};

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const letterId = (letter: string) => `letter-${letter === "#" ? "0" : letter.toLowerCase()}`;
const linkClass = "text-primary hover:underline";

function Term({ term, post }: { term: GlossaryTerm; post?: { slug: string; title: string } }) {
  return (
    <article id={term.slug} className="scroll-mt-28 rounded-2xl border border-border bg-card p-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-xl font-semibold">
          <a href={`#${term.slug}`} className="hover:text-primary">
            {term.term}
          </a>
        </h3>
        <span className="text-xs font-medium uppercase tracking-wide text-foreground-secondary">
          {GLOSSARY_CATEGORIES[term.category]}
        </span>
      </div>
      <p className="mb-3 leading-relaxed text-foreground">{term.definition}</p>
      <p className="leading-relaxed text-foreground-secondary">{term.context}</p>
      {(post || term.sourceUrl) && (
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
          {post && (
            <Link href={postPath(post.slug)} className="inline-flex items-center gap-1 text-primary hover:underline">
              Read more: {post.title}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
          {term.sourceUrl && (
            <a
              href={term.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              Source
              <ExternalLink size={14} aria-hidden="true" />
              <span className="sr-only">: {term.term} (opens in a new tab)</span>
            </a>
          )}
        </p>
      )}
    </article>
  );
}

export default async function GlossaryPage() {
  const terms = getGlossary();
  const groups = glossaryByLetter(terms);
  const present = new Set(groups.map((g) => g.letter));
  const letters = [...ALPHABET, ...(present.has("#") ? ["#"] : [])];
  // A term links its deeper post only while that post is published.
  const posts = new Map((await getPublishedPosts()).map((p) => [p.slug, { slug: p.slug, title: p.title }]));

  return (
    <BlogShell size="md">
      <JsonLd nodes={glossaryPageJsonLd({ name: `${title} | ${SITE_NAME}`, description, terms })} />
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Glossary", path: GLOSSARY_PATH },
        ]}
      />

      <header className="mb-10 max-w-3xl">
        <h1 className="mb-6 text-4xl font-bold leading-tight sm:text-5xl">
          AI glossary: <span className="gradient-text">plain-English definitions</span>
        </h1>
        <p
          id="in-short"
          className="rounded-2xl border border-border bg-card p-6 text-lg leading-relaxed text-foreground-secondary"
        >
          <strong className="text-foreground">In short:</strong> This glossary defines {terms.length} AI terms a
          business owner is likely to hear, from LLMs and tokens to AI agents, MCP, RAG and AEO. Each entry gives a
          one-sentence definition, then what the term means in practice for a small business, with a link to a
          longer post where we have one.
        </p>
      </header>

      <nav aria-label="Glossary A to Z" className="mb-12">
        <ol className="flex flex-wrap gap-1.5">
          {letters.map((letter) => (
            <li key={letter}>
              {present.has(letter) ? (
                <a
                  href={`#${letterId(letter)}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {letter}
                </a>
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/40 text-foreground-secondary/40"
                >
                  {letter}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div id="terms">
        {groups.map(({ letter, terms }) => (
          <section key={letter} aria-labelledby={letterId(letter)} className="mb-12">
            <h2
              id={letterId(letter)}
              className="mb-6 scroll-mt-28 border-b border-border pb-2 text-3xl font-bold text-primary"
            >
              {letter}
            </h2>
            <div className="space-y-4">
              {terms.map((t) => (
                <Term key={t.slug} term={t} post={t.relatedPost ? posts.get(t.relatedPost) : undefined} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="text-foreground-secondary">
        Missing a term? The <Link href="/blog/" className={linkClass}>{SITE_NAME} blog</Link> covers AI agents,
        automation and AI marketing in more depth, and new terms are added here as posts introduce them.
      </p>
    </BlogShell>
  );
}

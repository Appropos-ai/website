import fs from "node:fs";
import path from "node:path";

// The plain-English AI glossary (/glossary/). The data is src/content/glossary.json, read
// and validated at build time: a bad entry fails the build. Each term's slug is its anchor
// (/glossary/#rag), which posts and other pages link to, so a published slug never changes.
// How terms get added is in docs/content-guide.md ("Glossary").

const GLOSSARY_FILE = "src/content/glossary.json";
const BLOG_DIR = "src/content/blog";

// The five groups a term belongs to, in display order. Shown as a label on each term.
export const GLOSSARY_CATEGORIES = {
  models: "Models & tools",
  agents: "Agents",
  building: "Building with AI",
  marketing: "AI search & marketing",
  business: "Business & automation",
} as const;

export type GlossaryCategory = keyof typeof GLOSSARY_CATEGORIES;

export type GlossaryTerm = {
  term: string; // as displayed, e.g. "Retrieval-augmented generation (RAG)"
  slug: string; // the anchor id, e.g. "rag"
  category: GlossaryCategory;
  definition: string; // one sentence starting with the term: "X is …"
  context: string; // one or two sentences of practical context for a small business
  relatedPost?: string; // the slug of the blog post that goes deeper
  sourceUrl?: string; // the owner's own page, for a named standard or product feature
};

class GlossaryError extends Error {
  constructor(where: string, message: string) {
    super(`${GLOSSARY_FILE} ${where}: ${message}`);
  }
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Ids a term's anchor must not collide with: the page's element ids (`in-short`, `terms`,
// `letter-*`) and the fragments its JSON-LD gives other nodes (`#terms`, `#breadcrumb`).
// Add to this when the page or glossaryPageJsonLd in src/lib/site.ts gains an id.
const RESERVED_IDS = new Set(["in-short", "terms", "breadcrumb"]);
const RESERVED_PREFIX = "letter-";
// A definition may open with an article before the term ("An AI agent is …").
const ARTICLE_RE = /^(?:a|an|the)\s+/i;

type Obj = Record<string, unknown>;

function checkFields(where: string, o: unknown, required: string[], optional: string[]): Obj {
  if (typeof o !== "object" || o === null || Array.isArray(o)) throw new GlossaryError(where, "must be an object");
  const obj = o as Obj;
  for (const key of Object.keys(obj)) {
    if (!required.includes(key) && !optional.includes(key)) throw new GlossaryError(where, `unknown field \`${key}\``);
  }
  for (const key of required) {
    if (!(key in obj)) throw new GlossaryError(where, `\`${key}\` is required`);
  }
  return obj;
}

function str(where: string, field: string, value: unknown): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new GlossaryError(where, `\`${field}\` must be a non-empty string`);
  }
  return value.trim();
}

// True when `definition` opens with `term` (ignoring case and one leading article) and the
// term is followed by a word break, so "Model" doesn't match "Models are …".
function startsWithTerm(definition: string, term: string): boolean {
  const lower = term.toLowerCase();
  return [definition, definition.replace(ARTICLE_RE, "")].some((d) => {
    if (!d.toLowerCase().startsWith(lower)) return false;
    const next = d.charAt(term.length);
    return next === "" || /[\s,;:.]/.test(next);
  });
}

function validateTerm(o: unknown, i: number): GlossaryTerm {
  const where = `terms[${i}]`;
  const t = checkFields(
    where,
    o,
    ["term", "slug", "category", "definition", "context"],
    ["relatedPost", "sourceUrl"],
  );
  const term: GlossaryTerm = {
    term: str(where, "term", t.term),
    slug: str(where, "slug", t.slug),
    category: str(where, "category", t.category) as GlossaryCategory,
    definition: str(where, "definition", t.definition),
    context: str(where, "context", t.context),
  };
  const at = `${where} (${term.term})`;
  if (!SLUG_RE.test(term.slug)) throw new GlossaryError(at, `\`slug\` must be kebab-case (got ${term.slug})`);
  if (RESERVED_IDS.has(term.slug) || term.slug.startsWith(RESERVED_PREFIX)) {
    throw new GlossaryError(at, `\`slug\` ${term.slug} is an id the page already uses`);
  }
  if (!Object.hasOwn(GLOSSARY_CATEGORIES, term.category)) {
    throw new GlossaryError(
      at,
      `\`category\` must be one of ${Object.keys(GLOSSARY_CATEGORIES).join(", ")} (got ${term.category})`,
    );
  }
  if (!startsWithTerm(term.definition, term.term)) {
    throw new GlossaryError(at, "`definition` must start with the term (\"<term> is …\", optionally after A/An/The)");
  }
  if (!term.definition.endsWith(".")) throw new GlossaryError(at, "`definition` must end with a period");
  if (t.relatedPost !== undefined) {
    term.relatedPost = str(where, "relatedPost", t.relatedPost);
    if (!fs.existsSync(path.join(process.cwd(), BLOG_DIR, `${term.relatedPost}.mdx`))) {
      throw new GlossaryError(at, `\`relatedPost\` names no post in ${BLOG_DIR}/ (got ${term.relatedPost})`);
    }
  }
  if (t.sourceUrl !== undefined) {
    const s = str(where, "sourceUrl", t.sourceUrl);
    let parsed: URL;
    try {
      parsed = new URL(s);
    } catch {
      throw new GlossaryError(at, `\`sourceUrl\` is not a URL: ${s}`);
    }
    if (parsed.protocol !== "https:") throw new GlossaryError(at, `\`sourceUrl\` must be https://: ${s}`);
    term.sourceUrl = s;
  }
  return term;
}

export function validateGlossary(raw: unknown): GlossaryTerm[] {
  const top = checkFields("(top level)", raw, ["terms"], []);
  if (!Array.isArray(top.terms)) throw new GlossaryError("(top level)", "`terms` must be an array");
  const terms = top.terms.map(validateTerm);
  const slugs = new Set<string>();
  const names = new Set<string>();
  for (const t of terms) {
    if (slugs.has(t.slug)) throw new GlossaryError("terms", `duplicate slug: ${t.slug}`);
    slugs.add(t.slug);
    const name = t.term.toLowerCase();
    if (names.has(name)) throw new GlossaryError("terms", `duplicate term: ${t.term}`);
    names.add(name);
  }
  return terms;
}

// Every term, A–Z by its displayed name.
export function getGlossary(): GlossaryTerm[] {
  const file = path.join(process.cwd(), GLOSSARY_FILE);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    throw new GlossaryError("", `could not be read as JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
  // By heading letter first ("#" after Z, as in the page's jump list), then by name.
  const rank = (t: GlossaryTerm) => (termLetter(t) === "#" ? 26 : termLetter(t).charCodeAt(0) - 65);
  return validateGlossary(raw).sort(
    (a, b) => rank(a) - rank(b) || a.term.localeCompare(b.term, "en", { sensitivity: "base" }),
  );
}

// The A–Z heading a term files under: its first letter, upper-cased with any accent dropped
// ("É" files under E), or "#" for a digit or symbol.
export function termLetter(t: GlossaryTerm): string {
  const c = t.term.charAt(0).normalize("NFD").charAt(0).toUpperCase();
  return c >= "A" && c <= "Z" ? c : "#";
}

// Terms grouped by letter, in A–Z order with "#" last (getGlossary's order).
export function glossaryByLetter(terms: GlossaryTerm[]): { letter: string; terms: GlossaryTerm[] }[] {
  const groups = new Map<string, GlossaryTerm[]>();
  for (const t of terms) {
    const letter = termLetter(t);
    groups.set(letter, [...(groups.get(letter) ?? []), t]);
  }
  return [...groups.entries()].map(([letter, terms]) => ({ letter, terms }));
}

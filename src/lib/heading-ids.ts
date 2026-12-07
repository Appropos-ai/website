// A rehype plugin that gives each H2/H3 in a post body an id, so a heading can be linked
// to. The id comes from the heading's full text, including text inside inline markup
// (bold, code, links), and repeats get a numeric suffix (-2, -3) so every id on the page
// is unique. Ids the post page itself uses for its own sections are reserved.
//
// A heading that already has an id keeps it: remark-gfm renders the footnotes section as
// <h2 id="footnote-label">, which every footnote reference names in aria-describedby, and
// an explicit id may be linked to. A first pass collects every id already in the body,
// whether set by a plugin (a hast element's `id` property) or written in the post as JSX
// (`<div id="x">`, a literal-string `id` attribute on an MDX JSX element), so generated ids
// never collide with them. Since an existing id is kept as is, an existing id that is
// reserved or appears twice fails the build (blog.ts names the post), rather than shipping
// a page with two elements sharing an id.

// The few hast fields this plugin reads; hast's own types aren't a direct dependency.
type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  // MDX JSX elements (mdxJsxFlowElement / mdxJsxTextElement) carry attributes, not properties.
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: HastNode[];
};

// Section ids the post page renders outside the body (Faq.tsx, RelatedPosts.tsx).
const RESERVED_IDS = ["faq", "related"];

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function rehypeHeadingIds() {
  return (tree: HastNode) => {
    const used = new Set(RESERVED_IDS);
    const existingId = (node: HastNode): string | undefined => {
      const id = node.properties?.id;
      return typeof id === "string" && id !== "" ? id : undefined;
    };

    const jsxId = (node: HastNode): string | undefined => {
      const attr = node.attributes?.find((a) => a.type === "mdxJsxAttribute" && a.name === "id");
      return typeof attr?.value === "string" && attr.value !== "" ? attr.value : undefined;
    };

    const collect = (node: HastNode) => {
      const id =
        node.type === "element"
          ? existingId(node)
          : node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement"
            ? jsxId(node)
            : undefined;
      if (id) {
        if (RESERVED_IDS.includes(id)) {
          throw new Error(`id "${id}" is reserved for the post page's own section; rename it`);
        }
        if (used.has(id)) throw new Error(`id "${id}" is used twice in the post body`);
        used.add(id);
      }
      node.children?.forEach(collect);
    };
    collect(tree);

    const visit = (node: HastNode) => {
      if (node.type === "element" && (node.tagName === "h2" || node.tagName === "h3")) {
        if (existingId(node)) return;
        const base = slugifyHeading(textOf(node));
        if (base) {
          let id = base;
          for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
          used.add(id);
          node.properties = { ...node.properties, id };
        }
        return;
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}

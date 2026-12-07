// A rehype plugin that gives each H2/H3 in a post body an id, so a heading can be linked
// to. The id comes from the heading's full text, including text inside inline markup
// (bold, code, links), and repeats get a numeric suffix (-2, -3) so every id on the page
// is unique. Ids the post page itself uses for its own sections are reserved.
//
// A heading that already has an id keeps it: remark-gfm renders the footnotes section as
// <h2 id="footnote-label">, which every footnote reference names in aria-describedby, and
// an explicit id may be linked to. A first pass collects every id already in the body
// (any element), so generated ids never collide with them.

// The few hast fields this plugin reads; hast's own types aren't a direct dependency.
type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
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

    const collect = (node: HastNode) => {
      if (node.type === "element") {
        const id = existingId(node);
        if (id) used.add(id);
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

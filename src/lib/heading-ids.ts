// A rehype plugin that gives each H2/H3 in a post body an id, so a heading can be linked
// to. The id comes from the heading's full text, including text inside inline markup
// (bold, code, links), and repeats get a numeric suffix (-2, -3) so every id on the page
// is unique. Ids the post page itself uses for its own sections are reserved.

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
    const visit = (node: HastNode) => {
      if (node.type === "element" && (node.tagName === "h2" || node.tagName === "h3")) {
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

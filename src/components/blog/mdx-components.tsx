import type { ReactNode } from "react";

// Headings in a post body are H2/H3; the page's only H1 is the title. Anchors in the
// body get ids so a heading can be linked to.
function slugifyHeading(children: unknown): string | undefined {
  const text = typeof children === "string" ? children : Array.isArray(children) ? children.join("") : "";
  const id = text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return id || undefined;
}

type HeadingProps = { children?: ReactNode };
export const MDX_COMPONENTS = {
  h1: () => {
    throw new Error("Don't use an H1 (#) in a post body: the title is the page's H1. Start at ##.");
  },
  h2: ({ children }: HeadingProps) => <h2 id={slugifyHeading(children)}>{children}</h2>,
  h3: ({ children }: HeadingProps) => <h3 id={slugifyHeading(children)}>{children}</h3>,
};


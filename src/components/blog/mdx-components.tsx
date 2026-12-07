// Headings in a post body are H2/H3; the page's only H1 is the title. Their anchor ids
// are added at compile time by rehypeHeadingIds (src/lib/heading-ids.ts).
export const MDX_COMPONENTS = {
  h1: () => {
    throw new Error("Don't use an H1 (#) in a post body: the title is the page's H1. Start at ##.");
  },
};

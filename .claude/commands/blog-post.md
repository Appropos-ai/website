---
description: Write (or revise) an appropos.ai blog post to the SEO/AEO standard — one question from the bank, answer-first, sourced facts, FAQ frontmatter, build and read the page, update the bank row.
argument-hint: [a "Blog post:" work item number, a question to answer, or a slug to revise]
---

Write a blog post for appropos.ai. `$ARGUMENTS` is one of:

- **a work item number** (`7`, `#7`): a `Blog post: <question>` item filed by the
  scheduled blog-post runs (Mon/Wed/Fri). Read it in full first, with its comments
  (`cowboy items view <N> --comments`, or the forge command your prompt gives). Its body
  names the question and the question-bank row. That question is the post's question.
- **a question**: write the post that answers it.
- **an existing slug** (`src/content/blog/<slug>.mdx`): revise that post (see step 8).
- **empty**: propose three `gap` questions from `docs/seo-question-bank.md` that no post
  covers, one per topic where possible. In an unattended run, take the first and say so.

**Picking a question (rotation).** When you choose the question (an empty run, or a schedule
filing an item), about one post in three comes from the `ai-small-business` hub until each
starting industry in the bank has a post: count the last three published posts
(`ls -t src/content/blog/`, or their `publishDate`) and, if none of them is in
`ai-small-business`, pick from that hub. Otherwise spread picks across the hubs in
"What we cover" (`docs/content-guide.md`), favouring hubs with no published post yet.

Never ask for input mid-run. If a step can't be done honestly (no sources, the question
duplicates a post), stop and say why rather than writing a weaker post.

1. **Read the rules.** `docs/content-guide.md` in full, then Part A of
   `~/aws-jeffshouse/guides/seo-aeo-content.md` (or load the `seo-aeo-content` skill). Read
   `src/content/blog/what-is-an-ai-agent.mdx` as the reference post. Check the post's hub
   against "What we cover", and follow its hub rules: the industry guardrails for an
   `ai-small-business` post, the "Tool and model facts" rule for every `ai-models` post
   (not only comparisons), the marketing-services rule for an `ai-content` or `ai-growth`
   post.
2. **Pin the one question and dedupe it (Rule 2).** Find its row in
   `docs/seo-question-bank.md`. Then check that no published post already answers it:
   `ls src/content/blog/`, and `grep -ril "<2–3 key words>" src/content/blog/` for each
   distinctive term. Read every hit's title, H2s and FAQ.
   - Another post answers it in other words → don't write a new post. Add the question,
     verbatim, to that post's `faq` (keep it at ≤ 6), mark the row `phrasing` with the post's
     path, and report that instead.
   - It overlaps a page outside the blog (the home page, `/book/`, the Coeur d'Alene
     services page) → the post must take a clearly different query; say which in the report.
   - Otherwise use the question's wording for the title and the `**In short:**`.
3. **Research before writing.** Every outside fact comes from a public page you actually
   opened, cited inline with a link to the primary source (Rule 5). Note each claim with its
   URL as you go; you'll report them. Facts about Appropos come only from the live site
   (`src/lib/site.ts`, `src/lib/services.ts`, `src/components/sections/`). No invented clients, quotes, case studies,
   figures or prices. A worked example says it is one. For a `coeur-dalene-tech` post, if
   public sources can't support ~600 honest words with real local substance, stop: mark the
   row `skip` with the reason, and report that.
4. **Write `src/content/blog/<slug>.mdx`.** The slug is kebab-case and keyword-bearing, with no
   date; it becomes the URL and can never change. Frontmatter (schema in the content guide;
   `src/lib/blog.ts` fails the build on a bad one):
   - `title` ≤ 60 characters, the question in the searcher's words, unique;
   - `description` 120–170 characters, a standalone answer;
   - `publishDate`: **today's date** (`date +%F`). The post publishes when its MR merges;
   - `topics`: 1–2 slugs from `src/lib/blog-topics.ts`, the primary one first;
   - `faq`: 3–6 self-contained `{q, a}` pairs, using related bank questions verbatim where
     they read naturally, and never repeating a body heading;
   - `heroAlt`: "Share card reading: <title>".

   Body: the `**In short:**` paragraph (2–4 sentences that fully answer the question), then
   `**Key takeaways**` with 3–6 bullets, then `##` question-shaped headings with the answer in
   the first sentence under each. Name the subject in every section. Steps as numbered lists,
   comparisons as tables. 600–1,200 words. 2–3 internal links with descriptive anchors (another
   post, a topic hub, `/#services`), trailing slashes, and only to published pages. **No CTA in
   the body**: the page adds the one "Book a call" block itself.

   **Glossary** (`src/content/glossary.json`, rules under "Glossary" in the content guide):
   - You may link a technical term's first mention to `/glossary/#<slug>` when the glossary
     has it (these don't count toward the 2–3 internal links).
   - If the post introduces an AI term the glossary lacks, add an entry in the same change.
   - If the post is the deeper explanation of a glossary term, set that entry's `relatedPost`
     to the post's slug.
5. **Run the Part A checklist** (the standard's "Before publishing" list) item by item and fix
   what fails. Count the title and description lengths rather than estimating.
6. **Update the bank row** in `docs/seo-question-bank.md` in the same change: status
   `covered`, **Answered by** `/blog/<slug>/`. Mark any other row the post now answers
   (`covered` as a heading, `phrasing` as an FAQ). Add newly found questions as `gap` rows.
7. **Build and read the rendered page.**
   - `npm run lint` and `npm run build` must pass. A frontmatter error names the file and
     field.
   - Check the output: `out/blog/<slug>/index.html` exists, with the post's text in the raw
     HTML; the post is in `out/sitemap.xml` and `out/blog/rss.xml`.
   - Look at `out/blog/<slug>/card.png` (open the image) and check the title wraps cleanly.
   - Serve `out/` (`npx serve out -l 4310`), open `/blog/<slug>/` in a headless browser and
     read it once as a visitor: the answer box, headings, table, FAQ, byline, related posts.
     Save a screenshot and print `COWBOY_ARTIFACT: <absolute path>` when running under
     cowboy.
8. **Revising an existing post:** keep the slug and `publishDate`. Set `updatedDate` to today
   only for a material change (new facts, a new section, a changed figure), never for a typo.
9. **Commit** the MDX, the bank change and any glossary change together, by explicit path, with a subject like
   `Add blog post: <question>` and, from a work item, a `Part of #<N>` line.

Report: the question answered and its bank row, the slug and publish date, every outside fact
with its source URL, the Part A checklist result item by item, and anything you couldn't
verify and so left out. Under cowboy, put the checklist in the MR description.

Merging: a post that meets the **Publishing approval** in `docs/content-guide.md` may
auto-merge without asking Jeff. Hold the MR for him only for what that section names: a
change to the bio or author page, a new claim about Jeff or Appropos, or a quote from a
real person.

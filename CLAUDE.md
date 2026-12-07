# CLAUDE.md — Appropos website

Instructions for Claude Code sessions (and cowboy's pipeline stages) working on
**appropos.ai**, the public marketing site for Appropos.

## What this is

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS 4 + Framer Motion, lucide-react
  icons, react-hook-form for the contact form.
- **Static export** (`output: 'export'` in `next.config.ts`) into `out/` — no Next server
  runtime, no Next route handlers, no `next/image` optimisation (`images.unoptimized`).
- **Exactly one Cloudflare Pages Function:** `functions/api/contact.ts` (`POST /api/contact`).
  It is not part of Next: Pages builds `functions/` next to `out/`. It verifies a Turnstile
  token and emails the contact form to `CONTACT_TO` over SMTP (`worker-mailer`, STARTTLS on
  587). Config is env-only. Plain vars `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `CONTACT_TO`
  live in `wrangler.jsonc` (`vars`, production + preview): because that file exists, Pages
  ignores plain-text vars set in the dashboard. Only the secrets `SMTP_PASS` and
  `TURNSTILE_SECRET_KEY` are set in the dashboard on the Pages project `website`
  (Production + Preview). Missing config → 500; never add a hard-coded fallback in code. It has its own
  `functions/tsconfig.json` (Workers types) and is excluded from the root tsconfig.
  The Turnstile site key is a public constant in `Contact.tsx`.
- Pages: `src/app/page.tsx` (landing, built from `src/components/sections/*`),
  `src/app/book/` (booking embed), the blog under `src/app/blog/` and the author page
  `src/app/about/jeff-pelton/` (see **Blog** below), the local page `src/app/coeur-dalene/`,
  the events calendar `src/app/events/` (see **Events** below) and the AI glossary
  `src/app/glossary/` (data `src/content/glossary.json`, validated by `src/lib/glossary.ts`;
  rules under "Glossary" in `docs/content-guide.md`), and the free tools under `src/app/tools/`
  (the AI cost estimator; prices in `src/content/ai-pricing.json`, validated by
  `src/lib/ai-pricing.ts`; and the AI tool picker, rules in `src/content/ai-tool-picks.json`,
  validated by `src/lib/ai-tool-picks.ts`; rules under "Free tools" in `docs/content-guide.md`). Root layout and metadata in
  `src/app/layout.tsx`.
- Analytics: Umami (`https://s.wefav.com/js/site.js`, website id in `layout.tsx`);
  the contact form fires `contact-submit` events. Keep the snippet intact.

## Deploys — merging to `master` ships to production

- **Cloudflare Pages is connected to this GitHub repo** (Workers & Pages app; check run
  "Cloudflare Pages" on every commit). A push to `master` builds and deploys
  **https://appropos.ai** (CNAME → `website-7zb.pages.dev`). Branch pushes get preview
  deploys.
- `wrangler.jsonc` names the Pages project (`website`, output `out/`) and holds the
  Function's `compatibility_date` and plain `vars`. It is the source of truth for non-secret
  vars; plain-text vars added in the dashboard are ignored.
- **IndexNow runs from GitHub Actions after each `master` push** (`.github/workflows/indexnow.yml`,
  `scripts/indexnow.mjs`): it waits for the "Cloudflare Pages" check run, diffs the live
  sitemap and pings IndexNow with new or changed URLs. The key is `public/<32-hex>.txt`
  (public by design); keep exactly one. Index coverage and the AI-visibility panel are checked
  monthly per `docs/ai-visibility-panel.md`.
- **Response headers:** `public/_headers` (copied to `out/_headers`) sets `X-Frame-Options`,
  `frame-ancestors 'none'` and `Permissions-Policy` on `/*` and an immutable one-year cache on
  `/_next/static/*` only (hashed files; never mark HTML, `/api/*` or unhashed assets immutable).
  No full CSP there. HSTS lives in the Cloudflare zone, not in `_headers`. Pages applies
  `_headers` to static assets only, not to Function responses: `/api/contact` replies don't
  carry these headers (harmless for JSON; set them in the Function if that ever matters).
- So: never push anything to `master` that doesn't pass the gate below.

## Gate (must pass before every commit)

```sh
npm ci            # if node_modules is missing
npm run lint      # eslint — must be clean
npm run build     # next build + static export to out/ — must succeed
npm run typecheck:functions   # tsc over functions/ — must be clean
```

To exercise the Function locally: `wrangler pages dev` reads the plain vars from
`wrangler.jsonc`; put the secrets (and any var overrides, e.g. a reachable `SMTP_HOST`) in a
git-ignored `.dev.vars`, whose values win (Turnstile
always-pass secret `1x0000000000000000000000000000000AA`, always-fail
`2x0000000000000000000000000000000AA`; any SMTP you can reach), build with
`NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000BB` (invisible test key), then
`npx wrangler pages dev out` (don't add wrangler as a dependency) and use port 8788.

There is no test suite. For a visual change, build, serve `out/` (`npx serve out -l 4310`),
and screenshot the affected page in a headless browser.

## Conventions

- Small, focused changes; imperative, sentence-case commit subjects.
- Don't add dependencies without a reason stated in the plan.
- Keep it static-export-safe: no server actions, no route handlers, no runtime-only APIs.
- SEO metadata: site facts, the home title/description, the JSON-LD graph and
  `shareMetadata()` (Open Graph + Twitter: share image, handles, site name) live in
  `src/lib/site.ts`; `src/app/layout.tsx` applies them. A page with its own title sets
  metadata in its segment (a sibling `layout.tsx` for client pages, as in `src/app/book/`)
  and builds openGraph/twitter with `shareMetadata()`, since child objects replace the
  root's. Add the page to `PATHS` in `src/app/sitemap.ts`. Page-level JSON-LD builders
  (`BlogPosting`, `Blog`, `CollectionPage`, `ProfilePage`, `BreadcrumbList`) are in `site.ts`
  too, and reference the root graph's nodes by `@id`.
- Site nav and footer links are absolute (`/#services`, `/blog/`) so they work from every
  page; on `/` they smooth-scroll.

## Blog

- **What Appropos covers:** read "What we cover" in `docs/content-guide.md` before writing
  posts or marketing copy. It lists the specialization areas, their hubs and homepage service
  groups (`src/lib/services.ts`); areas change only with Jeff's say-so.
- **Writing a post:** run `/blog-post` (`.claude/commands/blog-post.md`). The rules are in
  `docs/content-guide.md` (the project companion to the shared SEO/AEO standard,
  `~/aws-jeffshouse/guides/seo-aeo-content.md`) and the candidate questions in
  `docs/seo-question-bank.md`. A `Blog post: <question>` work item is built with `/blog-post`.
- **Off-site outreach** (listings, local organizations, the meetup, press, YouTube,
  directories, Reddit, and the placement log) follows `docs/marketing/outreach.md`. It is a plan:
  contact no one and create no account without Jeff's say-so.
- **Mechanics:** posts are `src/content/blog/<slug>.mdx`, compiled at build time by
  `next-mdx-remote` in `src/lib/blog.ts`, which validates the frontmatter and fails the build
  on a bad post. Every consumer gets posts from `getPublishedPosts()`, which drops drafts and
  posts dated after the build date. Topics (hubs, order, intros) are the registry in
  `src/lib/blog-topics.ts`. Pages: `/blog/`, `/blog/<slug>/`, `/blog/topics/<topic>/`,
  `/about/jeff-pelton/`.
- **Build-time routes** (force-static route handlers, allowed under static export like
  `robots.ts`): `/blog/rss.xml` and the 1200×630 share cards, `card.png/route.tsx` next to
  each page, rendered with `next/og` from `src/lib/share-card.tsx`. Posts and hubs add
  themselves to `sitemap.ts` with `lastmod` from frontmatter (a hub also from the git date of
  its own text); only hand-written pages go in `PATHS`.
- Never rename a published post's file: the slug is the URL and the site has no redirects.

## Events

- `/events/` lists local AI and tech events from `src/content/events.json`, validated at build
  by `src/lib/events.ts` (a bad entry fails the build; upcoming/past is split by build time).
- **Before touching the data or the page, read `docs/events.md`**: the sources, the rules
  (only events confirmed on the organizer's own page, never a guessed date) and the weekly
  run's prompt. A data-only change commits `events.json` as `Events update <YYYY-MM-DD>`.

## Forge

This project's backlog is **cowboy's own** (`provider: local`) — there are no GitHub issues
or PRs. Use the commands in the **Forge tooling** block cowboy appends to your prompt to
read items, post notes and edit the MR. Default branch: `master`.

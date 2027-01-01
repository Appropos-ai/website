# Appropos website

The public marketing site for Appropos: **https://appropos.ai**.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Framer Motion, lucide-react icons and
react-hook-form for the contact form. The site is a **static export**
(`output: 'export'` in `next.config.ts`). The only server code is one Cloudflare Pages
Function for the contact form (see [Contact form](#contact-form)).

## Getting started

You need Node.js 20.19+, 22.13+ or 24+. Next 16 needs 20.9 or newer, and the lint toolchain
(typescript-eslint) needs 20.19 or 22.13. The range is also in `engines` in `package.json`.

```sh
git clone https://github.com/Appropos-ai/website.git
cd website
npm ci
npm run dev     # http://localhost:3000
```

Before every commit:

```sh
npm run lint    # eslint, must be clean
npm run build   # next build + static export to out/
npm run typecheck:functions   # type-check the Pages Function in functions/
```

To preview the production build locally, run `npx serve out`. Don't use `npm run start`:
`next start` doesn't work with `output: 'export'`.

## Deploys

Cloudflare Pages is connected to this GitHub repo:

- A push to `master` builds and deploys **https://appropos.ai**.
- A push to any other branch gets a preview deploy.
- After each push to `master`, the IndexNow workflow (`.github/workflows/indexnow.yml`) waits
  for the deploy, then tells Bing (via IndexNow) which sitemap URLs are new or changed. It
  needs no secrets; the key is the `public/<key>.txt` file. Run it by hand (Actions → IndexNow
  → Run workflow) to resubmit every URL, or locally with `node scripts/indexnow.mjs --dry-run`.
- `public/_headers` (copied to `out/_headers`) sets clickjacking and permissions headers on
  every page and a one-year immutable cache on the hashed `/_next/static/*` assets. HSTS is set
  in the Cloudflare zone, not there. Pages applies `_headers` to static assets only, so the
  contact Function's `/api/contact` responses don't carry them.

The build command is set in the Cloudflare Pages dashboard, not in this repo. `wrangler.jsonc`
names the Pages project (`website`) and its output directory (`out/`), and holds the contact
Function's `compatibility_date` and plain variables. Merging to `master` ships to production, so only merge changes that pass lint
and build.

`CLAUDE.md` is the source of truth for the deploy and pre-commit rules. If they change, update
it first and then this summary.

## Where things live

- Landing page sections (copy and layout): `src/components/sections/` (`Hero.tsx`,
  `Services.tsx`, `About.tsx`, `Contact.tsx`), assembled in `src/app/page.tsx`. Keep the copy
  verifiable: no invented testimonials, client counts, team size or stats. The services (three
  groups, their cards and blog hubs) are data in `src/lib/services.ts`; what Appropos covers is
  recorded in `docs/content-guide.md` ("What we cover").
- Booking page: `src/app/book/`.
- Blog: posts are MDX files in `src/content/blog/`, topics in `src/lib/blog-topics.ts`, pages
  in `src/app/blog/`, the author page in `src/app/about/jeff-pelton/`. See [Blog](#blog).
- Brand colours and theme variables: CSS variables at the top of `src/app/globals.css`.
- Shared navigation, footer and UI pieces: `src/components/layout/` and `src/components/ui/`.
- Static files (share image, icons, manifest): `public/`. The PNGs and `src/app/favicon.ico`
  are rendered by `node scripts/render-brand-assets.mjs`, which uses chrome-headless-shell (see
  the script's header). Rerun it after a brand change and commit the output.

## Contact form

The form in `src/components/sections/Contact.tsx` runs an invisible Cloudflare Turnstile
check, then POSTs JSON to `/api/contact`. That's the Pages Function
`functions/api/contact.ts`. It verifies the Turnstile token, validates the fields and emails
the message to `CONTACT_TO` through `mail.wefav.com:587` (STARTTLS). The email comes from
`Appropos website <forms@wefav.com>`, with Reply-To set to the visitor. If sending fails, the
visitor sees an error that points them to contact@appropos.ai.

The form works only with JavaScript. The submit button is disabled in the static HTML until the
page has hydrated, and the form has `method="post"`, so a submit that React doesn't handle can't
put the visitor's details in the URL (Pages answers it with a 405 and nothing is sent). Without
JavaScript, a `<noscript>` message shows the email address instead.

The Function's configuration comes from two places, both applying to Production and Preview:

| Name | Kind | Where | Value |
| --- | --- | --- | --- |
| `SMTP_HOST` | variable | `wrangler.jsonc` (`vars`) | `mail.wefav.com` |
| `SMTP_PORT` | variable | `wrangler.jsonc` (`vars`) | `587` |
| `SMTP_USER` | variable | `wrangler.jsonc` (`vars`) | `forms@wefav.com` (also the From address) |
| `CONTACT_TO` | variable | `wrangler.jsonc` (`vars`) | `contact@appropos.ai` |
| `SMTP_PASS` | secret | dashboard | the `forms@wefav.com` mailbox password |
| `TURNSTILE_SECRET_KEY` | secret | dashboard | the Turnstile widget's secret key |

Because the repo has a `wrangler.jsonc`, Pages takes plain variables only from that file and
ignores plain-text variables set in the dashboard. Change them in `wrangler.jsonc`. Only the
two secrets are set in the dashboard (Pages project `website` → Settings → Variables and
Secrets, Production and Preview).

If any of them is missing, every submission returns 500 and the log names what's missing.

To test it locally, create a git-ignored `.dev.vars` with the two secrets. `wrangler pages dev`
reads the plain variables from `wrangler.jsonc`; any you put in `.dev.vars` (for example an
`SMTP_HOST` you can reach) override them. Use Cloudflare's
Turnstile test secret `1x0000000000000000000000000000000AA` (always passes) or
`2x0000000000000000000000000000000AA` (always fails), and an SMTP server you can reach.
Then run:

```sh
NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000BB npm run build   # Turnstile test site key
npx wrangler pages dev out                                            # http://localhost:8788
```

## Blog

`/blog/` lists posts newest first, `/blog/<slug>/` is a post and `/blog/topics/<topic>/` is a
hub per topic. The RSS feed is `/blog/rss.xml`. Each post and hub gets a generated 1200×630
share card (`card.png` next to the page), JSON-LD and a sitemap entry dated from its
frontmatter. The home page shows the latest three posts.

To write a post, run `/blog-post` in Claude Code, or follow `docs/content-guide.md` by hand:
add `src/content/blog/<slug>.mdx` with the frontmatter described there, then `npm run build`.
The build fails on bad frontmatter. A post with `draft: true` or a future `publishDate` isn't
published (no pages, sitemap or RSS entry) until a build on or after that date. Candidate
questions are in `docs/seo-question-bank.md`.

## Events

`/events/` is a calendar of AI and tech events in Coeur d'Alene, North Idaho and Spokane:
upcoming events, recurring groups and past events from the last 12 months. The data is
`src/content/events.json`; the build validates it (a bad entry fails the build) and moves an
event to Past once it has ended. A weekly run keeps it current following `docs/events.md`,
which holds the sources, the rules (organizer-confirmed only, never a guessed date) and the
run's prompt.

## Glossary

`/glossary/` is a plain-English AI glossary: one page, an A–Z jump list and an anchor per term
(`/glossary/#rag`). The data is `src/content/glossary.json`; the build validates it (unique
slugs and terms, a definition that starts with the term, a `relatedPost` that exists) and
emits the visible entries and the `DefinedTermSet` JSON-LD from the same data. Rules for adding
terms are in `docs/content-guide.md` ("Glossary").

## Free tools

`/tools/` lists free interactive tools (registry: `src/lib/tools.ts`). The first is the AI cost
estimator, `/tools/ai-cost-estimator/`: a visitor picks a team size, the AI business plans
they're considering (ChatGPT Business, Claude Team, Microsoft 365 Copilot Business, or a custom
line) and billing, and gets a monthly and yearly cost from published list prices. It runs
entirely in the browser. The prices are `src/content/ai-pricing.json`, each with its source URL
and checked-on date; the build validates them, and the page's pricing table, answer and FAQ are
server-rendered from the same data. Rules for re-checking prices are in `docs/content-guide.md`
("Free tools").

The second is the AI tool picker, `/tools/ai-tool-picker/`: a visitor answers four questions
(the main job, Google Workspace or Microsoft 365, budget, data sensitivity) and gets one to three
of ChatGPT, Claude, Microsoft 365 Copilot and Gemini in Google Workspace, each with a sourced
reason, the plan to start on, a vendor link and a related glossary entry or post. The rules are
`src/content/ai-tool-picks.json` (every claim with a source URL and checked-on date; prices come
from `ai-pricing.json`), validated at build; the matching in `src/lib/ai-tool-pick.ts` also
renders the page's server-side "best tool by job" table.

## Analytics

Umami (self-hosted at `https://s.wefav.com`). The tracking snippet and website id are in
`src/app/layout.tsx`. The contact form (`src/components/sections/Contact.tsx`) sends
`contact-submit` events. A failed one carries a fixed `reason` code (`turnstile-unavailable`,
`turnstile-timeout`, `turnstile-error`, `network`, `verification`, `validation` or `server`) and
never any visitor data.

The snippet's `data-before-send` hook (`umamiBeforeSend`, inline in the layout) removes `name`,
`email` and `message` from the page address and referrer before anything is sent, so reopening an
old address that holds contact-form details doesn't report them. Other parameters are kept.

Once a month, Google index coverage, Bing and a fixed panel of buyer prompts to AI assistants
are checked and logged in `docs/ai-visibility-panel.md`, which holds the procedure.

## SEO

Business facts, the home title and description, and the JSON-LD graph (Organization +
ProfessionalService, the founder Person, WebSite) live in `src/lib/site.ts`. The root layout
(`src/app/layout.tsx`) uses them for the metadata (Open Graph, Twitter) and emits the JSON-LD.
The title uses a template, so a page that sets `title: "Foo"` renders as "Foo | Appropos". A
client-component page sets its metadata from a sibling `layout.tsx` (see `src/app/book/`).
A page that sets its own title builds its Open Graph and Twitter blocks with `shareMetadata()`
from `site.ts`, which holds the share image, handles and site name.

Blog pages add their own JSON-LD (`BlogPosting`, `Blog`, `CollectionPage`, `ProfilePage`,
breadcrumbs) from builders in `site.ts`.

`robots.txt` and `sitemap.xml` are generated at build time from `src/app/robots.ts` (allow-all
plus named search and AI crawlers) and `src/app/sitemap.ts`. Blog posts and hubs are added automatically, dated by
`updatedDate ?? publishDate` (a hub by its newest post, or by the last commit to
`blog-topics.ts` or the hub page if that is later). When you add any other page, add its path to `PATHS` in
`sitemap.ts`, and to `PAGE_SOURCES` if its source isn't just
`src/app/<path>/page.tsx`. Each `<lastmod>` is the date of the last git commit that touched
those sources. Cloudflare Pages clones shallow, so `npm run build` first fetches the full
history (`scripts/deepen-git-history.mjs`). If history is still missing, `<lastmod>` is left
out rather than guessed and the build log says so.

# KLMA Foundation — holding page

A single-page site for the KLMA Foundation, a not-for-profit forming to protect grassroots
live music. It says who we are, what we believe, and collects email addresses from people
who want to be part of it.

**Live:** https://klma.foundation
**Deploying it:** see [DEPLOY.md](./DEPLOY.md)

---

## Getting started

```bash
npm install
npm run dev          # page only, http://localhost:5173
```

`npm run dev` serves the page with hot reload but **no `/api` routes** — those need the
Workers runtime. When you are changing anything under `functions/`:

```bash
cp .dev.vars.example .dev.vars   # fill in IP_HASH_SALT and EXPORT_TOKEN
npm run db:local                 # create the local D1 tables, once
npm run dev:functions            # full site + API, http://localhost:8788
```

## Stack

| Piece     | Choice                       | Why                                                                     |
| --------- | ---------------------------- | ----------------------------------------------------------------------- |
| Build     | Vite + React 19 + TypeScript | One page, no router, no state library. It does not need them.           |
| Styling   | Tailwind v4                  | Tokens in `src/index.css`; no config file needed in v4.                 |
| Hosting   | Cloudflare Pages             | Free, fast from the UK, and the form needs a server function.           |
| Signups   | Cloudflare D1                | The list is the asset. It lives in a database we own.                   |
| Notifying | AWS SNS (optional)           | An email when someone joins. Off by default; the list works without it. |

## Repo map

```
src/
  site.config.ts        Domain, title, description. THE single source of truth.
  App.tsx               The whole page. Sections are inline; components are shared bits.
  index.css             Design tokens + the handful of effects Tailwind can't express.
  components/           Mark, Marquee, Reveal, SignupForm, ErrorBoundary.
functions/api/
  subscribe.ts          POST /api/subscribe — validate, rate limit, store, notify.
  export.ts             GET  /api/export — the list as CSV, behind a bearer token.
schema.sql              D1 tables. Safe to re-run.
scripts/
  generate-assets.mjs   robots.txt, sitemap.xml, site.webmanifest. Runs in every build.
  render-brand.mjs      og.png and the icons. Run by hand when the brand changes.
wrangler.toml           Cloudflare bindings. Secrets are NOT here.
```

## Things worth knowing before you change something

**Changing the domain, title or description** — edit `src/site.config.ts` and nothing else.
`index.html` uses `%SITE_*%` placeholders that are substituted at build time, and
`robots.txt` / `sitemap.xml` / `site.webmanifest` are generated from the same file. A
placeholder the config doesn't define fails the build rather than shipping a literal
`%SITE_URL%` into a canonical tag.

**Adding a colour** — add the CSS variable in `:root` _and_ map it in the `@theme inline`
block above it. Tailwind v4 only generates utilities for tokens declared in `@theme`, so an
unmapped colour makes `bg-whatever` silently do nothing: no error, no warning, just a
section that renders in the wrong colour. This has already happened once on this page.

**Changing the hero copy** — the hero must stay two lines from 640px up. `.hero-title`
carries the measured constraint and the arithmetic behind it. Re-measure if you change the
words; don't just eyeball it on your own screen.

**Re-rendering `og.png` or the icons** — these are committed, not built:

```bash
npm i -D playwright && npx playwright install chromium
npm run brand
```

Playwright is deliberately not a dependency; the brand changes far less often than the site
builds, and CI has no reason to download a browser.

**The signup form is real.** It posts to `/api/subscribe` and writes to D1. Don't test
against production — use `npm run dev:functions`, which writes to a local database.

## Scripts

| Command                 | What it does                                        |
| ----------------------- | --------------------------------------------------- |
| `npm run dev`           | Page only, hot reload, no API                       |
| `npm run dev:functions` | Full site with working `/api` routes, local D1      |
| `npm run build`         | Generate assets, typecheck, build to `dist/`        |
| `npm run typecheck`     | Types for the app and the Pages Functions           |
| `npm run format`        | Prettier, write                                     |
| `npm run db:local`      | Apply `schema.sql` to the local D1                  |
| `npm run db:remote`     | Apply `schema.sql` to the production D1             |
| `npm run brand`         | Re-render `og.png` and the icons (needs Playwright) |

## Licence

MIT — see [LICENSE](./LICENSE).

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

That is the whole development story. There is no backend to run: the site is static, and
the "I'm in" button is a `mailto:` link.

## Stack

| Piece   | Choice                       | Why                                                              |
| ------- | ---------------------------- | ---------------------------------------------------------------- |
| Build   | Vite + React 19 + TypeScript | One page, no router, no state library. It does not need them.    |
| Styling | Tailwind v4                  | Tokens in `src/index.css`; no config file needed in v4.          |
| Hosting | AWS Amplify Hosting          | Connects to the repo, builds on push. No infrastructure code.    |
| Signups | `mailto:` link               | No backend to run or pay for. Swap for a form when SNS is wired. |

## Repo map

```
src/
  site.config.ts        Domain, title, description. THE single source of truth.
  App.tsx               The whole page. Sections are inline; components are shared bits.
  index.css             Design tokens + the handful of effects Tailwind can't express.
  components/           Mark, Marquee, Reveal, SignupCta, ErrorBoundary.
scripts/
  generate-assets.mjs   robots.txt, sitemap.xml, site.webmanifest. Runs in every build.
  render-brand.mjs      og.png and the icons. Run by hand when the brand changes.
amplify.yml             AWS Amplify build spec.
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

**The join address matters.** The button is a `mailto:` to `site.contactEmail`. If that
address does not reach a real inbox, the page silently collects nothing. When you want a
proper form, replace `src/components/signup-cta.tsx` with one that POSTs to a Lambda
Function URL publishing to SNS — nothing else on the page needs to change.

## Scripts

| Command             | What it does                                        |
| ------------------- | --------------------------------------------------- |
| `npm run dev`       | Dev server, hot reload                              |
| `npm run build`     | Generate assets, typecheck, build to `dist/`        |
| `npm run typecheck` | Types                                               |
| `npm run format`    | Prettier, write                                     |
| `npm run brand`     | Re-render `og.png` and the icons (needs Playwright) |

## Licence

MIT — see [LICENSE](./LICENSE).

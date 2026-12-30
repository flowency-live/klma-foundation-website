# KLMA Foundation website

One page. It says what KLMA Foundation is for, links to bndy, and asks people to get in touch.

**Live:** https://klma.foundation
**Deploying it:** see [DEPLOY.md](./DEPLOY.md)

```bash
npm install
npm run dev          # http://localhost:5173
```

## Repo map

```
index.html              The whole page. Plain HTML, no JavaScript.
src/index.css           The styles.
src/site.config.ts      Domain, title, description, join address, company details.
vite.config.ts          Puts the values above into index.html.
public/map.svg          The venues on bndy, drawn by `npm run map`.
scripts/                generate-assets (every build), render-map and render-brand (by hand).
```

## When the CIC is registered

Fill in `registered` in `src/site.config.ts`. The foot of the page then shows the company name,
number and registered office, and the bndy line changes to "Run by KLMA Foundation." A company
must show these details on its website.

## Things to know

- The address, title and description come from `src/site.config.ts`. An unknown `%SITE_*%` in
  `index.html` fails the build.
- The colours are KLMA's black, yellow, red and white. The type, the stamp and the round buttons
  match bndy.live.
- "Email us" is a `mailto:` link to `site.contactEmail`. That address must receive mail. See
  section 5 of DEPLOY.md.
- `og.png` and the icons are committed, not built. `npm run brand` needs Playwright.

## Scripts

| Command             | What it does                                        |
| ------------------- | --------------------------------------------------- |
| `npm run dev`       | Dev server, hot reload                              |
| `npm run build`     | Generate assets, typecheck, build to `dist/`        |
| `npm run typecheck` | Types                                               |
| `npm run format`    | Prettier, write                                     |
| `npm run map`       | Redraw `public/map.svg` from bndy's venue list      |
| `npm run brand`     | Re-render `og.png` and the icons (needs Playwright) |

## Licence

MIT. See [LICENSE](./LICENSE).

# Spanish Festivals — Indie & Rock Archive

Static web app for browsing artists who played Spanish indie/rock festivals.

The site is built with Vite + React + TypeScript and serves curated JSON data (no backend, no scraping).

## What’s in the app

- Artist search (fuzzy, accent/case-insensitive) + festival filter + year filter
- Results grouped by festival edition (festival + year)
- Festival, artist, and year detail pages
- Shareable search URLs: `/?q=&festival=&year=`
- Source URL stored per edition for auditability

## Data

Curated JSON files in `src/data/`:

- `festivals.json` — festival records (`slug`, `name`, `city`, `country`, `website?`)
- `editions.json` — edition records (`festivalSlug`, `year`, `artistSlugs[]`, `sourceUrl`, `notes?`)
- `artists.json` — canonical artist records (`slug`, `name`)

Rules:
- One canonical artist record per artist; editions reference artist slugs.
- Use official/billed artist names.
- Every edition must include a `sourceUrl` (`http/https`).
- Prefer official festival pages, setlist.fm, and Wikipedia for sourcing/cross-checks.
- Edition completeness is best-effort: include all artists found after a couple of source searches.

## Scripts

```bash
npm ci
npm run dev
npm run validate-data
npm run typecheck
npm run lint
npm run test
npm run build
```

`npm run build` runs typecheck and then the production build. `amplify.yml` runs validation, typecheck, lint, tests, and build before publishing `dist/`.

## Deploy (AWS Amplify)

- Repo: `https://github.com/MarcRamos/spanish-festivals.git` (main branch)
- Build config: `amplify.yml` (committed)
- Publish directory: `dist`
- SPA rewrite required in Amplify console for BrowserRouter deep links: `/* -> /index.html` (200)

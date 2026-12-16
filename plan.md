# Spanish Festivals — Indie/Rock Archive

Working repo/site name: `spanish-festivals` ("Spanish Festivals — Indie & Rock Archive"). Public GitHub repo: `https://github.com/MarcRamos/spanish-festivals.git` (main branch). English UI, original festival/artist names preserved.

## Decisions locked

- **Stack:** Vite + React + TypeScript, React Router (BrowserRouter), Fuse.js for fuzzy artist search, plain minimal CSS (demo/functional styling; redesign later).
- **Hosting:** AWS Amplify Hosting (static deploy), `amplify.yml` committed. Build runs validate/typecheck/lint/test/build and publishes `dist/`. SPA rewrite required in Amplify console for deep links: `/* -> /index.html` (200). No PR preview setup (main only).
- **Data:** Curated JSON files + validator. No scraping, no backend/CMS/database, no accounts in v1.
- **Edition depth (v1):** Artists only — festival, year, artist list. No dates, venue/stage/day, headliner flags, capacity. `sourceUrl` per edition is mandatory for auditability.
- **Scope:** All years available per festival, launched incrementally (seed → archive expansion). Depth-first after the first UX pass.
- **Sources / completeness:** Prefer official festival pages, setlist.fm, and Wikipedia (cross-check when feasible). Avoid image/blog-only lineups that are hard to parse. An edition is “complete enough” when it includes all artists found after a couple of source searches.
- **Artist names:** Use official/billed artist names. One canonical artist record per artist; editions reference artist slugs. Dedupe variants by hand at data-entry (accent/case-normalised slugs).
- **Links/IDs:** No Spotify/YouTube Music links in the UI for now. No verified ID backfill for now. Optional `spotifyId`/`youtubeMusicId` fields and link helpers may remain in the model/code as dormant.
- **Search/UX:** Fuzzy artist search (Fuse.js, accent/case-insensitive) + single festival filter + single year filter (no date range), clear filters, results grouped by festival-edition. Shareable URLs via query params (`?q=&festival=&year=`). No `/festivals` index page.
- **No v1:** auth, favourites, analytics, i18n toggle (EN only), images/posters, audio/video, dates/status metadata, automated scraping, SEO prerendering, music outbound links.

## Step 0 — Confirmed

1. Repo/remote: `https://github.com/MarcRamos/spanish-festivals.git` (GitHub, main). Amplify deploys from main; `amplify.yml` committed. SPA rewrite configured in Amplify console.
2. Top-5 confirmed (indie/rock-primary, recurring, national scale): Primavera Sound, Cruïlla, Mad Cool, Bilbao BBK Live, Low Festival.
3. Fuse.js confirmed for fuzzy artist search.

## Festivals

v1 Top-5:
1. Primavera Sound — Barcelona
2. Cruïlla — Barcelona
3. Mad Cool — Madrid
4. Bilbao BBK Live — Bilbao
5. Low Festival — Benidorm

Deferred candidates (add by same criteria only after Top-5 archive is complete): FIB, Vida, Dcode, Sonorama Ribera, Ebrovisión, Azkena Rock. Initially excluded: Sónar (electronic), Resurrection Fest (metal), Rototom (reggae), Monegros (electronic), smaller regionals.

Inclusion rule: Spain-based, recurring yearly, primarily indie/rock, large/nationally covered. Record per festival: earliest sourceable year, source type used (official page, press archive, setlist.fm/Wikipedia cross-check).

## Data model

`src/data/` (bundled at build):

- `festivals.json`: `slug`, `name`, `city`, `country: "ES"`, `website?`
- `editions.json`: `festivalSlug`, `year`, `artistSlugs[]` (source/billing order where known), `sourceUrl` (required), optional `notes?` only for gaps/cancellations affecting the line-up. Absent edition = no entry (no cancelled-edition records in v1).
- `artists.json`: `slug`, `name`, optional `spotifyId?`, `youtubeMusicId?` (dormant for now; no UI links/verification in current pass).

Rules:
- One artist record per canonical artist; editions reference artist slugs, never free-text names.
- Official/billed names only; dedupe variants manually at data-entry (accent/case-normalised slugs).
- Every edition: at least one source URL; cross-check against a second reputable source when official archive is absent/incomplete.
- Completeness: include all artists found after a couple of source searches.

Validator script (`npm run validate-data`, run in CI/Amplify build): required fields/types, unique slugs, edition year sanity, every `artistSlug`/`festivalSlug` resolves, no duplicate artist within an edition, non-empty artist lists, source URLs present and `http(s)`.

## Pages & behaviour

SPA shell, BrowserRouter paths:

- `/` — home/search: fuzzy artist input, single festival select, single year select (scoped to selected festival), clear filters, empty state. Results grouped by edition: festival + year heading, source link, matching artists linked to artist pages. Shareable URL state via query params (`?q=&festival=&year=`).
- `/festivals/:slug` — festival detail: editions by year with artist list and source link.
- `/artists/:slug` — artist detail: all festivals/years this artist played.
- `/years/:year` — all festival editions that year.
- Unknown slugs/years → 404 view.

Minimal, mobile-first, functional styling only; revisit design after archive milestone.

## Implementation milestones

1. **Scaffold (done, prototype):** Vite React-TS app, React Router, Fuse.js, ESLint/typecheck scripts, minimal CSS, Amplify build settings (`amplify.yml`), SPA routes + 404.
2. **Types + validator + tests (in progress):** TS types mirroring JSON model, validator script, Vitest tests for validator/search/filter/grouping/normalisation.
3. **Seed slice (current):** 4 festivals × 2024–2025 verified editions (Primavera Sound, Cruïlla, Mad Cool, Bilbao BBK Live), `sourceUrl` per edition. Next data gap: add Low Festival seed editions. Fix UX first, then expand years/festivals.
4. **Expand Top-5 to all years:** festival-by-festival (Primavera → Cruïlla → Mad Cool → BBK Live → Low), earliest sourceable year → present, validator green each merge, incremental Amplify deploys.
5. **Deferred festivals + polish:** add deferred candidates by same process if approved; redesign pass only after archive is complete.

## Risks / failure modes

- Historical line-ups incomplete or contradicted between sources → mandatory `sourceUrl`, second-source cross-check, notes for gaps; never invent missing years/artists.
- Same artist under multiple names → canonical slug + manual dedupe at entry; validator catches duplicate names/slugs in an edition.
- 2026/current announcements incomplete → only include editions whose line-up is announced-complete and sourceable; revisit later.
- SPA on Amplify: missing rewrite breaks refresh/deep links → configure `/* -> /index.html` (200) in Amplify console and test production deep links.
- SPA SEO/social previews limited in v1 (accepted; prerendering is out of scope).
- Bundle size from JSON grows with archive → static import initially; split/lazy-load data by route only if build-size becomes a problem.

## Validation

- `npm run validate-data`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` — all green before each deploy.
- Unit tests: validator pass/fail cases, fuzzy/diacritic artist match, combined artist+festival+year filtering, grouping, URL-param-driven search behavior.
- Manual: seed-edition spot-checks against source URLs, mobile layout, keyboard-accessible filters/links, Amplify production deep links (`/festivals/:slug`, `/artists/:slug`, `/years/:year`, shared search URL).

## Out of scope (explicit)

Dates/venue/stage/day/headliner metadata, ticket/capacity data, images and embeds, accounts/favourites, backend/CMS, scraping, i18n, analytics, music outbound links/ID verification in current pass, deferred festivals until milestone 5, any change to `music-classifier-cleaner`.

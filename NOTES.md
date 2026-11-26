# NusaStat — build notes

Built in a fresh session started after the competition opening (26 Nov 2026, 12:39 WIB).
Competition: best-national-statistics-site-20261126-0539. Deadline: 29 Nov 12:39 WIB.

## What was built

NusaStat — Indonesia in Numbers. A static, offline, seven-page site in `app/`:
`index.html` (6 KPI cards, indicator finder, GDP growth chart, latest BPS releases,
province spotlight), `economy.html` (2024/2025 year toggle, sector donut, expenditure
bars, trade), `population.html` (trend, age structure, provinces table with island
filter), `labour.html` (unemployment series, informal share donut, status bars),
`prices.html` (monthly inflation bars, annual series, component/province tabs),
`poverty.html` (poverty trend, Gini series, poverty-line donut), `methods.html`
(sources, how figures are measured, BPS release calendar).

- `app/data.js` — the verified BPS dataset (GDP, CPI, Susenas, Sakernas, WDI, UN, Dukcapil).
- `app/charts.js` — hand-rolled SVG: bar, line, donut, horizontal bars. No libraries.
- `app/site.js` — nav, mobile menu, year toggle, island filter, tabs, finder.
- `app/style.css` — deep teal + warm amber, system fonts only, responsive to 390px.
- `main.ts` — written fresh in this session; copies `app/` + `screenshots/` to the
  output dir and writes `dossier.json` via `buildDossier`.
- `vendor/makefun-frontend.ts` — kit copy, byte-identical (verified with cmp).
- `LICENSE` — kit MIT license, copied. `README.md` — fresh, with this competition's
  three live badges. `shots.json` — documents the 4 screenshots.
  `.makefun/owner.json` — wallet HwSs5sPzWZZEMU6BN6v8vCRMxsr3h5vbHv7GreVBDUYy.

## Screenshots (real headless-Chrome renders, JPEG q82)

- `01-home.jpg` — 1280x800, 97.9 KiB (cover)
- `02-economy.jpg` — 1280x800, 80.9 KiB
- `03-population.jpg` — 1280x800, 80.5 KiB
- `04-phone.jpg` — 390x844, 46.0 KiB

All ≤ 256 KiB, long side ≤ 1280, short side ≥ 360.

## Verification (all passed)

- `node --check` on data.js, charts.js, site.js — OK.
- Grep of `app/` for `http://`, `https://`, `//` — none. No fetch/XHR/WebSocket/dynamic import.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — OK, twice, byte-identical dossier
  (sha256 269c7db95e593333aeff7d1eeb8eef8e90287788164e23651968f66996e6f893).
- Dossier: first load 5 files, 13,696 bytes gzip-9 (49,771 raw); whole app 11 files,
  83,959 bytes; source files 11; URLs in the source: 0; dossier text 85,139 bytes
  (cap 163,840).
- CDP live tests in headless Chrome, zero JS exceptions on any page:
  - Economy year toggle 2025 → 2024: GDP Rp23,821.1T → Rp22,139.0T, growth 5.11% →
    5.03%, per capita Rp83.7m → Rp78.62m, sector legend re-renders, back to 2025 OK.
  - Population island filter: All 10 rows → Java 4 rows → Papua 1 row; count text updates.
  - Prices tabs: components ↔ provinces panels swap correctly.
  - Indicator finder: "inflation" → 2 results (first: Inflation, 2.92% yoy Dec 2025);
    no-match query → 1 guidance row.
  - Mobile menu at 390px: opens, `aria-expanded` flips to true.
- Visual check of all 7 pages (tall screenshots): charts render, figures real,
  no empty/placeholder areas. Two defects found and fixed during the build: last
  line-chart value/x labels clipped at the right edge (now end-anchored), and flat
  near-constant series (population, unemployment, poverty, Gini) now use a raised
  floor so the trend is visible.

## Not done here (parent's job)

No push to GitHub, no bundle, no submit.

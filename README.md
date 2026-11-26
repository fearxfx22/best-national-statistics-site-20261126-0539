# NusaStat — Indonesia in Numbers

[![best-national-statistics-site-20261126-0539](https://img.shields.io/badge/make.fun-best--national--statistics--site--20261126--0539-teal)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](LICENSE)
[![Offline](https://img.shields.io/badge/offline-static%20site-brightgreen)](app/index.html)

Indonesia's key statistics in one place: population, the economy, jobs, prices and poverty — every figure with its source and year. An entry for the make.fun competition **best-national-statistics-site-20261126-0539**.

## The site

Seven pages of plain static files under `app/` — no build step, no framework, no network requests. Open `app/index.html` in any browser, desktop or phone, and it just works.

| Page | What's on it |
|---|---|
| `index.html` | Six headline KPIs, an indicator finder, GDP growth 2020–2025, latest BPS releases, province spotlight |
| `economy.html` | GDP, growth, sectors and spending with a working 2024 / 2025 year switch, plus trade |
| `population.html` | Population trend, age structure, island groups, provinces table with an island filter |
| `labour.html` | Unemployment series, informal share, employment status, wages |
| `prices.html` | Monthly inflation through 2025, annual series, component and province tabs |
| `poverty.html` | Poverty trend, Gini ratio, the poverty-line breakdown |
| `methods.html` | Sources, how each figure is measured, and the BPS release calendar |

Charts are hand-rolled SVG (`app/charts.js`); the data lives in `app/data.js`; page logic in `app/site.js`. System fonts only, deep teal + warm amber identity.

## Figures

All figures are from Statistics Indonesia (BPS) unless stated otherwise — GDP, CPI, Susenas poverty and Gini, Sakernas labour — plus the World Bank, the UN and the Dukcapil civil registry. Each figure on the site names its source and year next to it. Data current to 26 November 2026.

## Handing it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts` library. Screenshots in `screenshots/` are real headless-Chrome renders of the site; see `shots.json` for what each shows.

## License

MIT — see `LICENSE`.

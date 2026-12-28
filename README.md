# tysiatskii.com — Artem Tysiatskii / SGR site

Static, bilingual (RU/EN) informational site for independent researcher **Artem Tysiatskii** (TemaTys), showcasing the **Seleno-Gravitational Rhythm (SGR)** research project: the first part, SGR 1.1, and its continuation, SGR 2.

Live: https://tysiatskii.com

## Structure

10 static HTML pages (5 sections × 2 languages), no build step, no framework:

```
/ ru home (Person showcase, SGR 2 highlights)
/en/ en home
/sgr2 ru — SGR 2 article (ScholarlyArticle + Dataset JSON-LD)
/en/sgr2 en — SGR 2 article
/hypothesis ru — SGR 1.1 article (ScholarlyArticle + Dataset JSON-LD)
/en/hypothesis en — SGR 1.1 article
/data ru — SGR 2 signals table and SGR 1.1 findings table (Dataset JSON-LD)
/en/data en — the same two tables
/faq ru — FAQPage
/en/faq en — FAQPage
```


Plus `robots.txt` and `sitemap.xml` at the root.

## Tables

`/data` and `/en/data` hold two tables, both rendered client-side:

- **SGR 2 signals** — from [`assets/data/sgr2.json`](assets/data/sgr2.json) via [`assets/js/sgr2-table.js`](assets/js/sgr2-table.js): 184 rows across the sixteen states of the cycle (twelve windows and four gaps), filterable by state and by source (cities, NYC 911, NYC EMS, search queries, sleep).
- **SGR 1.1 findings** — from [`assets/data/table.json`](assets/data/table.json) via [`assets/js/data-table.js`](assets/js/data-table.js): 218 rows from three sources (cross-city meta-analysis, single-database NYC 911/EMS, Google Trends), filterable by lunar trigger, sorted by freshness. Rows that fail part of the robustness battery are flagged, never hidden. Each row also carries an `sgr2` field: the same signal re-estimated with the SGR 2 method on the same period (206 of 218 keep their direction).

To add a row: append an object to the array in the corresponding JSON file following the existing schema — no rebuild needed, the page picks it up on next load.

## SGR 2 assets

- [`assets/img/sgr2/`](assets/img/sgr2) — the six figures of the SGR 2 article in Russian and English.
- [`assets/docs/`](assets/docs) — the SGR 2 article as PDF (RU and EN), the same files as in the research repository.
- `assets/img/og-cover-sgr2.png` — social preview of the SGR 2 pages (source: `og-cover-sgr2-source.svg`).

## Source of truth

All facts, figures, and numbers come verbatim from the seleno-gravitational-rhythm repository (article PDFs, README, CITATION.cff, semantic maps, result tables, and official figures). The SGR 1.1 pages refer to the archived release v1.1.0; the SGR 2 pages refer to release v2.0.0. Nothing here is invented or rounded.

## Design

Astronomical-observatory theme: deep navy/graphite background, starfield + d²F/dt² wave motif as decorative SVG, ice-blue/lunar-silver accent, Source Serif 4 display + Inter body + IBM Plex Mono for data/labels. Light and dark modes supported.

## Author

**Artem Tysiatskii** (TemaTys) — independent researcher and software developer, Kaliningrad, Russia. [ORCID](https://orcid.org/0009-0006-1974-7894) · [Zenodo](https://doi.org/10.5281/zenodo.20518660) · [SGR repository](https://github.com/TemaTys/seleno-gravitational-rhythm)

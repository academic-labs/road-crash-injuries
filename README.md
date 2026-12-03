# Road crash injuries in Australia: the hidden toll

A four-chapter data story about the people **hospitalised** after road crashes in Australia —
not just the ones who die. Far more people survive a crash with serious injuries than are killed,
and the totals alone hide who is getting hurt and where.

**Read the story:** `https://academic-labs.github.io/road-crash-injuries/`

Built as a team project for **COS30045 Data Visualisation** (Swinburne University of Technology),
2011–2021 data.

---

## What the site covers

| Page | Question it answers |
| --- | --- |
| [Introduction](index.html) | Why hospitalisations matter, and the "looking past the headlines" theme |
| [Chapter 1 — Is it getting worse?](chapter-1.html) | Annual hospitalisation counts vs. population-adjusted crude rates (2011–2021) |
| [Chapter 2 — Who is getting hurt?](chapter-2.html) | How road-user groups, older age shares, and 2020 lockdowns split behind the flat national rate |
| [Chapter 3 — How do crashes happen?](chapter-3.html) | Crash partners by travel mode, and how single-vehicle car crashes climb outside major cities |
| [Chapter 4 — Where does it hit hardest?](chapter-4.html) | How adjusting for population flips state rankings, plus the four-chapter synthesis |
| [About the data](about-data.html) | Sources, definitions, limitations, glossary, and every CSV to download |

[`stats-check.html`](stats-check.html) is an internal QA page that cross-checks the numbers
shown on the site against the source data (marked `noindex`).

Every chart has a **"How to read this chart"** explainer, a **"View as table"** alternative, and
keyboard-accessible tooltips, because the site is designed to meet WCAG 2.1 AA
(never colour alone, visible focus, reduced-motion support, reflow at 320 px).

## How it is built

No framework and no build step — plain HTML, CSS and ES modules that GitHub Pages serves as-is.

- **Charts:** [D3](https://d3js.org) v7.9.0 and d3-sankey 0.12.3, **vendored** into
  `assets/vendor/` (versions pinned in `assets/js/utils/d3.js`, the single import point for
  every module). No runtime CDN dependency, so a CDN outage can never leave the site blank.
- **Pages:** `index.html` + one HTML file per chapter; each page loads `assets/js/main.js`
  (shared header, sticky-height handling) and its own module from `assets/js/pages/`.
- **Visualisations:** one self-contained module per chart type in `assets/js/visualizations/`
  (line, band-line, dot-plot, heatmap, tile-map, sankey, data-table).
- **Shared utilities:** data loading and schema validation, formatting, tooltips, legends,
  accessibility helpers and chart scaffolding in `assets/js/utils/`. Key statistics are
  computed in the browser from the CSVs (`utils/stats.js`); the expected values the team's QA
  page checks against live in `utils/expected.js` and ship only to `stats-check.html`.
- **Styling:** `assets/css/styles.css` (site) and `assets/css/charts.css` (charts), with colour
  palettes defined once as CSS custom properties and read by the charts at draw time.

### Repo layout

```
├── index.html / chapter-1..4.html / about-data.html / stats-check.html   # the site
├── assets/
│   ├── css/            # styles.css (site), charts.css (charts)
│   ├── js/
│   │   ├── main.js     # runs on every page
│   │   ├── pages/      # one module per HTML page
│   │   ├── utils/      # load-data, validate, expected, stats, format, tooltip, legend, a11y, …
│   │   └── visualizations/  # one module per chart type
│   ├── vendor/         # d3 7.9.0 + d3-sankey 0.12.3, vendored from jsDelivr (see its README)
│   ├── data/
│   │   ├── processed/  # 16 CSVs the site actually reads (validated on load)
│   │   └── raw/        # source workbooks & data dictionary (not served to charts)
│   └── img/
├── docs/               # working documents: design book, coding plan, project brief
├── ppt/                # stand-up presentation decks
└── knime/              # KNIME workflow used to prepare the processed CSVs
```

`docs/`, `ppt/` and `knime/` are project working files; the browser only ever reads
`assets/data/processed/`.

## Running it locally

The site fetches CSVs at runtime, so it must be served over HTTP — opening the files directly
(`file://`) will show a "Could not load …" error instead of charts. From the repo root:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static server works (`npx serve`, `php -S`, VS Code Live Server, …). There is nothing to
install or build.

## The data

Three sources, combined in the KNIME workflow:

1. **BITRE, *Hospitalised Injury*, September 2023** — road crash hospitalisations and bed days,
   2011–2021, by road user, age, sex, counterparty, remoteness and state.
2. **BITRE, *Road trauma Australia 2021*** — annual road deaths, used for the
   "hospitalised for every person killed" comparison.
3. **ABS, *National, state and territory population*** — denominators for rates per 100,000 people.

Things to know before quoting the numbers (all documented on
[About the data](about-data.html)):

- Deaths and hospitalisations come from **different collections with different definitions**, so
  "about 35 hospitalised per death" is a guide, not an exact ratio.
- Two **series breaks**: Victoria changed its hospital admission rules (from 2012) and
  New South Wales changed its admission rules (June 2017). Every affected chart marks these
  rather than smoothing over them.
- Each processed CSV ships with an expected schema in `assets/js/utils/load-data.js`; if a
  header or row count ever drifts, the site shows a named error on the chart card instead of
  drawing from wrong data.

## Credits

- **Data:** Bureau of Infrastructure and Transport Research Economics (BITRE) and the
  Australian Bureau of Statistics (ABS).
- **Made by:** the COS30045 team project group, with code drafted with AI assistance and
  reviewed by the team.

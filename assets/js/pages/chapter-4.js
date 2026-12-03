/**
 * pages/chapter-4.js
 * Chapter 4, "Where does it hit hardest?": C9 (tile-grid map of crude rates) and C10 (counts and rates as two
 * aligned dot plots). Controls: year slider (default latest year) and a Sort toggle (default rate).
 * Pages only wire: load data, shape it, connect controls -> state -> charts. State belongs to this
 * chapter alone and is not stored (coding-plan §8). Every number comes from the data or stats.js.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §4.4, §7 (C9, C10), §8;
 * reviewed by K
 */
import * as d3 from '../utils/d3.js';
import { FILES, SRC_RATE, STATES } from '../utils/constants.js';
import { formatInteger, formatRate, formatYear } from '../utils/format.js';
import { loadCsv } from '../utils/load-data.js';
import { createState } from '../utils/state.js';
import { createControlsBar, createToggle, createYearSlider } from '../utils/chapter-controls.js';
import { createChartCard } from '../utils/chart-card.js';
import { computeStats, formatStat } from '../utils/stats.js';
import { createTileMap } from '../visualizations/tile-map.js';
import { createDotPlot } from '../visualizations/dot-plot.js';

const SOURCE = SRC_RATE;
const CAVEAT = 'Crude rates based on where patients usually live (not adjusted for age or distance travelled). Admission rule changes occurred in Victoria (2012) and New South Wales (June 2017).';
const SORT_LABEL = { rate: 'rate per 100,000 people', count: 'number of people' };
const TILE_STEPS = 5;

/* ---------- pure data shaping (rows in, rows out; no DOM) ---------- */

/** One fixed colour scale for every year: 5 equal steps that cover the lowest and highest rate. */
export function colourDomain(rows, steps = TILE_STEPS) {
  const rates = rows.map((r) => r.rate_per_100k).filter((v) => v !== null);
  const [min, max] = d3.extent(rates);
  const low = Math.floor(min / 10) * 10;
  let step = Math.ceil((max - min) / steps / 10) * 10;
  if (low + steps * step < max) step += 10;
  return [low, low + steps * step];
}

/** Tile data for one year. A state with no row for that year gets a null value, not a zero. */
export function toTileData(rows, year, domain) {
  return {
    domain,
    tiles: STATES.map((s) => {
      const raw = rows.find((r) => r.state_code === s.code && r.calendar_year === year) || null;
      return { code: s.code, name: s.name, row: s.row, col: s.col, value: raw ? raw.rate_per_100k : null, raw };
    })
  };
}

/** Dot plot rows for one measure, ordered by the chosen sort (largest first, ties by name). */
export function toDotRows(rows, year, measure, sortBy) {
  const field = { rate: 'rate_per_100k', count: 'hospitalisations' };
  const yearRows = rows.filter((r) => r.calendar_year === year);
  const sorted = [...yearRows].sort((a, b) =>
    (b[field[sortBy]] ?? -Infinity) - (a[field[sortBy]] ?? -Infinity) || a.state_name.localeCompare(b.state_name));
  return sorted.map((r) => ({
    key: r.state_code,
    label: r.state_name,
    shortLabel: r.state_code,
    value: r[field[measure]],
    valueText: measure === 'rate' ? formatRate(r[field[measure]]) : formatInteger(r[field[measure]]),
    raw: r
  }));
}

const tooltipFor = (raw) => ({
  title: `${raw.state_name}, ${raw.calendar_year}`,
  rows: [
    ['Rate per 100,000', formatRate(raw.rate_per_100k)],
    ['Hospitalisations', formatInteger(raw.hospitalisations)],
    ['Population', formatInteger(raw.population)]
  ],
  // Only the year a break starts is flagged; other years are covered by the card caveat
  note: raw.is_break_year === 1 ? raw.series_break_note : ''
});

const TABLE_COLUMNS = [
  { key: 'state_name', label: 'State or territory' },
  { key: 'calendar_year', label: 'Year', format: formatYear, numeric: true },
  { key: 'rate_per_100k', label: 'Rate per 100,000', format: formatRate, numeric: true },
  { key: 'hospitalisations', label: 'Hospitalisations', format: formatInteger, numeric: true },
  { key: 'population', label: 'Population (June)', format: formatInteger, numeric: true },
  { key: 'series_break_note', label: 'Series break' }
];

/* ---------- cards ---------- */

function buildMapCard() {
  return createChartCard({
    id: 'c9',
    title: 'Hospitalisations per 100,000 people, by state or territory',
    takeaway: '',
    howToRead: 'Each square sits roughly where the state or territory lies geographically, so small jurisdictions remain as easy to read as large ones. Colours stay locked across all years as you drag the Year slider. A “break” badge flags admission rule changes.',
    source: SOURCE,
    caveat: CAVEAT,
    csvFile: FILES.state,
    tableColumns: TABLE_COLUMNS,
    getTableRows: (data) => data.tiles.filter((t) => t.raw).map((t) => t.raw)
      .sort((a, b) => b.rate_per_100k - a.rate_per_100k),
    render: (body) => createTileMap(body, {
      title: 'Tile map of hospitalisation rates by state and territory',
      describe: (data, viewState) => {
        const rated = data.tiles.filter((t) => t.value !== null);
        if (!rated.length) return `Tile map for ${viewState.year}. No rates in the data for this year.`;
        const high = d3.greatest(rated, (t) => t.value);
        const low = d3.least(rated, (t) => t.value);
        return `Tile map for ${viewState.year}. Darker tiles mean a higher rate per 100,000 people. The highest is ${high.name} at ${formatRate(high.value)} and the lowest is ${low.name} at ${formatRate(low.value)}.`;
      },
      ariaLabel: (tile, viewState) => `${tile.name}, ${viewState.year}: ${tile.value === null ? 'no data' : `${formatRate(tile.value)} hospitalisations per 100,000 people`}${tile.raw && tile.raw.is_break_year === 1 ? `. ${tile.raw.series_break_note}` : ''}`,
      tooltip: ({ tile }) => (tile.raw ? tooltipFor(tile.raw) : { title: tile.name, rows: [['Rate per 100,000', '\u2013']] })
    })
  });
}

/** C10 is two dot plots in one card: count on the left, rate on the right, same row order. */
function buildPairCard() {
  return createChartCard({
    id: 'c10',
    title: 'Counts and rates by state or territory',
    takeaway: '',
    howToRead: 'Each row is a state or territory, keeping the same order on both sides. Comparing the left (counts) and right (rates) panels shows how population size separates raw volume from per-person burden. Change Sort by in the filter panel to reorder both plots.',
    source: SOURCE,
    caveat: CAVEAT,
    csvFile: FILES.state,
    tableColumns: TABLE_COLUMNS,
    getTableRows: (data) => data.rate.rows.map((r) => r.raw),
    render: (body) => {
      const wrap = document.createElement('div');
      wrap.className = 'dot-pair';
      const [leftHost, rightHost] = [0, 1].map(() => {
        const panel = document.createElement('div');
        panel.className = 'dot-pair__panel';
        wrap.append(panel);
        return panel;
      });
      body.append(wrap);
      const common = { tooltip: ({ row }) => tooltipFor(row.raw) };
      const countPlot = createDotPlot(leftHost, {
        ...common,
        title: 'Number of people hospitalised, by state or territory',
        xLabel: 'Number of people hospitalised',
        describe: (data, viewState) => `Dot plot for ${viewState.year}. The first row is ${data.rows[0].label} (${data.rows[0].valueText} people) and the last row is ${data.rows[data.rows.length - 1].label} (${data.rows[data.rows.length - 1].valueText}).`,
        ariaLabel: (row) => `${row.label}: ${row.valueText} people hospitalised`
      });
      const ratePlot = createDotPlot(rightHost, {
        ...common,
        title: 'Hospitalisations per 100,000 people, by state or territory',
        xLabel: 'Hospitalisations per 100,000 people',
        describe: (data, viewState) => `Dot plot for ${viewState.year}, in the same order as the count chart. The first row is ${data.rows[0].label} (${data.rows[0].valueText} per 100,000) and the last row is ${data.rows[data.rows.length - 1].label} (${data.rows[data.rows.length - 1].valueText}).`,
        ariaLabel: (row) => `${row.label}: ${row.valueText} hospitalisations per 100,000 people`
      });
      return {
        update(data, viewState) { countPlot.update(data.count, viewState); ratePlot.update(data.rate, viewState); },
        resize() { countPlot.resize(); ratePlot.resize(); },
        destroy() { countPlot.destroy(); ratePlot.destroy(); }
      };
    }
  });
}

/* ---------- page ---------- */

async function init() {
  const container = document.getElementById('charts');
  const takeaway = document.getElementById('chapter-takeaway');

  let rows;
  try {
    rows = await loadCsv('state');
  } catch (error) {
    takeaway.textContent = 'The numbers could not be loaded.';
    const card = buildMapCard();
    container.append(card.element);
    card.setError(error);
    return;
  }

  const years = [...new Set(rows.map((r) => r.calendar_year))].sort((a, b) => a - b);
  const [firstYear, lastYear] = [years[0], years[years.length - 1]];
  const domain = colourDomain(rows);

  const state = createState({ year: lastYear, sortBy: 'rate' }, {
    year: (v) => Number.isInteger(v) && years.includes(v),
    sortBy: (v) => v === 'rate' || v === 'count'
  });

  const map = buildMapCard();
  const pair = buildPairCard();
  container.append(map.element, pair.element);          // attach first: charts measure their width

  /* controls -> state */
  const slider = createYearSlider({
    id: 'year-slider', label: 'Year', min: firstYear, max: lastYear, value: state.get().year,
    onChange: (year) => state.set({ year })
  });
  const sortToggle = createToggle({
    name: 'sort-by', legend: 'Sort by',
    options: [{ value: 'rate', label: 'Rate' }, { value: 'count', label: 'Count' }],
    value: state.get().sortBy,
    onChange: (sortBy) => state.set({ sortBy })
  });
  const bar = createControlsBar(document.getElementById('controls'), {
    controls: [slider.element, sortToggle.element],
    onReset: () => state.reset()
  });

  /* state -> charts */
  let statsReady = false;
  // If the stats cannot be computed the page still works (generic takeaway); log why it fell back
  computeStats().then(() => { statsReady = true; render(state.get()); })
    .catch((error) => console.error('Chapter 4 key statistics could not be loaded.', error));

  const withArticle = (name) => (
    name === 'Northern Territory' || name === 'Australian Capital Territory' ? `the ${name}` : name
  );

  function highLowSentence(year) {
    if (!statsReady) return `In ${year}, hospitalisation rates varied widely across Australia’s states and territories.`;
    const highName = withArticle(formatStat(`state_highest_rate_${year}_name`));
    const highRate = formatStat(`state_highest_rate_${year}`);
    const lowName = withArticle(formatStat(`state_lowest_rate_${year}_name`));
    const lowRate = formatStat(`state_lowest_rate_${year}`);
    return `Looking at raw totals makes it seem like road trauma is concentrated in Australia’s biggest states. Adjust for population and the map flips: in ${year}, ${highName} recorded the highest crude rate at ${highRate} per 100,000 residents, while ${lowName} recorded the lowest at ${lowRate}.`;
  }

  function render({ year, sortBy }) {
    slider.setValue(year);
    sortToggle.setValue(sortBy);
    const viewState = { year, sortBy };

    takeaway.textContent = highLowSentence(year);
    bar.setStatus(`Showing: ${year}, sorted by ${SORT_LABEL[sortBy]}`);

    const tileData = toTileData(rows, year, domain);
    if (!tileData.tiles.some((t) => t.raw)) {
      map.setTakeaway(`No state or territory rate data is available for ${year}.`);
      map.setEmpty(`There is no data for ${year}.`);
      pair.setEmpty(`There is no data for ${year}.`);
      return;
    }
    const rated = tileData.tiles.filter((t) => t.value !== null);
    if (rated.length) {
      const highTile = d3.greatest(rated, (t) => t.value);
      const lowTile = d3.least(rated, (t) => t.value);
      map.setTakeaway(
        `In ${year}, crude rates ranged from ${formatRate(lowTile.value)} per 100,000 in ${withArticle(lowTile.name)} to ${formatRate(highTile.value)} in ${withArticle(highTile.name)} (colours stay locked to one 2011–2021 scale).`
      );
    }

    const countRows = toDotRows(rows, year, 'count', sortBy);
    const rateRows = toDotRows(rows, year, 'rate', sortBy);
    const ordered = sortBy === 'rate' ? rateRows : countRows;
    pair.setTakeaway(
      sortBy === 'rate'
        ? `Ranked by rate in ${year}: ${withArticle(ordered[0].label)} tops the list at ${ordered[0].valueText} per 100,000 while ${withArticle(ordered[ordered.length - 1].label)} sits lowest (${ordered[ordered.length - 1].valueText})—a stark reversal from raw totals.`
        : `Ranked by total admissions in ${year}: ${withArticle(ordered[0].label)} records the largest count (${ordered[0].valueText}) and ${withArticle(ordered[ordered.length - 1].label)} the fewest (${ordered[ordered.length - 1].valueText}), largely reflecting population size.`
    );
    for (const [card, data] of [[map, tileData], [pair, { count: { rows: countRows }, rate: { rows: rateRows } }]]) {
      try { card.update(data, viewState); } catch (error) { card.setError(error); }
    }
  }

  state.subscribe(render);
  render(state.get());
}

init();

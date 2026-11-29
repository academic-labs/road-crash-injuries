/**
 * pages/chapter-1.js
 * Chapter 1, "The hidden toll": C1 (hospitalisations per year) and C2 (crude rate per 100,000).
 * Pages only wire: load data, shape it, hand it to cards and charts (coding-plan §12.1).
 * Every number shown comes from the data, never typed in here. The takeaway sentence is in the
 * HTML with data-stat tokens; main.js fills them from stats.js.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: from coding-plan §4.4, §7 (C1, C2);
 * reviewed by K
 */
import * as d3 from '../utils/d3.js';
import { BREAK_EVENTS, FILES, getBreakNote } from '../utils/constants.js';
import { formatChange, formatInteger, formatRate, formatYear } from '../utils/format.js';
import { loadCsv } from '../utils/load-data.js';
import { createChartCard } from '../utils/chart-card.js';
import { createLineChart } from '../visualizations/line.js';

const SOURCE = 'Bureau of Infrastructure and Transport Research Economics, Hospitalised Injury (September 2023)';
const LINE_STYLE = { colorVar: '--color-all-road-users', marker: 'circle', dash: null };

/** Pure: derived rows -> chart data for one measure. */
function toSeries(rows, key, label, field) {
  return {
    series: [{
      key,
      label,
      style: LINE_STYLE,
      points: rows.map((row) => ({ x: row.calendar_year, y: row[field], raw: row }))
    }]
  };
}

/** Pure: pick the points that get a direct label. */
function pickAnnotations(points, seriesKey, format, { peak = false } = {}) {
  const first = points[0];
  const last = points[points.length - 1];
  const notes = [{ seriesKey, x: first.x, text: format(first.y) }];
  if (peak) {
    const top = d3.greatest(points, (p) => p.y);
    if (top.x !== first.x && top.x !== last.x) notes.push({ seriesKey, x: top.x, text: `Peak ${format(top.y)}` });
  }
  notes.push({ seriesKey, x: last.x, text: format(last.y) });
  return notes;
}

function buildCards(rows) {
  const first = rows[0];
  const last = rows[rows.length - 1];

  const c1 = createChartCard({
    id: 'c1',
    title: 'Hospitalisations per year',
    takeaway: `${formatInteger(first.hospitalisations)} people in ${first.calendar_year}, ${formatInteger(last.hospitalisations)} in ${last.calendar_year}. Counts only, not risk.`,
    howToRead: 'Each dot is one year. The line shows how many people were admitted to hospital after a road crash. The dashed lines mark years when hospitals changed how they admit patients, so be careful comparing across them. Select a dot, or use the arrow keys, to see the exact number.',
    source: SOURCE,
    caveat: 'Counts of people hospitalised, by the year people left hospital. They do not adjust for population growth.',
    csvFile: FILES.derived,
    tableColumns: [
      { key: 'year', label: 'Year', format: formatYear, numeric: true },
      { key: 'hospitalisations', label: 'Hospitalisations', format: formatInteger, numeric: true },
      { key: 'change', label: 'Change on previous year', format: formatChange, numeric: true },
      { key: 'note', label: 'Series break' }
    ],
    getTableRows: (data) => data.series[0].points.map((p) => ({
      year: p.x,
      hospitalisations: p.y,
      change: p.raw.yoy_change_pct_hosp,
      note: getBreakNote(p.x)
    })),
    render: (body) => createLineChart(body, {
      title: 'Hospitalisations per year, 2011 to 2021',
      yAxisLabel: 'Hospitalisations per year',
      breaks: BREAK_EVENTS,
      describe: (data) => {
        const pts = data.series[0].points;
        const top = d3.greatest(pts, (p) => p.y);
        return `Line chart. Hospitalisations rose from ${formatInteger(pts[0].y)} in ${pts[0].x} to ${formatInteger(pts[pts.length - 1].y)} in ${pts[pts.length - 1].x}, with a peak of ${formatInteger(top.y)} in ${top.x}.`;
      },
      tooltip: ({ point }) => ({
        title: String(point.x),
        rows: [
          ['Hospitalisations', formatInteger(point.y)],
          ['Change on previous year', formatChange(point.raw.yoy_change_pct_hosp)]
        ],
        note: getBreakNote(point.x)
      })
    })
  });

  const c2 = createChartCard({
    id: 'c2',
    title: 'Hospitalisations per 100,000 people (crude rate)',
    takeaway: `${formatRate(first.rate_per_100k)} per 100,000 in ${first.calendar_year}, ${formatRate(last.rate_per_100k)} in ${last.calendar_year}. Population growth explains most of the rise in the count.`,
    adds: 'a count ignores that the population has grown. A rate does not.',
    howToRead: 'Each dot is one year. The line shows hospitalisations for every 100,000 people living in Australia. This rate is crude: it is not adjusted for age or for how much people travel.',
    source: `${SOURCE}; Australian Bureau of Statistics population estimates (June each year)`,
    caveat: 'A higher rate does not mean roads are less safe. It does not account for how much people travel.',
    csvFile: FILES.derived,
    tableColumns: [
      { key: 'year', label: 'Year', format: formatYear, numeric: true },
      { key: 'hospitalisations', label: 'Hospitalisations', format: formatInteger, numeric: true },
      { key: 'population', label: 'Population (June)', format: formatInteger, numeric: true },
      { key: 'rate', label: 'Rate per 100,000', format: formatRate, numeric: true }
    ],
    getTableRows: (data) => data.series[0].points.map((p) => ({
      year: p.x,
      hospitalisations: p.raw.hospitalisations,
      population: p.raw.population,
      rate: p.y
    })),
    render: (body) => createLineChart(body, {
      title: 'Hospitalisations per 100,000 people, 2011 to 2021',
      yAxisLabel: 'Hospitalisations per 100,000 people',
      yFormat: formatRate,
      breaks: BREAK_EVENTS,
      describe: (data) => {
        const pts = data.series[0].points;
        const top = d3.greatest(pts, (p) => p.y);
        return `Line chart. The rate was ${formatRate(pts[0].y)} per 100,000 in ${pts[0].x} and ${formatRate(pts[pts.length - 1].y)} in ${pts[pts.length - 1].x}. The highest was ${formatRate(top.y)} in ${top.x}.`;
      },
      tooltip: ({ point }) => ({
        title: String(point.x),
        rows: [
          ['Rate per 100,000', formatRate(point.y)],
          ['Population', formatInteger(point.raw.population)]
        ],
        note: getBreakNote(point.x)
      })
    })
  });

  return { c1, c2 };
}

async function init() {
  const container = document.getElementById('charts');
  let rows;
  try {
    rows = await loadCsv('derived');
  } catch (error) {
    const card = createChartCard({
      id: 'c1', title: 'Hospitalisations per year', takeaway: '', howToRead: '', source: SOURCE,
      caveat: '', csvFile: FILES.derived, tableColumns: [], getTableRows: () => [],
      render: () => ({ update() {} })
    });
    container.append(card.element);
    card.setError(error);
    return;
  }

  rows = [...rows].sort((a, b) => a.calendar_year - b.calendar_year);
  const { c1, c2 } = buildCards(rows);
  container.append(c1.element, c2.element);          // attach first: charts measure their width

  const d1 = toSeries(rows, 'hospitalisations', 'Hospitalisations', 'hospitalisations');
  d1.annotations = pickAnnotations(d1.series[0].points, 'hospitalisations', formatInteger, { peak: true });
  const d2 = toSeries(rows, 'rate', 'Rate per 100,000', 'rate_per_100k');
  d2.annotations = pickAnnotations(d2.series[0].points, 'rate', formatRate);

  // A chart that throws shows its own error state; the other chart and the page keep working
  for (const [card, data] of [[c1, d1], [c2, d2]]) {
    try { card.update(data); } catch (error) { card.setError(error); }
  }
}

init();

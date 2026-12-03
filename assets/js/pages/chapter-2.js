/**
 * pages/chapter-2.js
 * Chapter 2, "Who is getting hurt?": C3 (road user lines, index or counts), C4 (age by year
 * heatmap) and C5 (2020 range band). One selector, "How do you travel?", and an Index | Counts
 * toggle. State belongs to this chapter only and is not stored (coding-plan §8).
 * Pages only wire: load data, shape it with pure functions, connect controls -> state -> charts.
 *
 */
import {
  AGE_GROUPS, ALL_ROAD_USERS, BREAK_EVENTS, FILES, OLDER_BANDS, ROAD_USER_OPTIONS, SRC_HI,
  getBreakNote, getGroupStyle, getRoadUserOption
} from '../utils/constants.js';
import { formatChange, formatDecimal, formatInteger, formatYear, percentChange } from '../utils/format.js';
import { loadAll } from '../utils/load-data.js';
import { createState } from '../utils/state.js';
import { createControlsBar, createRadioGroup, createToggle } from '../utils/chapter-controls.js';
import { createChartCard } from '../utils/chart-card.js';
import { renderLegend } from '../utils/legend.js';
import { createLineChart } from '../visualizations/line.js';
import { createHeatmap } from '../visualizations/heatmap.js';
import { createBandLine } from '../visualizations/band-line.js';

const SOURCE = SRC_HI;
const ALL_LABEL = ALL_ROAD_USERS.label;
const DRAWN_GROUPS = ['Car occupants', 'Motorcyclists', 'Cyclists', 'Pedestrians'];   // Other road users: not drawn
const DATA_KEYS = ['derived', 'roadUserGroup', 'age', 'ageRoadUser', 'baseline'];

/* ---------- pure data shaping (rows in, rows out; no DOM) ---------- */

/** C3: one series per drawn group plus "All road users" (from the national file). */
export function buildIndexData(derived, groupRows, measure) {
  const byYear = (rows) => [...rows].sort((a, b) => a.calendar_year - b.calendar_year);
  const make = (label, rows, style) => ({
    key: label,
    label,
    style,
    points: byYear(rows).map((r) => ({
      x: r.calendar_year, y: measure === 'index' ? r.index_2011 : r.hospitalisations, raw: r
    }))
  });
  const series = [
    ...DRAWN_GROUPS.map((g) => make(g, groupRows.filter((r) => r.road_user_group === g), getGroupStyle(g))),
    // "All" has no visible marker (dashed line only) but stays reachable by keyboard
    make(ALL_LABEL, derived, { ...ALL_ROAD_USERS, marker: 'focus' })
  ];
  const annotations = series.map((s) => {
    const first = s.points[0].raw;
    const last = s.points[s.points.length - 1].raw;
    const pct = percentChange(last.hospitalisations, first.hospitalisations);
    return {
      seriesKey: s.key, x: last.calendar_year, position: 'end',
      text: `${s.label} ${formatChange(pct, 0)}`, shortText: formatChange(pct, 0)
    };
  });
  return { series, annotations };
}

/** Lowest sensible bottom of the index axis: a little under the lowest index value. */
export function indexFloor(series) {
  const low = Math.min(...series.flatMap((s) => s.points.map((p) => p.raw.index_2011)));
  return Math.floor((low - 5) / 10) * 10;
}

/**
 * C4: shares for a complete age x year grid. Absent combinations are zero; the Unknown age row is
 * skipped; the denominator is the seven known age groups, so each year adds up to 100%.
 */
export function buildAgeData(ageRows, ageRoadUserRows, groupLabel) {
  const source = groupLabel ? ageRoadUserRows.filter((r) => r.road_user_group === groupLabel) : ageRows;
  const years = [...new Set(ageRows.map((r) => r.calendar_year))].sort((a, b) => a - b);
  const counts = new Map();
  for (const r of source) {
    if (!AGE_GROUPS.includes(r.age_group)) continue;
    const key = `${r.age_group}|${r.calendar_year}`;
    counts.set(key, (counts.get(key) || 0) + (r.hospitalisations || 0));
  }
  const countOf = (age, year) => counts.get(`${age}|${year}`) || 0;
  const totals = new Map(years.map((y) => [y, AGE_GROUPS.reduce((t, a) => t + countOf(a, y), 0)]));
  const cells = AGE_GROUPS.flatMap((age) => years.map((year) => ({
    year, age, count: countOf(age, year), total: totals.get(year),
    share: totals.get(year) ? (countOf(age, year) / totals.get(year)) * 100 : 0,
    groupLabel: groupLabel || 'Everyone'
  })));
  const older = (year) => {
    const count = OLDER_BANDS.reduce((t, a) => t + countOf(a, year), 0);
    return { year, count, share: totals.get(year) ? (count / totals.get(year)) * 100 : null };
  };
  return { years, ages: AGE_GROUPS, cells, older: { first: older(years[0]), last: older(years[years.length - 1]) } };
}

/** C5: the usual range (2017 to 2019) and 2020 for one group, one entry per month. */
export function buildBandData(baselineRows, groupLabel) {
  const rows = baselineRows.filter((r) => r.road_user_group === groupLabel).sort((a, b) => a.month_num - b.month_num);
  const months = rows.map((r) => ({
    month: r.month_num, name: r.month_name,
    min: r.baseline_min, max: r.baseline_max, mean: r.baseline_mean,
    v2019: r.value_2019, v2020: r.value_2020,
    change: percentChange(r.value_2020, r.value_2019),
    outside: r.value_2020 !== null && (r.value_2020 < r.baseline_min || r.value_2020 > r.baseline_max)
  }));
  const april = months.find((m) => m.month === 4);
  const style = { ...(getGroupStyle(groupLabel) || ALL_ROAD_USERS), dash: null, marker: getGroupStyle(groupLabel)?.marker || 'circle' };
  return {
    style,
    months,
    annotation: april ? {
      month: 4,
      text: `April 2020: ${formatChange(april.change)} compared with April 2019`,
      shortText: `April: ${formatChange(april.change)}`
    } : null
  };
}

/* ---------- cards ---------- */

function buildLineCard() {
  const indexNote = (raw) => formatDecimal(raw.index_2011, 1);
  return createChartCard({
    id: 'c3',
    title: 'Hospitalisations by how people travel',
    takeaway: '',
    wide: true,
    howToRead: 'Each line tracks one travel group, with a dashed line for everyone combined. In Index mode, every group starts at 100 in 2011 so growth rates are easy to compare. Switch to Counts to see the true size of each group, or highlight one group from the filter panel.',
    source: SOURCE,
    caveat: '“Everyone” includes Other road users (not drawn separately). Dashed vertical rules mark admission rule changes in Victoria (2012) and New South Wales (2017).',
    csvFile: FILES.roadUserGroup,
    tableColumns: [
      { key: 'year', label: 'Year', format: formatYear, numeric: true },
      { key: 'group', label: 'How people travelled' },
      { key: 'count', label: 'Hospitalisations', format: formatInteger, numeric: true },
      { key: 'index', label: 'Index (2011 = 100)', format: (v) => formatDecimal(v, 1), numeric: true },
      { key: 'note', label: 'Series break' }
    ],
    getTableRows: (data) => data.series.flatMap((s) => s.points.map((p) => ({
      year: p.x, group: s.label, count: p.raw.hospitalisations, index: p.raw.index_2011, note: getBreakNote(p.x)
    }))),
    render: (body) => createLineChart(body, {
      title: 'Hospitalisations by how people travel, 2011 to 2021',
      breaks: BREAK_EVENTS,
      maxHeight: 300,
      pointLabel: (series, point) => `${point.x}: ${series.label}, ${formatInteger(point.raw.hospitalisations)} people, index ${indexNote(point.raw)}`,
      describe: (data, viewState) => {
        const lasts = data.series.map((s) => `${s.label} ${formatDecimal(s.points[s.points.length - 1].y, viewState.referenceLine ? 1 : 0)}`);
        return `Line chart, ${viewState.yLabel}. Lines for ${data.series.length} groups from 2011 to 2021. Latest values: ${lasts.join(', ')}.`;
      },
      tooltip: ({ series, point }) => ({
        title: `${series.label}, ${point.x}`,
        rows: [
          ['Hospitalisations', formatInteger(point.raw.hospitalisations)],
          ['Index (2011 = 100)', indexNote(point.raw)],
          ['Change since 2011', formatChange(point.raw.index_2011 - 100)]
        ],
        note: getBreakNote(point.x)
      })
    })
  });
}

function buildHeatCard() {
  return createChartCard({
    id: 'c4',
    title: 'Age of people hospitalised, by year (share of cases)',
    takeaway: '',
    howToRead: 'Each row is an age group and each column is a year. Darker cells mark a larger share of that year’s cases, and each column sums to 100%. Select a travel mode in the filter panel to inspect one group.',
    source: SOURCE,
    caveat: 'Shares of cases with a known age. Age bands vary in width, so read trends across years within each row rather than comparing rows directly.',
    csvFile: FILES.age,
    tableColumns: [
      { key: 'year', label: 'Year', format: formatYear, numeric: true },
      { key: 'age', label: 'Age group' },
      { key: 'groupLabel', label: 'How people travelled' },
      { key: 'count', label: 'Hospitalisations', format: formatInteger, numeric: true },
      { key: 'share', label: 'Share of cases (%)', format: (v) => formatDecimal(v, 1), numeric: true },
      { key: 'total', label: 'All ages (known age)', format: formatInteger, numeric: true }
    ],
    getTableRows: (data) => data.cells,
    render: (body) => createHeatmap(body, {
      title: 'Age of people hospitalised, by year',
      describe: (data) => `Heatmap of the share of cases in each of ${data.ages.length} age groups, ${data.years[0]} to ${data.years[data.years.length - 1]}. People aged 65 and over were ${formatDecimal(data.older.first.share, 1)}% of cases in ${data.older.first.year} and ${formatDecimal(data.older.last.share, 1)}% in ${data.older.last.year}.`,
      ariaLabel: (c) => `${c.groupLabel}, aged ${c.age}, ${c.year}: ${formatDecimal(c.share, 1)}% of cases, ${formatInteger(c.count)} people`,
      tooltip: ({ cell }) => ({
        title: `${cell.groupLabel}: aged ${cell.age}, ${cell.year}`,
        rows: [
          ['Share of cases (known age)', `${formatDecimal(cell.share, 1)}%`],
          ['Hospitalisations', formatInteger(cell.count)],
          ['All ages, known age', formatInteger(cell.total)]
        ]
      })
    })
  });
}

function buildBandCard() {
  return createChartCard({
    id: 'c5',
    title: 'Hospitalisations per month in 2020, against the usual range',
    takeaway: '',
    howToRead: 'The shaded band shows the usual pre-pandemic range for each month (lowest to highest across 2017–2019), with the dashed line as the 3-year average. The solid line traces 2020, and rings mark months outside the usual range.',
    source: SOURCE,
    caveat: 'Monthly hospital separations in 2020 compared with 2017–2019 (not adjusted for month length).',
    csvFile: FILES.baseline,
    tableColumns: [
      { key: 'name', label: 'Month' },
      { key: 'min', label: 'Usual range: lowest', format: formatInteger, numeric: true },
      { key: 'max', label: 'Usual range: highest', format: formatInteger, numeric: true },
      { key: 'mean', label: 'Average 2017 to 2019', format: (v) => formatDecimal(v, 1), numeric: true },
      { key: 'v2019', label: '2019', format: formatInteger, numeric: true },
      { key: 'v2020', label: '2020', format: formatInteger, numeric: true },
      { key: 'change', label: '2020 compared with 2019', format: formatChange, numeric: true }
    ],
    getTableRows: (data) => data.months,
    render: (body) => createBandLine(body, {
      title: 'Hospitalisations per month in 2020, against the usual range',
      describe: (data) => {
        const apr = data.months.find((m) => m.month === 4);
        const outside = data.months.filter((m) => m.outside).length;
        return `Range band chart for 12 months. In April 2020 there were ${formatInteger(apr.v2020)} hospitalisations, compared with a usual range of ${formatInteger(apr.min)} to ${formatInteger(apr.max)}. ${outside} of 12 months in 2020 were outside the usual range.`;
      },
      pointLabel: (m) => `${m.name} 2020: ${formatInteger(m.v2020)} hospitalisations, ${formatChange(m.change)} on 2019. Usual range ${formatInteger(m.min)} to ${formatInteger(m.max)}.${m.outside ? ' Outside the usual range.' : ''}`,
      tooltip: ({ month: m }) => ({
        title: `${m.name} 2020`,
        rows: [
          ['2020', formatInteger(m.v2020)],
          ['Usual range, 2017 to 2019', `${formatInteger(m.min)} to ${formatInteger(m.max)}`],
          ['2019', formatInteger(m.v2019)],
          ['2020 compared with 2019', formatChange(m.change)]
        ],
        note: m.outside ? (m.v2020 > m.max ? 'Above the usual range' : 'Below the usual range') : ''
      })
    })
  });
}

/* ---------- page ---------- */

async function init() {
  const container = document.getElementById('charts');
  let data;
  try {
    data = await loadAll(DATA_KEYS);
  } catch (error) {
    const card = buildLineCard();
    container.append(card.element);
    card.setError(error);
    return;
  }
  const { derived, roadUserGroup, age, ageRoadUser, baseline } = data;

  const state = createState({ roadUser: 'all', measure: 'index' }, {
    roadUser: (v) => ROAD_USER_OPTIONS.some((o) => o.key === v),
    measure: (v) => v === 'index' || v === 'counts'
  });

  const lineCard = buildLineCard();
  const heatCard = buildHeatCard();
  const bandCard = buildBandCard();
  container.append(lineCard.element, heatCard.element, bandCard.element);   // attach first: charts measure their width

  // The lines never change with the selection, so their legend is drawn once
  renderLegend(lineCard.legendEl, [...DRAWN_GROUPS.map((g) => getGroupStyle(g)).map((s, i) => ({
    label: DRAWN_GROUPS[i], type: 'line', colorVar: s.colorVar, edgeVar: s.edgeVar, marker: s.marker, dash: s.dash
  })), { label: ALL_LABEL, type: 'line', colorVar: ALL_ROAD_USERS.colorVar, dash: ALL_ROAD_USERS.dash }]);

  /* controls -> state */
  const travel = createRadioGroup({
    name: 'travel', legend: 'How do you travel?',
    options: ROAD_USER_OPTIONS.map((o) => ({ value: o.key, label: o.label })),
    value: state.get().roadUser, onChange: (roadUser) => state.set({ roadUser })
  });
  const measureToggle = createToggle({
    name: 'measure', legend: 'Show',
    options: [{ value: 'index', label: 'Index (2011 = 100)' }, { value: 'counts', label: 'Counts' }],
    value: state.get().measure, onChange: (measure) => state.set({ measure })
  });
  const bar = createControlsBar(document.getElementById('controls'), {
    controls: [travel.element, measureToggle.element], onReset: () => state.reset()
  });

  /* state -> charts */
  function render({ roadUser, measure }) {
    travel.setValue(roadUser);
    measureToggle.setValue(measure);
    const option = getRoadUserOption(roadUser);
    const label = option.group || ALL_LABEL;
    const isIndex = measure === 'index';
    bar.setStatus(`Showing: ${option.group || 'Everyone'}, ${isIndex ? 'index 2011 = 100' : 'counts'}`);

    // C3
    const lines = buildIndexData(derived, roadUserGroup, measure);
    const own = lines.series.find((s) => s.key === label);
    const [firstRow, lastRow] = [own.points[0].raw, own.points[own.points.length - 1].raw];
    const groupChange = formatChange(percentChange(lastRow.hospitalisations, firstRow.hospitalisations));
    lineCard.setTakeaway(
      option.group
        ? `${option.group} admissions shifted ${groupChange} over the decade—from ${formatInteger(firstRow.hospitalisations)} in ${firstRow.calendar_year} to ${formatInteger(lastRow.hospitalisations)} in ${lastRow.calendar_year}.`
        : `Across all ${formatInteger(lastRow.hospitalisations)} admissions in ${lastRow.calendar_year} (${groupChange} since ${firstRow.calendar_year}), two-wheel riders climbed fastest while pedestrians moved the opposite way.`
    );

    // C4
    const heat = buildAgeData(age, ageRoadUser, option.group);
    heatCard.setCsvFile(option.group ? FILES.ageRoadUser : FILES.age);
    heatCard.setTakeaway(
      `Among ${option.group ? option.group.toLowerCase() : 'all road users'}, patients aged 65 and over grew from ${formatDecimal(heat.older.first.share, 1)}% of admissions in ${heat.older.first.year} to ${formatDecimal(heat.older.last.share, 1)}% in ${heat.older.last.year}.`
    );

    // C5
    const band = buildBandData(baseline, label);
    const april = band.months.find((m) => m.month === 4);
    const outsideCount = band.months.filter((m) => m.outside).length;
    const aprilText = april
      ? (april.outside
        ? `April 2020 moved ${april.v2020 > april.max ? 'above' : 'below'} the usual 2017–2019 range (${formatChange(april.change)} on April 2019)`
        : `April 2020 stayed inside the usual 2017–2019 range (${formatChange(april.change)} on April 2019)`)
      : 'April 2020 figures were unavailable';
    bandCard.setTakeaway(`${option.group || 'Everyone'}: ${aprilText}, with ${outsideCount} of 12 months sitting outside typical pre-pandemic levels.`);
    renderLegend(bandCard.legendEl, [
      { label: 'Usual range, 2017 to 2019', type: 'band', colorVar: '--color-band' },
      { label: 'Average, 2017 to 2019', type: 'line', colorVar: '--color-muted', dash: '5 4' },
      { label: '2020', type: 'line', colorVar: band.style.colorVar, edgeVar: band.style.edgeVar, marker: band.style.marker },
      { label: 'Outside the usual range', type: 'ring', colorVar: '--color-text' }
    ]);

    const jobs = [
      [lineCard, lines, {
        selectedKey: option.group, boldKey: option.group ? null : ALL_LABEL,
        yMin: isIndex ? indexFloor(lines.series) : 0,
        yLabel: isIndex ? 'Index (2011 = 100)' : 'Hospitalisations per year',
        referenceLine: isIndex ? { y: 100, label: '2011 = 100' } : null
      }],
      [heatCard, heat, { roadUser }],
      [bandCard, band, { roadUser }]
    ];
    // A chart that throws shows its own error state; the others keep working
    for (const [card, chartData, viewState] of jobs) {
      try { card.update(chartData, viewState); } catch (error) { card.setError(error); }
    }
  }

  state.subscribe(render);
  render(state.get());
}

init();

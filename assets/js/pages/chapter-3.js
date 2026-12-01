/**
 * pages/chapter-3.js
 * Chapter 3, "How do people get hurt?": C6 (Sankey of road user -> what they were hurt with),
 * C7 (the same data as exact shares, for the selected group) and C8 (car occupants only: share
 * with no other vehicle, person or object, by where they live). One selector, "How do you travel?",
 * drives C6 and C7; C8 never changes with it. State belongs to this chapter only.
 * Below 640 px the Sankey card is hidden and C7 is shown with a one-line notice instead
 * (coding-plan §7, C6): there is a single C7 card, so no duplicate ids or downloads.
 *
 */
import {
  COUNTERPARTY_GROUPS, FILES, REMOTENESS, ROAD_USER_GROUPS, ROAD_USER_OPTIONS, SANKEY_MIN_WIDTH_PX,
  getRoadUserOption
} from '../utils/constants.js';
import { formatDecimal, formatInteger, formatPercent } from '../utils/format.js';
import { loadAll } from '../utils/load-data.js';
import { createState } from '../utils/state.js';
import { createControlsBar, createRadioGroup } from '../utils/chapter-controls.js';
import { createChartCard } from '../utils/chart-card.js';
import { createSankey } from '../visualizations/sankey.js';
import { createDotPlot } from '../visualizations/dot-plot.js';

const SOURCE = 'Bureau of Infrastructure and Transport Research Economics, Hospitalised Injury (September 2023)';
const NO_OTHER = 'No other vehicle, person or object';
const SHOWN_REMOTENESS = REMOTENESS.slice(0, 3);          // Major Cities, Regional, Remote
const DATA_KEYS = ['counterparty', 'carRemoteness'];
const MEANING = 'The other vehicle, person or object describes the crash. It does not say who was at fault. “No other vehicle, person or object” means no collision with another vehicle, person or object, for example a fall or loss of control.';

const sum = (rows) => rows.reduce((t, r) => t + (r.hospitalisations || 0), 0);
const percent = (a, b) => (b ? (a / b) * 100 : null);

/* ---------- pure data shaping (rows in, rows out; no DOM) ---------- */

/** C6: five road user nodes, six counterparty nodes, and a link for every non-zero flow. */
export function buildFlows(rows, year) {
  const nodes = [
    ...ROAD_USER_GROUPS.map((g, i) => ({
      id: `ru:${g.label}`, label: g.label, side: 'left', order: i, colorVar: g.colorVar, edgeVar: g.edgeVar
    })),
    ...COUNTERPARTY_GROUPS.map((c, i) => ({
      id: `cp:${c}`, label: c, side: 'right', order: i, colorVar: '--color-muted'
    }))
  ];
  const links = rows.filter((r) => r.calendar_year === year && r.hospitalisations > 0).map((r) => ({
    source: `ru:${r.road_user_group}`, target: `cp:${r.counterparty_group}`, value: r.hospitalisations
  }));
  return { nodes, links };
}

/**
 * C7: all six counterparty groups (zeros included) for one road user group, or for everyone (the
 * sum of the five groups). Shares are calculated from counts, never from the rounded _pct column.
 */
export function buildCounterpartyRows(rows, year, groupLabel) {
  const yearRows = rows.filter((r) => r.calendar_year === year);
  const mine = groupLabel ? yearRows.filter((r) => r.road_user_group === groupLabel) : yearRows;
  const total = sum(mine);
  const everyoneTotal = sum(yearRows);
  const items = COUNTERPARTY_GROUPS.map((cp, order) => {
    const count = sum(mine.filter((r) => r.counterparty_group === cp));
    const everyoneCount = sum(yearRows.filter((r) => r.counterparty_group === cp));
    return {
      counterparty: cp, order, count, total, share: percent(count, total),
      everyoneShare: percent(everyoneCount, everyoneTotal), groupLabel: groupLabel || 'Everyone'
    };
  }).sort((a, b) => b.share - a.share || a.order - b.order);
  const top = Math.max(...items.map((i) => Math.max(i.share ?? 0, groupLabel ? i.everyoneShare ?? 0 : 0)));
  return {
    xMax: Math.max(10, Math.ceil(top / 10) * 10),
    rows: items.map((i) => ({
      key: i.counterparty, label: i.counterparty, value: i.share,
      valueText: formatPercent(i.share), refValue: groupLabel ? i.everyoneShare : undefined, raw: i
    }))
  };
}

/** C8: car occupants only. Share hurt with no other vehicle, person or object, by remoteness. */
export function buildRemotenessRows(rows, year) {
  const yearRows = rows.filter((r) => r.calendar_year === year);
  const shown = SHOWN_REMOTENESS.map((remoteness) => {
    const mine = yearRows.filter((r) => r.remoteness === remoteness);
    const count = sum(mine.filter((r) => r.counterparty_group === NO_OTHER));
    const total = sum(mine);
    return { remoteness, count, total, share: percent(count, total) };
  });
  return {
    xMax: 100,
    unknownTotal: sum(yearRows.filter((r) => r.remoteness === 'Other or unknown')),
    rows: shown.map((s) => ({
      key: s.remoteness, label: `${s.remoteness} (${formatInteger(s.total)} cases)`, value: s.share,
      valueText: formatPercent(s.share), raw: s
    }))
  };
}

/* ---------- cards ---------- */

function buildSankeyCard(year) {
  return createChartCard({
    id: 'c6',
    title: `Who was hurt, and in what kind of crash, ${year}`,
    takeaway: '',
    howToRead: 'Each box on the left is a way of travelling. Each box on the right is the other vehicle, person or object in the crash. The width of a band is the number of people hospitalised. Select a box, or move to it with the arrow keys, to light up its bands and see exact numbers. Choose how you travel to emphasise one group.',
    source: SOURCE,
    caveat: MEANING,
    csvFile: FILES.counterparty,
    tableColumns: [
      { key: 'group', label: 'How people travelled' },
      { key: 'counterparty', label: 'Other vehicle, person or object' },
      { key: 'count', label: 'Hospitalisations', format: formatInteger, numeric: true },
      { key: 'share', label: 'Share of that group (%)', format: (v) => formatDecimal(v, 1), numeric: true }
    ],
    getTableRows: (data) => {
      const totals = new Map();
      data.links.forEach((l) => totals.set(l.source, (totals.get(l.source) || 0) + l.value));
      const label = new Map(data.nodes.map((n) => [n.id, n.label]));
      return data.links.map((l) => ({
        group: label.get(l.source), counterparty: label.get(l.target), count: l.value,
        share: percent(l.value, totals.get(l.source))
      }));
    },
    render: (body) => createSankey(body, {
      title: `Flows from road user group to the other vehicle, person or object, ${year}`,
      describe: (data) => {
        const widest = data.links.reduce((a, b) => (b.value > a.value ? b : a));
        const name = (id) => data.nodes.find((n) => n.id === id).label;
        return `Sankey diagram with ${data.nodes.filter((n) => n.side === 'left').length} road user groups on the left and ${data.nodes.filter((n) => n.side === 'right').length} kinds of crash on the right. The widest flow is ${name(widest.source)} to ${name(widest.target)}, ${formatInteger(widest.value)} people.`;
      }
    })
  });
}

function buildCounterpartyCard(year) {
  return createChartCard({
    id: 'c7',
    title: `What people were hurt with, share of the group, ${year}`,
    takeaway: '',
    adds: 'a Sankey cannot show exact values. This does.',
    howToRead: 'Each row is the other vehicle, person or object in the crash. The dot shows what share of the selected group was hurt that way. When you choose one group, the hollow dot shows the share for everyone, so you can compare.',
    source: SOURCE,
    caveat: MEANING,
    csvFile: FILES.counterparty,
    tableColumns: [
      { key: 'counterparty', label: 'Other vehicle, person or object' },
      { key: 'groupLabel', label: 'How people travelled' },
      { key: 'count', label: 'Hospitalisations', format: formatInteger, numeric: true },
      { key: 'share', label: 'Share of group (%)', format: (v) => formatDecimal(v, 1), numeric: true },
      { key: 'everyoneShare', label: 'Share for everyone (%)', format: (v) => formatDecimal(v, 1), numeric: true }
    ],
    getTableRows: (data) => data.rows.map((r) => r.raw),
    render: (body) => createDotPlot(body, {
      title: `Share of people hurt with each kind of other vehicle, person or object, ${year}`,
      xLabel: 'Share of the group hospitalised (%)',
      xFormat: (v) => `${v}%`,
      labelWidth: 200,
      describe: (data, viewState) => `Dot plot for ${viewState.groupLabel}, six rows. The most common is ${data.rows[0].label} at ${data.rows[0].valueText}.`,
      ariaLabel: (row) => `${row.label}: ${row.valueText} of ${row.raw.groupLabel.toLowerCase()}, ${formatInteger(row.raw.count)} people`,
      tooltip: ({ row }) => {
        const r = row.raw;
        const rows = [
          ['People hospitalised', formatInteger(r.count)],
          [`Share of ${r.groupLabel.toLowerCase()}`, formatPercent(r.share)],
          [`All ${r.groupLabel.toLowerCase()}`, formatInteger(r.total)]
        ];
        if (r.groupLabel !== 'Everyone') rows.push(['Share for everyone', formatPercent(r.everyoneShare)]);
        return { title: r.counterparty, rows };
      }
    })
  });
}

function buildRemotenessCard(year) {
  return createChartCard({
    id: 'c8',
    title: `Car occupants hurt with no other vehicle, person or object, by where they live, ${year}`,
    takeaway: '',
    adds: 'a Sankey cannot show place.',
    howToRead: 'Each row is a type of area where the person usually lives. The dot shows what share of hospitalised car occupants there were hurt with no other vehicle, person or object, for example in a fall or loss of control. The number of cases is in each label.',
    source: SOURCE,
    caveat: '',
    csvFile: FILES.carRemoteness,
    tableColumns: [
      { key: 'remoteness', label: 'Where the person lives' },
      { key: 'total', label: 'Car occupants hospitalised', format: formatInteger, numeric: true },
      { key: 'count', label: 'With no other vehicle, person or object', format: formatInteger, numeric: true },
      { key: 'share', label: 'Share (%)', format: (v) => formatDecimal(v, 1), numeric: true }
    ],
    getTableRows: (data) => data.rows.map((r) => r.raw),
    render: (body) => createDotPlot(body, {
      title: `Share of hospitalised car occupants hurt with no other vehicle, person or object, by remoteness, ${year}`,
      xLabel: 'Share of car occupants hospitalised (%)',
      xFormat: (v) => `${v}%`,
      labelWidth: 170,
      describe: (data) => `Dot plot, three rows. ${data.rows.map((r) => `${r.raw.remoteness}: ${r.valueText}`).join('. ')}.`,
      ariaLabel: (row) => `${row.raw.remoteness}: ${row.valueText} of ${formatInteger(row.raw.total)} car occupants`,
      tooltip: ({ row }) => ({
        title: row.raw.remoteness,
        rows: [
          ['Car occupants hospitalised', formatInteger(row.raw.total)],
          ['With no other vehicle, person or object', formatInteger(row.raw.count)],
          ['Share', formatPercent(row.raw.share)]
        ],
        note: 'Where people live, not where the crash happened.'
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
    const card = buildSankeyCard('');
    container.append(card.element);
    card.setError(error);
    return;
  }
  const { counterparty, carRemoteness } = data;
  const year = Math.max(...counterparty.map((r) => r.calendar_year));

  const state = createState({ roadUser: 'all' }, {
    roadUser: (v) => ROAD_USER_OPTIONS.some((o) => o.key === v)
  });

  const sankeyCard = buildSankeyCard(year);
  const notice = document.createElement('p');
  notice.className = 'chart-notice';
  notice.id = 'sankey-notice';
  notice.textContent = 'Flows are hard to read on small screens, so this page shows exact shares instead.';
  notice.hidden = true;
  const shareCard = buildCounterpartyCard(year);
  const remoteCard = buildRemotenessCard(year);
  container.append(sankeyCard.element, notice, shareCard.element, remoteCard.element);   // attach first

  /* small screens: hide the Sankey, keep one C7 (no duplicates) */
  const small = window.matchMedia(`(max-width: ${SANKEY_MIN_WIDTH_PX - 1}px)`);
  const applySize = () => { sankeyCard.element.hidden = small.matches; notice.hidden = !small.matches; };
  small.addEventListener('change', applySize);
  applySize();

  /* controls -> state */
  const travel = createRadioGroup({
    name: 'travel', legend: 'How do you travel?',
    options: ROAD_USER_OPTIONS.map((o) => ({ value: o.key, label: o.label })),
    value: state.get().roadUser, onChange: (roadUser) => state.set({ roadUser })
  });
  const bar = createControlsBar(document.getElementById('controls'), {
    controls: [travel.element], onReset: () => state.reset()
  });

  // C8 does not depend on the selection, so it is drawn once and its takeaway is fixed
  const remote = buildRemotenessRows(carRemoteness, year);
  const byName = Object.fromEntries(remote.rows.map((r) => [r.raw.remoteness, r.raw]));
  remoteCard.setTakeaway(`Car occupants only: this chart does not change with your selection. Of car occupants who live in Remote areas, ${formatDecimal(byName.Remote.share, 1)}% were hurt with no other vehicle, person or object, compared with ${formatDecimal(byName['Major Cities'].share, 1)}% in Major Cities.`);
  const remoteCaveat = remoteCard.element.querySelector('.chart-card__caveat');
  remoteCaveat.textContent = `This is where people live, not where the crash happened. Remote areas have few cases (${formatInteger(byName.Remote.total)}), so read the share with care. A further ${formatInteger(remote.unknownTotal)} cases have an unknown area and are not shown. ${MEANING}`;
  try { remoteCard.update(remote, {}); } catch (error) { remoteCard.setError(error); }

  /* state -> charts */
  function render({ roadUser }) {
    travel.setValue(roadUser);
    const option = getRoadUserOption(roadUser);
    const label = option.group || 'Everyone';
    bar.setStatus(`Showing: ${label}, ${year}`);

    const flows = buildFlows(counterparty, year);
    const total = flows.links.reduce((t, l) => t + l.value, 0);
    sankeyCard.setTakeaway(`${formatInteger(total)} people were hospitalised in ${year}. Wider bands mean more people. ${option.group ? `${option.group} are emphasised.` : 'Choose how you travel to emphasise one group.'}`);

    const shares = buildCounterpartyRows(counterparty, year, option.group);
    const top = shares.rows[0];
    shareCard.setTakeaway(`${label}: the most common is “${top.label}” (${top.valueText}).`);

    const jobs = [
      [sankeyCard, flows, { selectedId: option.group ? `ru:${option.group}` : null }],
      [shareCard, shares, { groupLabel: label }]
    ];
    for (const [card, chartData, viewState] of jobs) {
      try { card.update(chartData, viewState); } catch (error) { card.setError(error); }
    }
  }

  state.subscribe(render);
  render(state.get());
}

init();

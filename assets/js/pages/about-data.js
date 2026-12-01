/**
 * pages/about-data.js
 * About the data. The page text is static HTML; this script fills in the parts that must come
 * from the data so they cannot drift: the downloads table (file names and row counts come from
 * constants.js and the loader schemas, which stats-check.html checks against the real files) and
 * the state-to-national gap sentence. Numbers in the text use data-stat tokens (main.js).
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §4.4, §5.3 and Appendix C;
 * reviewed by <initials>
 */
import { DATA_DIR, FILES } from '../utils/constants.js';
import { formatInteger } from '../utils/format.js';
import { SCHEMAS, loadCsv } from '../utils/load-data.js';

/** What each shipped file holds, and where it is used. Keys match FILES in constants.js. */
const FILE_INFO = {
  derived: ['Hospitalisations, bed days, population and crude rate for each year, Australia.', 'Chapter 1; Chapter 2 (all road users); introduction'],
  roadUserGroup: ['Hospitalisations by year and road user group (five groups).', 'Chapter 2'],
  age: ['Hospitalisations by year and age group. It has one Unknown age row.', 'Chapter 2'],
  ageRoadUser: ['Hospitalisations by year, age group and road user group. It has one Unknown age row.', 'Chapter 2'],
  baseline: ['Monthly hospitalisations in 2019 and 2020, with the 2017 to 2019 usual range, for each road user group and for all road users.', 'Chapter 2'],
  counterparty: ['Hospitalisations by year, road user group and what the person was hurt with. Combinations with no cases are left out.', 'Chapter 3'],
  carRemoteness: ['Car occupants by year, where they live (remoteness) and what they were hurt with.', 'Chapter 3'],
  state: ['Hospitalisations, population and crude rate by state or territory and year, with series break flags.', 'Chapter 4'],
  deaths: ['People killed on roads in 2021, in total and by road user group (context only).', 'Introduction; Chapter 2'],
  detail: ['Like the counterparty file, but with the original 12 road user types and 10 other-vehicle types.', 'Download only'],
  monthlyRoadUser: ['Hospitalisations by year, month and the original road user types.', 'Download only'],
  remoteness: ['Hospitalisations by year and where the person lives (remoteness), all road users.', 'Download only'],
  sex: ['Hospitalisations by sex and road user type. It has no year column: all years, 2011 to 2021, are combined.', 'Download only'],
  age65Plus: ['Hospitalisations of people aged 65 and over, by year.', 'Download only'],
  roadUserLookup: ['How the 12 road user types were grouped into five groups, with 2021 counts.', 'Glossary'],
  counterpartyLookup: ['How the 10 other-vehicle types were grouped into six groups, with 2021 counts.', 'Glossary']
};

function el(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}

/** The downloads table, built from FILES and the loader schemas. */
export function buildDownloadsTable() {
  const wrap = el('div', undefined, {
    class: 'data-table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Data files to download'
  });
  const table = el('table', undefined, { class: 'data-table' });
  table.append(el('caption', 'Every data file, with what it holds and how many rows it has'));
  const head = el('tr');
  [['File', false], ['What it holds', false], ['Rows', true], ['Used for', false]].forEach(([label, numeric]) => {
    head.append(el('th', label, { scope: 'col', ...(numeric ? { class: 'is-numeric' } : {}) }));
  });
  const thead = el('thead');
  thead.append(head);
  const tbody = el('tbody');
  for (const key of Object.keys(FILES)) {
    const [what, usedFor] = FILE_INFO[key];
    const row = el('tr');
    const name = el('th', undefined, { scope: 'row' });
    const link = el('a', FILES[key], { href: DATA_DIR + FILES[key], download: FILES[key] });
    name.append(link);
    row.append(name, el('td', what),
      el('td', formatInteger(SCHEMAS[key].expectedRows), { class: 'is-numeric' }), el('td', usedFor));
    tbody.append(row);
  }
  table.append(thead, tbody);
  wrap.append(table);
  return wrap;
}

/** Pure: how many fewer people the states add up to than the national total in one year. */
export function stateGap(derived, state, year) {
  const national = derived.find((r) => r.calendar_year === year);
  const states = state.filter((r) => r.calendar_year === year);
  if (!national || !states.length) return null;
  return national.hospitalisations - states.reduce((t, r) => t + (r.hospitalisations ?? 0), 0);
}

async function init() {
  document.getElementById('downloads-table').replaceChildren(buildDownloadsTable());

  const target = document.getElementById('gap-text');
  try {
    const [derived, state] = await Promise.all([loadCsv('derived'), loadCsv('state')]);
    const year = Math.max(...derived.map((r) => r.calendar_year));
    const gap = stateGap(derived, state, year);
    if (gap !== null) target.textContent = `In ${year} the gap was ${formatInteger(gap)} people.`;
  } catch (error) {
    console.error(error);                // the sentence is a bonus: the page works without it
  }
}

init();

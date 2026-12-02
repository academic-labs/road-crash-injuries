/**
 * utils/stats.js
 * The one registry of key statistics (coding-plan §11.1). Every number in page text comes from
 * here, calculated from the CSVs in the browser; nothing is typed in by hand. Expected values
 * for the QA comparison live in expected.js, which ships only to the stats-check page.
 *
 *   computeStats()              -> Promise of Map(id -> stat); loads the CSVs once and caches
 *   computeStatsFromRows(data)  -> same Map, from rows already loaded (pure: no DOM, no fetch)
 *   getStat(id)                 -> { id, label, value, unit, format, source, note } or null
 *   formatStat(id, format?)     -> display string, for pages that build sentences in JS
 *   applyStatTokens(root)       -> fills <span data-stat="ID" data-format="FORMAT"> elements
 *   checkStats(stats, expected) -> pass/fail per stat against expected values (stats-check.html)
 *
 * Rules: calculate from integer counts (never from rounded _pct columns); "All road users" is the
 * sum of the five groups; guard every divide; an uncomputable stat shows "n/a" and logs its id;
 * an unknown token is a console error. Percentages are stored as percentage points (16.1 = 16.1%).
 * Default formats print the number only (decimal1), so write "<span data-stat=...>%" in the HTML.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §11.1 and
 * data-workflow §11; expected values re-checked against the exported CSVs; reviewed by K
 */
import {
  AGE_GROUPS, BASE_YEAR, CAR_VS_PED, FOCUS_YEAR, NO_OTHER, OLDER_BANDS,
  SRC_DEATHS, SRC_HI, SRC_RATE
} from './constants.js';
import { FORMATTERS, percentChange as change } from './format.js';
import { loadCsv } from './load-data.js';

export const STAT_DATA_KEYS = [
  'derived', 'roadUserGroup', 'age', 'ageRoadUser', 'baseline',
  'counterparty', 'carRemoteness', 'state', 'deaths'
];

const VULNERABLE = ['Pedestrians', 'Motorcyclists', 'Cyclists'];   // this project's definition

/* ---------- small pure helpers ---------- */
const sum = (rows, field) => rows.reduce((total, row) => total + (row[field] ?? 0), 0);
const ratio = (a, b) => (a == null || b == null || b === 0 ? null : a / b);
const percent = (a, b) => { const r = ratio(a, b); return r === null ? null : r * 100; };
const maxBy = (rows, field) => rows.reduce((best, row) => (best === null || row[field] > best[field] ? row : best), null);
const minBy = (rows, field) => rows.reduce((best, row) => (best === null || row[field] < best[field] ? row : best), null);

/** Look-ups over the loaded rows. Each returns null (not 0) when the row does not exist. */
function buildContext(data) {
  const derivedRow = (year) => data.derived.find((r) => r.calendar_year === year) || null;
  const groupHosp = (group, year) => {
    const row = data.roadUserGroup.find((r) => r.road_user_group === group && r.calendar_year === year);
    return row ? row.hospitalisations : null;
  };
  const allOrNull = (values) => (values.some((v) => v === null) ? null : values.reduce((a, b) => a + b, 0));
  const knownAge = (year) => data.age.filter((r) => r.calendar_year === year && AGE_GROUPS.includes(r.age_group));
  const knownAgeGroup = (group, year) => data.ageRoadUser.filter((r) =>
    r.road_user_group === group && r.calendar_year === year && AGE_GROUPS.includes(r.age_group));
  const counterpartyShare = (group, counterparty, year) => {
    const rows = data.counterparty.filter((r) => r.road_user_group === group && r.calendar_year === year);
    const cell = rows.find((r) => r.counterparty_group === counterparty);
    return percent(cell ? cell.hospitalisations : 0, sum(rows, 'hospitalisations') || null);
  };
  const remoteRows = (remoteness, year) => data.carRemoteness.filter((r) =>
    r.remoteness === remoteness && r.calendar_year === year);
  const remoteShare = (remoteness, year) => {
    const rows = remoteRows(remoteness, year);
    const cell = rows.find((r) => r.counterparty_group === NO_OTHER);
    return percent(cell ? cell.hospitalisations : 0, sum(rows, 'hospitalisations') || null);
  };
  const april = (group) => data.baseline.find((r) => r.road_user_group === group && r.month_name === 'April') || null;
  const aprilChange = (group) => { const r = april(group); return r ? change(r.value_2020, r.value_2019) : null; };
  const deaths = (group) => { const r = data.deaths.find((x) => x.road_user_group === group); return r ? r.deaths : null; };

  return {
    derivedRow, groupHosp, allOrNull, knownAge, knownAgeGroup, counterpartyShare,
    remoteRows, remoteShare, aprilChange, deaths,
    vulnerableHosp: (year) => allOrNull(VULNERABLE.map((g) => groupHosp(g, year))),
    stateRows: (year) => data.state.filter((r) => r.calendar_year === year)
  };
}

/**
 * Calculate every statistic from already-loaded rows.
 * @param {Record<string, object[]>} data  keys from STAT_DATA_KEYS
 * @returns {Map<string, object>}
 */
export function computeStatsFromRows(data) {
  const missing = STAT_DATA_KEYS.filter((key) => !Array.isArray(data[key]));
  if (missing.length) throw new Error(`Statistics need these data files: ${missing.join(', ')}.`);

  const c = buildContext(data);
  const out = new Map();
  const add = (id, label, value, meta) => {
    const usable = typeof value === 'string' || Number.isFinite(value);
    out.set(id, { id, label, value: usable ? value : null, note: '', ...meta });
  };

  const d0 = c.derivedRow(BASE_YEAR);
  const d1 = c.derivedRow(FOCUS_YEAR);
  const years = data.derived.map((r) => r.calendar_year);
  const peakHosp = maxBy(data.derived, 'hospitalisations');
  const peakRate = maxBy(data.derived, 'rate_per_100k');

  /* national totals and rates */
  add('latest_year', 'Latest year in the data', Math.max(...years),
    { unit: 'year', format: 'year', source: SRC_HI });
  add('hosp_2011', 'Hospitalisations in 2011', d0?.hospitalisations,
    { unit: 'people', format: 'integer', source: SRC_HI });
  add('hosp_2021', 'Hospitalisations in 2021', d1?.hospitalisations,
    { unit: 'people', format: 'integer', source: SRC_HI });
  add('hosp_change_pct_2011_2021', 'Change in hospitalisations, 2011 to 2021',
    change(d1?.hospitalisations, d0?.hospitalisations),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI });
  add('hosp_peak_value', 'Highest yearly hospitalisations', peakHosp?.hospitalisations,
    { unit: 'people', format: 'integer', source: SRC_HI });
  add('hosp_peak_year', 'Year of highest hospitalisations', peakHosp?.calendar_year,
    { unit: 'year', format: 'year', source: SRC_HI });
  add('deaths_2021', 'People killed on roads in 2021', c.deaths('All road users'),
    { unit: 'people', format: 'integer', source: SRC_DEATHS });
  add('rate_2011', 'Crude rate per 100,000 in 2011', d0?.rate_per_100k,
    { unit: 'per 100,000', format: 'rate1', decimals: 1, source: SRC_RATE });
  add('rate_2021', 'Crude rate per 100,000 in 2021', d1?.rate_per_100k,
    { unit: 'per 100,000', format: 'rate1', decimals: 1, source: SRC_RATE });
  add('rate_change_pct', 'Change in the crude rate, 2011 to 2021', change(d1?.rate_per_100k, d0?.rate_per_100k),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_RATE });
  add('rate_peak_value', 'Highest crude rate', peakRate?.rate_per_100k,
    { unit: 'per 100,000', format: 'rate1', decimals: 1, source: SRC_RATE });
  add('rate_peak_year', 'Year of highest crude rate', peakRate?.calendar_year,
    { unit: 'year', format: 'year', source: SRC_RATE });
  add('population_change_pct', 'Change in population, 2011 to 2021', change(d1?.population, d0?.population),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_RATE });
  add('hosp_per_death_2021', 'Hospitalised for every person killed, 2021',
    ratio(d1?.hospitalisations, c.deaths('All road users')),
    {
      unit: 'to 1', format: 'ratio0', decimals: 1, source: `${SRC_HI}; ${SRC_DEATHS}`,
      note: 'Hospitalisations and deaths come from different sources and definitions, so this is a guide.'
    });

  /* vulnerable road users: pedestrians, motorcyclists, cyclists (this project's definition) */
  const vuln2021 = c.vulnerableHosp(FOCUS_YEAR);
  const vulnDeaths = c.allOrNull(VULNERABLE.map((g) => c.deaths(g)));
  add('vulnerable_hosp_2021', 'Vulnerable road users hospitalised, 2021', vuln2021,
    { unit: 'people', format: 'integer', source: SRC_HI });
  add('vulnerable_hosp_share_2021', 'Share of hospitalisations: vulnerable road users, 2021',
    percent(vuln2021, d1?.hospitalisations),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI });
  add('vulnerable_hosp_share_2011', 'Share of hospitalisations: vulnerable road users, 2011',
    percent(c.vulnerableHosp(BASE_YEAR), d0?.hospitalisations),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI });
  add('vulnerable_deaths_2021', 'Vulnerable road users killed, 2021', vulnDeaths,
    { unit: 'people', format: 'integer', source: SRC_DEATHS });
  add('vulnerable_deaths_share_2021', 'Share of deaths: vulnerable road users, 2021',
    percent(vulnDeaths, c.deaths('All road users')),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_DEATHS });

  /* change since 2011 by road user group (counts, not risk) */
  [
    ['cyclists_change_pct', 'Cyclists'],
    ['pedestrians_change_pct', 'Pedestrians'],
    ['motorcyclists_change_pct', 'Motorcyclists'],
    ['car_occupants_change_pct', 'Car occupants']
  ].forEach(([id, group]) => {
    add(id, `Change in ${group.toLowerCase()} hospitalised, 2011 to 2021`,
      change(c.groupHosp(group, FOCUS_YEAR), c.groupHosp(group, BASE_YEAR)),
      { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI });
  });

  /* ageing: shares use the seven known age bands as the denominator (decision C4) */
  const older = (rows) => sum(rows.filter((r) => OLDER_BANDS.includes(r.age_group)), 'hospitalisations');
  const known = (rows) => sum(rows, 'hospitalisations');
  const age0 = c.knownAge(BASE_YEAR);
  const age1 = c.knownAge(FOCUS_YEAR);
  add('age65plus_2011', 'Hospitalised aged 65 and over, 2011', older(age0),
    { unit: 'people', format: 'integer', source: SRC_HI });
  add('age65plus_2021', 'Hospitalised aged 65 and over, 2021', older(age1),
    { unit: 'people', format: 'integer', source: SRC_HI });
  add('age65plus_share_2011', 'Share of cases aged 65 and over, 2011', percent(older(age0), known(age0)),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI, note: 'Share of cases with a known age.' });
  add('age65plus_share_2021', 'Share of cases aged 65 and over, 2021', percent(older(age1), known(age1)),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI, note: 'Share of cases with a known age.' });
  const cyc0 = c.knownAgeGroup('Cyclists', BASE_YEAR);
  const cyc1 = c.knownAgeGroup('Cyclists', FOCUS_YEAR);
  add('cyclists65plus_2011', 'Cyclists aged 65 and over hospitalised, 2011', older(cyc0),
    { unit: 'people', format: 'integer', source: SRC_HI });
  add('cyclists65plus_2021', 'Cyclists aged 65 and over hospitalised, 2021', older(cyc1),
    { unit: 'people', format: 'integer', source: SRC_HI });
  add('cyclists65plus_share_2011', 'Share of cyclist cases aged 65 and over, 2011', percent(older(cyc0), known(cyc0)),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI });
  add('cyclists65plus_share_2021', 'Share of cyclist cases aged 65 and over, 2021', percent(older(cyc1), known(cyc1)),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI });

  /* how people get hurt (counterparty is not fault) */
  add('noother_share_cyclists_2021', 'Cyclists: share with no other vehicle, person or object, 2021',
    c.counterpartyShare('Cyclists', NO_OTHER, FOCUS_YEAR),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI });
  add('noother_share_motorcyclists_2021', 'Motorcyclists: share with no other vehicle, person or object, 2021',
    c.counterpartyShare('Motorcyclists', NO_OTHER, FOCUS_YEAR),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI });
  add('car_share_pedestrians_2021', 'Pedestrians: share hurt in a crash with a car, pick-up truck or van, 2021',
    c.counterpartyShare('Pedestrians', CAR_VS_PED, FOCUS_YEAR),
    { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI });

  /* April 2020 against April 2019 (the data cannot show why) */
  [
    ['apr2020_change_all_pct', 'All road users'],
    ['apr2020_change_pedestrians_pct', 'Pedestrians'],
    ['apr2020_change_cyclists_pct', 'Cyclists']
  ].forEach(([id, group]) => {
    add(id, `April 2020 compared with April 2019: ${group.toLowerCase()}`, c.aprilChange(group),
      { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI });
  });

  /* car occupants: no other vehicle, by where the person lives (residence, not crash location) */
  [
    ['majorcities_noother_share_car_2021', 'Major Cities'],
    ['regional_noother_share_car_2021', 'Regional'],
    ['remote_noother_share_car_2021', 'Remote']
  ].forEach(([id, remoteness]) => {
    add(id, `Car occupants living in ${remoteness}: share with no other vehicle, 2021`,
      c.remoteShare(remoteness, FOCUS_YEAR),
      { unit: '%', format: 'decimal1', decimals: 1, source: SRC_HI, note: 'Where people live, not where the crash happened.' });
  });
  add('remote_car_cases_2021', 'Car occupants living in Remote areas, hospitalised 2021',
    sum(c.remoteRows('Remote', FOCUS_YEAR), 'hospitalisations'),
    { unit: 'people', format: 'integer', source: SRC_HI, note: 'Few cases: read the share with care.' });

  /* states and territories: highest and lowest crude rate for every year (the slider year) */
  for (const year of [...new Set(data.state.map((r) => r.calendar_year))].sort((a, b) => a - b)) {
    const rated = c.stateRows(year).filter((r) => r.rate_per_100k !== null);
    if (!rated.length) continue;
    const high = maxBy(rated, 'rate_per_100k');
    const low = minBy(rated, 'rate_per_100k');
    const meta = { source: SRC_RATE, note: 'Crude rate; read the series-break note for Victoria and New South Wales.' };
    add(`state_highest_rate_${year}`, `Crude rate of the highest-rate state or territory, ${year}`, high.rate_per_100k,
      { ...meta, unit: 'per 100,000', format: 'rate1', decimals: 1 });
    add(`state_highest_rate_${year}_name`, `Name of the highest-rate state or territory, ${year}`, high.state_name,
      { ...meta, unit: 'text', format: 'text' });
    add(`state_highest_rate_${year}_code`, `Code of the highest-rate state or territory, ${year}`, high.state_code,
      { ...meta, unit: 'text', format: 'text' });
    add(`state_lowest_rate_${year}`, `Crude rate of the lowest-rate state or territory, ${year}`, low.rate_per_100k,
      { ...meta, unit: 'per 100,000', format: 'rate1', decimals: 1 });
    add(`state_lowest_rate_${year}_name`, `Name of the lowest-rate state or territory, ${year}`, low.state_name,
      { ...meta, unit: 'text', format: 'text' });
    add(`state_lowest_rate_${year}_code`, `Code of the lowest-rate state or territory, ${year}`, low.state_code,
      { ...meta, unit: 'text', format: 'text' });
  }
  return out;
}

/* ---------- loading and cache ---------- */
let statsPromise = null;
let statsCache = null;

/** Load the CSVs once and calculate every statistic. Safe to call from many pages and modules. */
export function computeStats() {
  if (!statsPromise) {
    statsPromise = Promise.all(STAT_DATA_KEYS.map((key) => loadCsv(key)))
      .then((tables) => {
        statsCache = computeStatsFromRows(Object.fromEntries(STAT_DATA_KEYS.map((key, i) => [key, tables[i]])));
        return statsCache;
      })
      .catch((error) => { statsPromise = null; throw error; });
  }
  return statsPromise;
}

/** A stat from the cache. Call after computeStats() has resolved; logs and returns null if absent. */
export function getStat(id) {
  const stat = statsCache ? statsCache.get(id) : null;
  if (!stat) console.error(`Unknown or not-yet-loaded stat: "${id}"`);
  return stat || null;
}

/** Display string for a stat, with an optional format override. Uncomputable -> "n/a". */
export function formatStat(id, format) {
  const stat = getStat(id);
  if (!stat) return 'n/a';
  if (stat.value === null) {
    console.warn(`Stat "${id}" could not be calculated.`);
    return 'n/a';
  }
  const name = format || stat.format;
  const formatter = FORMATTERS[name];
  if (!formatter) {
    console.error(`Unknown data-format "${name}" for stat "${id}".`);
    return String(stat.value);
  }
  return formatter(stat.value);
}

/**
 * Fill every <span data-stat="ID" data-format="FORMAT"> under root. data-format is optional
 * (each stat has a default). If the data cannot be loaded, the tokens say "n/a".
 * @returns {Promise<number>} how many tokens were filled
 */
export async function applyStatTokens(root = document) {
  const tokens = [...root.querySelectorAll('[data-stat]')];
  if (!tokens.length) return 0;
  try {
    await computeStats();
  } catch (error) {
    console.error('Statistics could not be loaded.', error);
    tokens.forEach((token) => { token.textContent = 'n/a'; });
    return 0;
  }
  tokens.forEach((token) => {
    token.textContent = formatStat(token.dataset.stat, token.dataset.format);
  });
  return tokens.length;
}

/**
 * Compare each stat with its expected value from expected.js (rounded to the stat's own decimals).
 * @param {Map<string, object>} stats
 * @param {Record<string, number|string>} expectedById  EXPECTED_STATS from utils/expected.js
 * @returns {{id: string, label: string, value: any, expected: any, status: 'pass'|'fail'|'unchecked'}[]}
 */
export function checkStats(stats, expectedById = {}) {
  return [...stats.values()].map((stat) => {
    const { id, label, value, decimals = 0 } = stat;
    const expected = expectedById[id];
    let status = 'unchecked';
    if (expected !== undefined) {
      if (value === null) status = 'fail';
      else if (typeof expected === 'string') status = value === expected ? 'pass' : 'fail';
      else status = Number(value.toFixed(decimals)) === expected ? 'pass' : 'fail';
    }
    return { id, label, value, expected, status };
  });
}

/**
 * utils/validate.js
 * Load-time data invariants (coding-plan §5.6). Pure: takes already-loaded rows and returns a
 * report; it never touches the DOM, so it can run in a test. stats-check.html renders the report.
 *
 *   validateData(rowsByFile) -> [{ id, group, description, status, expected, actual, detail }]
 *   summariseReport(results) -> { total, passed, failed, skipped }
 *   logReport(results)       -> console.table (development only)
 *
 * status is 'pass', 'fail' or 'skip' (the file the check needs was not loaded).
 * The state-to-national gap (480 in 2011, 470 in 2021) is EXPECTED: those people had no recorded
 * state of residence. It is checked as a fixed difference, not treated as an error. Expected
 * values (matrix, totals, gaps, deaths) live in expected.js, next to the stat expectations.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §5.6 and Appendix D;
 * reviewed by K
 */
import {
  AGE_GROUPS, ALL_ROAD_USERS, BASE_YEAR, COUNTERPARTY_GROUPS, FOCUS_YEAR,
  REMOTENESS, ROAD_USER_GROUPS, STATES
} from './constants.js';
import { DEATHS_EXPECTED, MATRIX_2021, STATE_GAP, TOTAL_2021 } from './expected.js';
import { SCHEMAS } from './load-data.js';

const FIVE_GROUPS = ROAD_USER_GROUPS.map((g) => g.label);
const RATE_TOLERANCE = 0.05;      // rates are stored to many decimals; allow for rounding only
const SHARE_TOLERANCE = 0.01;
const UNKNOWN_AGE = 'Unknown';

/* ---------- helpers ---------- */
function make(id, group, description, status, expected = '', actual = '', detail = '') {
  return { id, group, description, status, expected, actual, detail };
}

/** Sum a field by year into a Map(year -> total). */
function sumByYear(rows, field = 'hospitalisations', keep = () => true) {
  const totals = new Map();
  for (const row of rows) {
    if (keep(row)) totals.set(row.calendar_year, (totals.get(row.calendar_year) || 0) + (row[field] ?? 0));
  }
  return totals;
}

/** Years where two Map(year -> total) disagree, as readable strings. Empty means they agree. */
function yearMismatches(actual, expected) {
  return [...expected.keys()].sort((a, b) => a - b)
    .filter((year) => (actual.get(year) || 0) !== expected.get(year))
    .map((year) => `${year}: ${actual.get(year) || 0} instead of ${expected.get(year)}`);
}

const distinct = (rows, field) => [...new Set(rows.map((row) => row[field]))];
const unexpected = (rows, field, allowed) => distinct(rows, field).filter((value) => !allowed.includes(value));

/**
 * Run every invariant that the loaded files allow.
 * @param {Record<string, object[]>} rowsByFile  keys as in constants FILES (e.g. derived, state)
 * @returns {object[]} one result per invariant
 */
export function validateData(rowsByFile) {
  const rows = rowsByFile;
  const out = [];
  const need = (keys) => keys.filter((key) => !rows[key]);

  /** Register a check that needs some files; skipped (not failed) if they are missing. */
  const check = (id, group, description, keys, run) => {
    const absent = need(keys);
    if (absent.length) {
      out.push(make(id, group, description, 'skip', '', '', `Needs ${absent.join(', ')}, which did not load.`));
      return;
    }
    const { pass, expected, actual, detail } = run();
    out.push(make(id, group, description, pass ? 'pass' : 'fail', expected, actual, detail));
  };
  const sameList = (list) => (list.length === 0 ? '' : list.join('; '));

  /* 1. Row counts */
  for (const [key, schema] of Object.entries(SCHEMAS)) {
    check(`rows_${key}`, 'Row counts', `${key} has ${schema.expectedRows} rows`, [key], () => ({
      pass: rows[key].length === schema.expectedRows,
      expected: schema.expectedRows,
      actual: rows[key].length
    }));
  }

  /* 2. Category strings are exactly the agreed strings (coding-plan §5.4) */
  const categoryCheck = (id, description, key, field, allowed) => check(id, 'Category strings', description, [key], () => {
    const bad = unexpected(rows[key], field, allowed);
    return { pass: bad.length === 0, expected: 'only agreed values', actual: bad.length ? bad.join(', ') : 'all agreed' };
  });
  categoryCheck('cat_roadUserGroup', 'Road user groups in the year file', 'roadUserGroup', 'road_user_group', FIVE_GROUPS);
  categoryCheck('cat_ageRoadUser_group', 'Road user groups in the age file', 'ageRoadUser', 'road_user_group', FIVE_GROUPS);
  categoryCheck('cat_counterparty_group', 'Road user groups in the counterparty file', 'counterparty', 'road_user_group', FIVE_GROUPS);
  categoryCheck('cat_baseline_group', 'Road user groups in the 2020 baseline file', 'baseline', 'road_user_group',
    [...FIVE_GROUPS, ALL_ROAD_USERS.label]);
  categoryCheck('cat_counterparty', 'Counterparty groups in the counterparty file', 'counterparty', 'counterparty_group', COUNTERPARTY_GROUPS);
  categoryCheck('cat_car_counterparty', 'Counterparty groups in the car occupants file', 'carRemoteness', 'counterparty_group', COUNTERPARTY_GROUPS);
  categoryCheck('cat_remoteness', 'Remoteness areas', 'carRemoteness', 'remoteness', REMOTENESS);
  categoryCheck('cat_age', 'Age groups in the age file', 'age', 'age_group', [...AGE_GROUPS, UNKNOWN_AGE]);
  categoryCheck('cat_age_group', 'Age groups in the age by road user file', 'ageRoadUser', 'age_group', [...AGE_GROUPS, UNKNOWN_AGE]);
  check('cat_states', 'Category strings', 'State codes and names match the tile map list', ['state'], () => {
    const wanted = new Map(STATES.map((s) => [s.code, s.name]));
    const bad = rows.state.filter((r) => wanted.get(r.state_code) !== r.state_name)
      .map((r) => `${r.state_code}=${r.state_name}`);
    const codes = distinct(rows.state, 'state_code');
    return {
      pass: bad.length === 0 && codes.length === wanted.size,
      expected: `${wanted.size} states, names as listed`,
      actual: `${codes.length} states${bad.length ? `; bad: ${[...new Set(bad)].join(', ')}` : ''}`
    };
  });

  /* 3. Structure */
  for (const [key, label] of [['age', 'age file'], ['ageRoadUser', 'age by road user file']]) {
    check(`unknown_${key}`, 'Structure', `Exactly one Unknown age row in the ${label}`, [key], () => {
      const count = rows[key].filter((r) => r.age_group === UNKNOWN_AGE).length;
      return { pass: count === 1, expected: 1, actual: count };
    });
  }
  check('baseline_all_rows', 'Structure', 'Baseline file has 12 "All road users" rows and 60 group rows', ['baseline'], () => {
    const all = rows.baseline.filter((r) => r.road_user_group === ALL_ROAD_USERS.label).length;
    return { pass: all === 12 && rows.baseline.length - all === 60, expected: '12 + 60', actual: `${all} + ${rows.baseline.length - all}` };
  });

  /* 4. Totals agree across files (per year, against the national file) */
  const national = () => sumByYear(rows.derived);
  const totalsCheck = (id, description, key, keep) => check(id, 'Totals', description, ['derived', key], () => {
    const bad = yearMismatches(sumByYear(rows[key], 'hospitalisations', keep), national());
    return { pass: bad.length === 0, expected: 'equal in all 11 years', actual: bad.length ? sameList(bad) : 'equal in all years' };
  });
  totalsCheck('sum_roadUserGroup', 'The five road user groups add up to the national total, every year', 'roadUserGroup');
  totalsCheck('sum_age', 'Age groups (including Unknown) add up to the national total, every year', 'age');
  totalsCheck('sum_ageRoadUser', 'Age by road user adds up to the national total, every year', 'ageRoadUser');
  totalsCheck('sum_counterparty', 'Counterparty groups add up to the national total, every year', 'counterparty');
  check('sum_car_remoteness', 'Totals', 'Car occupants by remoteness add up to the car occupants total, every year',
    ['roadUserGroup', 'carRemoteness'], () => {
      const cars = sumByYear(rows.roadUserGroup, 'hospitalisations', (r) => r.road_user_group === 'Car occupants');
      const bad = yearMismatches(sumByYear(rows.carRemoteness), cars);
      return { pass: bad.length === 0, expected: 'equal in all 11 years', actual: bad.length ? sameList(bad) : 'equal in all years' };
    });
  check('sum_baseline_all', 'Totals', 'In 2019 and 2020 the five groups add up to "All road users", every month', ['baseline'], () => {
    const bad = [];
    for (const month of distinct(rows.baseline, 'month_num')) {
      const monthRows = rows.baseline.filter((r) => r.month_num === month);
      const all = monthRows.find((r) => r.road_user_group === ALL_ROAD_USERS.label);
      for (const field of ['value_2019', 'value_2020']) {
        const parts = monthRows.filter((r) => r.road_user_group !== ALL_ROAD_USERS.label)
          .reduce((t, r) => t + r[field], 0);
        if (!all || parts !== all[field]) bad.push(`month ${month} ${field}`);
      }
    }
    return { pass: bad.length === 0, expected: 'equal in all months', actual: bad.length ? sameList(bad) : 'equal in all months' };
  });

  /* 5. The 2021 counterparty matrix equals Appendix D */
  check('matrix_2021', 'Totals', '2021 counterparty matrix equals coding-plan Appendix D (30 cells)', ['counterparty'], () => {
    const bad = [];
    for (const [group, cells] of Object.entries(MATRIX_2021)) {
      for (const [counterparty, expected] of Object.entries(cells)) {
        const found = rows.counterparty.find((r) => r.calendar_year === FOCUS_YEAR
          && r.road_user_group === group && r.counterparty_group === counterparty);
        const actual = found ? found.hospitalisations : 0;
        if (actual !== expected) bad.push(`${group} / ${counterparty}: ${actual} instead of ${expected}`);
      }
    }
    return { pass: bad.length === 0, expected: '30 cells equal', actual: bad.length ? sameList(bad) : '30 cells equal' };
  });
  check('total_2021', 'Totals', `2021 counterparty cells add up to ${TOTAL_2021.toLocaleString('en-AU')}`, ['counterparty'], () => {
    const total = sumByYear(rows.counterparty).get(FOCUS_YEAR);
    return { pass: total === TOTAL_2021, expected: TOTAL_2021, actual: total };
  });
  for (const [key, label] of [['roadUserLookup', 'Road user lookup'], ['counterpartyLookup', 'Counterparty lookup']]) {
    check(`lookup_${key}`, 'Totals', `${label} 2021 counts add up to ${TOTAL_2021.toLocaleString('en-AU')}`, [key], () => {
      const total = rows[key].reduce((t, r) => t + r['2021_hospitalisations'], 0);
      return { pass: total === TOTAL_2021, expected: TOTAL_2021, actual: total };
    });
  }

  /* 6. Expected state-to-national gap (people with no recorded state of residence) */
  for (const [year, gap] of Object.entries(STATE_GAP)) {
    check(`state_gap_${year}`, 'Expected gaps', `States add up to ${gap} fewer than the national total in ${year} (no recorded residence: expected, not an error)`,
      ['derived', 'state'], () => {
        const y = Number(year);
        const states = rows.state.filter((r) => r.calendar_year === y).reduce((t, r) => t + (r.hospitalisations ?? 0), 0);
        const nat = national().get(y);
        return { pass: nat - states === gap, expected: gap, actual: nat - states };
      });
  }

  /* 7. Calculated columns agree with the counts they come from */
  check('rate_national', 'Calculated columns', 'National rate = hospitalisations / population x 100,000', ['derived'], () => {
    const bad = rows.derived.filter((r) => Math.abs(r.rate_per_100k - (r.hospitalisations / r.population) * 1e5) > RATE_TOLERANCE)
      .map((r) => r.calendar_year);
    return { pass: bad.length === 0, expected: `within ${RATE_TOLERANCE}`, actual: bad.length ? `years ${bad.join(', ')}` : 'all years agree' };
  });
  check('rate_state', 'Calculated columns', 'State rate = hospitalisations / population x 100,000', ['state'], () => {
    const bad = rows.state.filter((r) => r.rate_per_100k !== null
      && Math.abs(r.rate_per_100k - (r.hospitalisations / r.population) * 1e5) > RATE_TOLERANCE)
      .map((r) => `${r.state_code} ${r.calendar_year}`);
    return { pass: bad.length === 0, expected: `within ${RATE_TOLERANCE}`, actual: bad.length ? sameList(bad) : 'all rows agree' };
  });
  check('share_counterparty', 'Calculated columns', 'Counterparty share column matches the counts', ['counterparty'], () => {
    const totals = new Map();
    for (const r of rows.counterparty) {
      const key = `${r.calendar_year}|${r.road_user_group}`;
      totals.set(key, (totals.get(key) || 0) + r.hospitalisations);
    }
    const bad = rows.counterparty.filter((r) => {
      const total = totals.get(`${r.calendar_year}|${r.road_user_group}`);
      return Math.abs(r.share_within_road_user_group_pct - (r.hospitalisations / total) * 100) > SHARE_TOLERANCE;
    }).length;
    return { pass: bad === 0, expected: `within ${SHARE_TOLERANCE}`, actual: bad ? `${bad} rows differ` : 'all rows agree' };
  });

  /* 8. Road deaths (context only) */
  check('deaths_vulnerable', 'Deaths', `Pedestrians, motorcyclists and cyclists killed add up to ${DEATHS_EXPECTED.vulnerable} of ${DEATHS_EXPECTED.total}`, ['deaths'], () => {
    const by = (g) => rows.deaths.find((r) => r.road_user_group === g)?.deaths ?? null;
    const vulnerable = ['Pedestrians', 'Motorcyclists', 'Cyclists'].reduce((t, g) => t + (by(g) ?? 0), 0);
    const all = by(ALL_ROAD_USERS.label);
    return {
      pass: vulnerable === DEATHS_EXPECTED.vulnerable && all === DEATHS_EXPECTED.total,
      expected: `${DEATHS_EXPECTED.vulnerable} of ${DEATHS_EXPECTED.total}`,
      actual: `${vulnerable} of ${all}`
    };
  });

  /* 9. The story's claims must still hold (Chapter 1: "Population growth explains most of the
     rise in the count"). True while the rate rose far less than the count did; the QA page
     flags the sentence if a future export changes that. */
  check('story_population_growth', 'Story claims',
    'Population growth explains most of the rise in hospitalisations: the rate change is less than half the count change', ['derived'], () => {
      const first = rows.derived.find((r) => r.calendar_year === BASE_YEAR);
      const last = rows.derived.find((r) => r.calendar_year === FOCUS_YEAR);
      if (!first || !last) {
        return { pass: false, expected: `rows for ${BASE_YEAR} and ${FOCUS_YEAR}`, actual: 'missing year rows' };
      }
      const countChange = (last.hospitalisations / first.hospitalisations - 1) * 100;
      const rateChange = (last.rate_per_100k / first.rate_per_100k - 1) * 100;
      return {
        pass: rateChange < countChange / 2,
        expected: `rate change < half of count change (${countChange.toFixed(1)}%)`,
        actual: `count ${countChange.toFixed(1)}%, rate ${rateChange.toFixed(1)}%`
      };
    });

  return out;
}

/** Counts for the summary line. */
export function summariseReport(results) {
  const count = (status) => results.filter((r) => r.status === status).length;
  return { total: results.length, passed: count('pass'), failed: count('fail'), skipped: count('skip') };
}

/** Development aid: one console table of the report. */
export function logReport(results) {
  console.table(results.map(({ group, description, status, expected, actual }) =>
    ({ group, description, status, expected, actual })));
}

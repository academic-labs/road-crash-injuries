/**
 * utils/load-data.js
 * Loads and validates the processed CSVs. Explicit schema per file (no d3.autoType).
 *   loadCsv(key)      -> Promise of typed rows (cached)
 *   loadAll(keys)     -> Promise of { key: rows }
 *   DataError         -> thrown with the file and column named; chart cards show it
 * Rules (coding-plan §5.1): required columns must exist; row count > 0; numeric cells must be
 * numbers; empty cell -> null; category strings are checked later by validate.js.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §5.1-5.2;
 * reviewed by K
 */
import * as d3 from './d3.js';
import { DATA_DIR, FILES } from './constants.js';

export class DataError extends Error {
  /** @param {string} message @param {{file?: string, column?: string}} [details] */
  constructor(message, { file = '', column = '' } = {}) {
    super(message);
    this.name = 'DataError';
    this.file = file;
    this.column = column;
  }
}

const NUM = 'num';
const STR = 'str';

/**
 * Column types per file, copied from coding-plan §5.2. expectedRows feeds validate.js.
 * alias renames a source column once, here, so no other module sees the old name.
 *
 * If a header ever changes, the loader throws a DataError naming the missing column.
 */
export const SCHEMAS = {
  derived: {
    expectedRows: 11,
    columns: {
      calendar_year: NUM, hospitalisations: NUM, bed_days: NUM, prev_year_hosp: NUM,
      yoy_change_hosp: NUM, yoy_change_pct_hosp: NUM, prev_year_bed_days: NUM,
      yoy_change_bed_days: NUM, yoy_change_pct_bed_days: NUM, baseline_2011: NUM,
      index_2011: NUM, bed_days_per_case: NUM, population: NUM, rate_per_100k: NUM
    }
  },
  roadUserGroup: {
    expectedRows: 55,
    columns: {
      road_user_group: STR, hospitalisations: NUM, bed_days: NUM, calendar_year: NUM,
      annual_total: NUM, road_user_group_share_pct: NUM, road_user_group_baseline_2011: NUM,
      index_2011: NUM
    }
  },
  age: {
    expectedRows: 78,
    columns: {
      calendar_year: NUM, age_group: STR, age_order: NUM, hospitalisations: NUM,
      bed_days: NUM, annual_total: NUM, age_share_pct: NUM
    }
  },
  ageRoadUser: {
    expectedRows: 386,
    columns: {
      calendar_year: NUM, age_group: STR, road_user_group: STR, hospitalisations: NUM,
      bed_days: NUM, road_user_year_total: NUM, share_within_road_user_group_pct: NUM
    }
  },
  baseline: {
    expectedRows: 72,
    columns: {
      month_name: STR, month_num: NUM, road_user_group: STR, baseline_mean: NUM,
      baseline_min: NUM, baseline_max: NUM, value_2019: NUM, value_2020: NUM,
      change_2020_vs_2019_pct: NUM
    }
  },
  counterparty: {
    expectedRows: 308,
    columns: {
      calendar_year: NUM, road_user_group: STR, counterparty_group: STR, hospitalisations: NUM,
      bed_days: NUM, road_user_year_total: NUM, share_within_road_user_group_pct: NUM
    }
  },
  carRemoteness: {
    expectedRows: 264,
    columns: {
      calendar_year: NUM, remoteness: STR, counterparty_group: STR, hospitalisations: NUM,
      bed_days: NUM, remoteness_total: NUM, share_within_remoteness_pct: NUM
    }
  },
  state: {
    expectedRows: 88,
    // The state file calls hospitalisations "cases"; every other file says hospitalisations.
    alias: { cases: 'hospitalisations' },
    columns: {
      state_code: STR, state_name: STR, calendar_year: NUM, cases: NUM, bed_days: NUM,
      population: NUM, series_break_flag: NUM, is_break_year: NUM, series_break_note: STR,
      rate_per_100k: NUM
    }
  },
  deaths: {
    expectedRows: 4,
    columns: { year: NUM, road_user_group: STR, deaths: NUM, source: STR, note: STR }
  },
  // Table views, downloads and the glossary
  detail: {
    expectedRows: 996,
    columns: {
      calendar_year: NUM, road_user: STR, counterparty: STR, hospitalisations: NUM,
      bed_days: NUM, road_user_year_total: NUM, share_within_road_user_pct: NUM
    }
  },
  monthlyRoadUser: {
    expectedRows: 1580,
    columns: {
      calendar_year: NUM, month: STR, road_user: STR, month_num: NUM, year_month: NUM,
      hospitalisations: NUM, bed_days: NUM, monthly_total: NUM, monthly_road_user_share_pct: NUM
    }
  },
  remoteness: {
    expectedRows: 44,
    columns: {
      calendar_year: NUM, ABS_remoteness_area: STR, hospitalisations: NUM, bed_days: NUM,
      annual_total: NUM, remoteness_share_pct: NUM
    }
  },
  // No year column: the rows pool 2011-2021 (they sum to 410,884, the 11-year total)
  sex: {
    expectedRows: 31,
    columns: {
      sex: STR, road_user: STR, hospitalisations: NUM, bed_days: NUM, road_user_total: NUM,
      sex_share_within_road_user_pct: NUM
    }
  },
  age65Plus: {
    expectedRows: 11,
    columns: { calendar_year: NUM, hospitalisations_65_plus: NUM, bed_days_65_plus: NUM }
  },
  // The column name starts with a digit, so read it as row['2021_hospitalisations']
  roadUserLookup: {
    expectedRows: 12,
    columns: { road_user: STR, road_user_group: STR, '2021_hospitalisations': NUM }
  },
  counterpartyLookup: {
    expectedRows: 10,
    columns: { counterparty: STR, counterparty_group: STR, '2021_hospitalisations': NUM }
  }
};

const cache = new Map();

/** Strip a UTF-8 byte order mark that some exporters add (it would corrupt the first header). */
function stripBom(text) {
  return text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
}

function parseCell(raw, type, file, column, rowNumber) {
  const text = raw === undefined ? '' : String(raw).trim();
  if (text === '') return null;                       // empty cell = missing, shown as a dash
  if (type === STR) return text;
  const value = Number(text);
  if (!Number.isFinite(value)) {
    throw new DataError(
      `"${text}" in column "${column}" (row ${rowNumber}) of ${file} is not a number.`,
      { file, column }
    );
  }
  return value;
}

async function fetchAndParse(key) {
  const schema = SCHEMAS[key];
  const file = FILES[key];
  if (!schema || !file) throw new DataError(`Unknown data file key "${key}".`, { file: String(key) });

  let response;
  try {
    response = await fetch(DATA_DIR + file);
  } catch (error) {
    // fetch() rejects on file:// pages and on network failures
    throw new DataError(
      `Could not load ${file}. Open the site from a local server, not from a file.`,
      { file }
    );
  }
  if (!response.ok) {
    throw new DataError(`Could not load ${file} (HTTP ${response.status}).`, { file });
  }

  const parsed = d3.csvParse(stripBom(await response.text()));
  const headers = parsed.columns.map((name) => name.trim());
  for (const column of Object.keys(schema.columns)) {
    if (!headers.includes(column)) {
      throw new DataError(`${file} is missing the column "${column}".`, { file, column });
    }
  }
  if (parsed.length === 0) throw new DataError(`${file} has no rows.`, { file });

  const alias = schema.alias || {};
  return parsed.map((raw, index) => {
    const row = {};
    for (const [column, type] of Object.entries(schema.columns)) {
      row[alias[column] || column] = parseCell(raw[column], type, file, column, index + 2);
    }
    return row;
  });
}

/** Typed rows for one file. Cached; a failed load is not cached, so a retry can succeed. */
export function loadCsv(key) {
  if (!cache.has(key)) {
    cache.set(key, fetchAndParse(key).catch((error) => {
      cache.delete(key);
      throw error;
    }));
  }
  return cache.get(key);
}

/** Load several files at once: loadAll(['derived', 'state']) -> { derived: [...], state: [...] }. */
export async function loadAll(keys) {
  const results = await Promise.all(keys.map((key) => loadCsv(key)));
  return Object.fromEntries(keys.map((key, i) => [key, results[i]]));
}

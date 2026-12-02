/**
 * utils/constants.js
 * Shared constants. Category strings must match coding-plan.md §5.4 exactly (the CSVs use them).
 * Colours live in styles.css as CSS variables; this file only names them and reads them lazily.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §5.4, §5.5, §6, §7;
 * reviewed by K
 */

export const DATA_DIR = 'assets/data/processed/';   // relative on purpose: GitHub Pages project path

/** Shared source citations: one wording for stats.js and every chapter page. */
export const SRC_HI = 'Bureau of Infrastructure and Transport Research Economics, Hospitalised Injury (September 2023)';
export const SRC_RATE = `${SRC_HI}; Australian Bureau of Statistics, National, state and territory population (June estimates, March 2026 release)`;
export const SRC_DEATHS = 'Bureau of Infrastructure and Transport Research Economics, Road trauma Australia 2021, Table 1.2';

/** Logical key -> file name. load-data.js holds the schema for each key. */
export const FILES = {
  derived: 'national_by_year_derived.csv',
  roadUserGroup: 'national_by_year_road_user_group.csv',
  age: 'national_by_year_age.csv',
  ageRoadUser: 'national_by_age_road_user_group_year.csv',
  baseline: 'national_monthly_2020_baseline.csv',
  counterparty: 'national_by_road_user_counterparty_year.csv',
  carRemoteness: 'national_car_occupants_counterparty_remoteness.csv',
  state: 'state_by_year_rates.csv',
  deaths: 'external_deaths_2021.csv',
  // Table views, downloads and the glossary (coding-plan §5.3)
  detail: 'national_by_road_user_counterparty_year_detail.csv',
  monthlyRoadUser: 'national_monthly_road_user.csv',
  remoteness: 'national_by_year_remoteness.csv',
  sex: 'national_by_road_user_sex.csv',
  age65Plus: 'national_age_65_plus.csv',
  roadUserLookup: 'road_user_groups.csv',
  counterpartyLookup: 'counterparty_groups.csv'
};

/** Read a CSS custom property from :root. Call at draw time, never at import time. */
export function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/**
 * Road user groups in display order. `label` is the exact string in the data.
 * marker and dash are the non-colour encodings (colour is never the only cue).
 * 'All road users' is calculated in the browser (sum of the five), except in the baseline file.
 */
export const ROAD_USER_GROUPS = [
  { label: 'Car occupants', colorVar: '--color-car-occupants', marker: 'circle', dash: null },
  { label: 'Motorcyclists', colorVar: '--color-motorcyclists', marker: 'square', dash: '6 3' },
  { label: 'Cyclists', colorVar: '--color-cyclists', marker: 'triangle', dash: '2 3' },
  {
    label: 'Pedestrians',
    colorVar: '--color-pedestrians',
    edgeVar: '--color-pedestrians-edge',
    marker: 'diamond',
    dash: '8 3 2 3'
  },
  { label: 'Other road users', colorVar: '--color-other-road-users', marker: 'circle', dash: null }
];
export const ALL_ROAD_USERS = {
  label: 'All road users', colorVar: '--color-all-road-users', marker: null, dash: '4 4'
};

/** Chapter 2 and 3 selector (coding-plan §5.5). `group` is the data string; null = All. */
export const ROAD_USER_OPTIONS = [
  { key: 'all', label: 'Everyone', group: null },
  { key: 'car', label: 'In a car', group: 'Car occupants' },
  { key: 'motorbike', label: 'On a motorbike', group: 'Motorcyclists' },
  { key: 'bike', label: 'On a bike', group: 'Cyclists' },
  { key: 'foot', label: 'On foot', group: 'Pedestrians' }
];

/** The selector option for a key ('all', 'car', ...); falls back to Everyone. */
export function getRoadUserOption(key) {
  return ROAD_USER_OPTIONS.find((o) => o.key === key) || ROAD_USER_OPTIONS[0];
}

/** Look up a road user group's styling by its data label. */
export function getGroupStyle(label) {
  if (label === ALL_ROAD_USERS.label) return ALL_ROAD_USERS;
  return ROAD_USER_GROUPS.find((g) => g.label === label) || null;
}

/** Long category strings that more than one module matches against. Must match the CSVs exactly. */
export const NO_OTHER = 'No other vehicle, person or object';
export const CAR_VS_PED = 'Car, pick-up truck or van';

export const COUNTERPARTY_GROUPS = [
  'Car, pick-up truck or van',
  'Heavy vehicle or bus',
  'Cyclist, motorbike, pedestrian or animal',
  'Fixed or stationary object',
  'No other vehicle, person or object',
  'Other or unspecified'
];

export const REMOTENESS = ['Major Cities', 'Regional', 'Remote', 'Other or unknown'];

/** Hyphens, not en dashes: matches the exported CSVs (coding-plan §5.4). 0-7 is drawn at the top. */
export const AGE_GROUPS = ['0-7', '8-16', '17-25', '26-39', '40-64', '65-74', '75+'];

/** The two years the page text compares, and the age bands that make up "65 and over". */
export const BASE_YEAR = 2011;
export const FOCUS_YEAR = 2021;
export const OLDER_BANDS = ['65-74', '75+'];

/** State tile grid: row/col on a 4 x 4 grid (coding-plan §5.4). */
export const STATES = [
  { code: 'NT', name: 'Northern Territory', row: 0, col: 1 },
  { code: 'QLD', name: 'Queensland', row: 0, col: 2 },
  { code: 'WA', name: 'Western Australia', row: 1, col: 0 },
  { code: 'SA', name: 'South Australia', row: 1, col: 1 },
  { code: 'NSW', name: 'New South Wales', row: 1, col: 2 },
  { code: 'ACT', name: 'Australian Capital Territory', row: 1, col: 3 },
  { code: 'VIC', name: 'Victoria', row: 2, col: 2 },
  { code: 'TAS', name: 'Tasmania', row: 3, col: 2 }
];

/** Series breaks marked on time series. shortLabel is drawn on the chart; label goes in tooltips. */
export const BREAK_EVENTS = [
  {
    year: 2012,
    shortLabel: 'Victoria break',
    label: 'Series break: Victoria changed its hospital admission rules (from 2012).'
  },
  {
    year: 2017,
    shortLabel: 'NSW break',
    label: 'Series break: New South Wales changed its hospital admission rules (June 2017).'
  }
];

/** Tooltip note for a year that is a series break, or '' if it is not one. */
export function getBreakNote(year) {
  const found = BREAK_EVENTS.find((event) => event.year === year);
  return found ? found.label : '';
}

/** Chart margins in px. The top holds the y-axis title; the left holds the y tick labels. */
export const CHART_MARGIN = { top: 40, right: 24, bottom: 36, left: 56 };

export const BREAKPOINTS = { small: 480, medium: 768, wide: 1024 };
export const SANKEY_MIN_WIDTH_PX = 640;   // below this the Sankey card is replaced by C7
export const DURATION_MS = 300;

/** 0 under prefers-reduced-motion, otherwise DURATION_MS. Use for every transition. */
export function getDuration() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : DURATION_MS;
}

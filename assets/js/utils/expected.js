/**
 * utils/expected.js
 * The one registry of expected values (coding-plan §11.1 and Appendix D). Imported only by the
 * QA page path (stats-check.js -> stats.checkStats, validate.js), so visitors never download it.
 * The coding plan records the same numbers; if a data export changes them, update this file and
 * the plan together, then rerun stats-check.html.
 *
 * EXPECTED_STATS     stat id -> expected value, compared after rounding to the stat's own decimals
 * MATRIX_2021        the 30-cell 2021 counterparty matrix (absent combinations are 0)
 * TOTAL_2021         the 2021 national total every counterparty/lookup file must add up to
 * STATE_GAP          expected state-to-national gap per year (no recorded residence; not an error)
 * DEATHS_EXPECTED    vulnerable deaths and total deaths for the road deaths check
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: extracted from stats.js and validate.js;
 * reviewed by K
 */

export const EXPECTED_STATS = {
  /* national totals and rates */
  latest_year: 2021,
  hosp_2011: 34033,
  hosp_2021: 39505,
  hosp_change_pct_2011_2021: 16.1,
  hosp_peak_value: 39866,
  hosp_peak_year: 2019,
  deaths_2021: 1123,
  rate_2011: 152.3,
  rate_2021: 153.8,
  rate_change_pct: 1.0,
  rate_peak_value: 161.1,
  rate_peak_year: 2016,
  population_change_pct: 15.0,
  hosp_per_death_2021: 35.2,

  /* vulnerable road users: pedestrians, motorcyclists, cyclists (this project's definition) */
  vulnerable_hosp_2021: 19380,
  vulnerable_hosp_share_2021: 49.1,
  vulnerable_hosp_share_2011: 46.2,
  vulnerable_deaths_2021: 407,
  vulnerable_deaths_share_2021: 36.2,

  /* change since 2011 by road user group (counts, not risk) */
  cyclists_change_pct: 51.4,
  pedestrians_change_pct: -15.3,
  motorcyclists_change_pct: 17.4,
  car_occupants_change_pct: 11.1,

  /* ageing */
  age65plus_2011: 3874,
  age65plus_2021: 5476,
  age65plus_share_2011: 11.4,
  age65plus_share_2021: 13.9,
  cyclists65plus_2011: 327,
  cyclists65plus_2021: 1034,
  cyclists65plus_share_2011: 6.1,
  cyclists65plus_share_2021: 12.7,

  /* how people get hurt (counterparty is not fault) */
  noother_share_cyclists_2021: 45.4,
  noother_share_motorcyclists_2021: 42.3,
  car_share_pedestrians_2021: 88.4,

  /* April 2020 against April 2019 */
  apr2020_change_all_pct: -32.4,
  apr2020_change_pedestrians_pct: -59.8,
  apr2020_change_cyclists_pct: 15.9,

  /* car occupants: no other vehicle, by where the person lives */
  majorcities_noother_share_car_2021: 8.3,
  regional_noother_share_car_2021: 24.6,
  remote_noother_share_car_2021: 57.3,
  remote_car_cases_2021: 602,

  /* highest and lowest state rates (name stats carry no expected value; codes do) */
  state_highest_rate_2011: 197.2,
  state_highest_rate_2011_code: 'NT',
  state_lowest_rate_2011: 96.4,
  state_lowest_rate_2011_code: 'TAS',
  state_highest_rate_2021: 286.1,
  state_highest_rate_2021_code: 'NT',
  state_lowest_rate_2021: 111.2,
  state_lowest_rate_2021_code: 'NSW'
};

/** 2021 counterparty matrix (coding-plan Appendix D; absent combinations are 0). */
export const MATRIX_2021 = {
  'Car occupants': {
    'Car, pick-up truck or van': 10009, 'Cyclist, motorbike, pedestrian or animal': 185,
    'Fixed or stationary object': 4059, 'Heavy vehicle or bus': 711,
    'No other vehicle, person or object': 2810, 'Other or unspecified': 765
  },
  Motorcyclists: {
    'Car, pick-up truck or van': 2317, 'Cyclist, motorbike, pedestrian or animal': 426,
    'Fixed or stationary object': 920, 'Heavy vehicle or bus': 66,
    'No other vehicle, person or object': 3759, 'Other or unspecified': 1395
  },
  Cyclists: {
    'Car, pick-up truck or van': 1575, 'Cyclist, motorbike, pedestrian or animal': 505,
    'Fixed or stationary object': 466, 'Heavy vehicle or bus': 49,
    'No other vehicle, person or object': 3705, 'Other or unspecified': 1863
  },
  Pedestrians: {
    'Car, pick-up truck or van': 2063, 'Cyclist, motorbike, pedestrian or animal': 106,
    'Fixed or stationary object': 0, 'Heavy vehicle or bus': 83,
    'No other vehicle, person or object': 0, 'Other or unspecified': 82
  },
  'Other road users': {
    'Car, pick-up truck or van': 228, 'Cyclist, motorbike, pedestrian or animal': 10,
    'Fixed or stationary object': 151, 'Heavy vehicle or bus': 111,
    'No other vehicle, person or object': 454, 'Other or unspecified': 632
  }
};

/** The 2021 national total that the counterparty matrix and both lookup files must add up to. */
export const TOTAL_2021 = 39505;

/** Expected state-to-national gap per year (people with no recorded state of residence). */
export const STATE_GAP = { 2011: 480, 2021: 470 };

/** Road deaths: vulnerable total and all-road-users total (context only). */
export const DEATHS_EXPECTED = { vulnerable: 407, total: 1123 };

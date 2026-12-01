/**
 * utils/format.js
 * Number formatting for text, tooltips and tables. Percentages are percentage points
 * (45.4 means 45.4%), matching the _pct columns. null/undefined/NaN show as a dash.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §6 and §11.1;
 * reviewed by K
 */

const MISSING = '\u2013';   // en dash: "no value"
const MINUS = '\u2212';     // true minus sign, so "-15.3" never breaks across a line

const integerFormat = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 0 });

function decimalFormat(digits) {
  return new Intl.NumberFormat('en-AU', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function isMissing(value) {
  return value === null || value === undefined || Number.isNaN(value);
}

/** 39505 -> "39,505" */
export function formatInteger(value) {
  return isMissing(value) ? MISSING : integerFormat.format(value);
}

/** 45.4 -> "45.4%" (digits defaults to 1) */
export function formatPercent(value, digits = 1) {
  return isMissing(value) ? MISSING : `${decimalFormat(digits).format(value)}%`;
}

/** 153.84 -> "153.8" (crude rate per 100,000, one decimal place) */
export function formatRate(value) {
  return isMissing(value) ? MISSING : decimalFormat(1).format(value);
}

/** Signed change: 16.1 -> "+16.1%", -15.3 -> "\u221215.3%", 0 -> "0.0%". */
export function formatChange(value, digits = 1) {
  if (isMissing(value)) return MISSING;
  const body = decimalFormat(digits).format(Math.abs(value));
  if (Number(body) === 0) return `${body}%`;
  return `${value < 0 ? MINUS : '+'}${body}%`;
}

/** 16.14 -> "16.1" (no unit; the page text supplies "%" or "per 100,000"). */
export function formatDecimal(value, digits = 1) {
  return isMissing(value) ? MISSING : decimalFormat(digits).format(value);
}

/** Year as plain text, no thousands separator: 2021 -> "2021". */
export function formatYear(value) {
  return isMissing(value) ? MISSING : String(Math.round(value));
}

/** Apply any formatter, but show a dash for missing values. */
export function formatNullable(value, formatter = String) {
  return isMissing(value) ? MISSING : formatter(value);
}

/**
 * Formatter names used by <span data-stat="ID" data-format="NAME"> (coding-plan §11.1).
 * Unknown format names are a developer error; stats.js should log them.
 */
export const FORMATTERS = {
  integer: formatInteger,
  percent0: (value) => formatPercent(value, 0),
  percent1: (value) => formatPercent(value, 1),
  ratio0: (value) => (isMissing(value) ? MISSING : integerFormat.format(Math.round(value))),
  rate1: formatRate,
  decimal0: (value) => formatDecimal(value, 0),
  decimal1: (value) => formatDecimal(value, 1),   // number only: the page text adds the "%"
  abs1: (value) => formatDecimal(isMissing(value) ? value : Math.abs(value), 1),  // "fell by 15.3%"
  abs0: (value) => formatDecimal(isMissing(value) ? value : Math.abs(value), 0),   // "fell by 15%"
  change1: formatChange,                           // signed, with %: "+16.1%"
  year: formatYear,
  text: (value) => (isMissing(value) ? MISSING : String(value))
};

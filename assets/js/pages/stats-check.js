/**
 * pages/stats-check.js
 * Team QA page. Loads every data file, then shows (1) each key statistic against its expected
 * value and (2) each data invariant from validate.js, with a pass/fail result for each.
 * Not part of the public story. Run it after every data export and before every milestone.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §5.6, §11.1;
 * reviewed by K
 */
import { SCHEMAS, loadCsv } from '../utils/load-data.js';
import { checkStats, computeStatsFromRows } from '../utils/stats.js';
import { logReport, summariseReport, validateData } from '../utils/validate.js';
import { EXPECTED_STATS, STATE_GAP } from '../utils/expected.js';
import { FORMATTERS } from '../utils/format.js';
import { buildTable } from '../utils/a11y.js';

const RESULT_TEXT = {
  pass: '\u2713 Pass',
  fail: '\u2717 FAIL',
  skip: '\u2013 Skipped',
  unchecked: '\u2013 No expected value'
};

/** Load every file; a file that fails is reported, not fatal. */
async function loadEverything() {
  const keys = Object.keys(SCHEMAS);
  const settled = await Promise.allSettled(keys.map((key) => loadCsv(key)));
  const rows = {};
  const failures = [];
  settled.forEach((outcome, i) => {
    if (outcome.status === 'fulfilled') rows[keys[i]] = outcome.value;
    else failures.push({ key: keys[i], message: outcome.reason?.message || 'Could not load.' });
  });
  return { rows, failures };
}

/** Build a table and mark failing rows (a tick or cross is in the text, never colour alone). */
function renderTable(container, columns, tableRows, caption) {
  const table = buildTable(columns, tableRows, caption);
  const bodyRows = table.querySelectorAll('tbody tr');
  tableRows.forEach((row, i) => { if (row.status === 'fail') bodyRows[i].classList.add('is-fail'); });
  container.replaceChildren(table);
}

function formatValue(format, value) {
  if (value === null || value === undefined) return 'n/a';
  const formatter = FORMATTERS[format];
  return formatter && typeof value === 'number' ? formatter(value) : String(value);
}

async function init() {
  const summary = document.getElementById('summary');
  const statsHost = document.getElementById('stats-table');
  const checksHost = document.getElementById('checks-table');

  // The gap figures in the intro prose come from the registry, not the page text
  for (const [year, gap] of Object.entries(STATE_GAP)) {
    const target = document.getElementById(`gap-${year}`);
    if (target) target.textContent = String(gap);
  }

  const { rows, failures } = await loadEverything();

  /* statistics */
  let statResults = [];
  try {
    const stats = computeStatsFromRows(rows);
    statResults = checkStats(stats, EXPECTED_STATS).map((result) => {
      const stat = stats.get(result.id);
      return {
        id: result.id,
        label: result.label,
        value: formatValue(stat.format, result.value),
        unit: stat.unit,
        expected: result.expected === undefined ? '' : formatValue(stat.format, result.expected),
        result: RESULT_TEXT[result.status],
        status: result.status
      };
    });
    renderTable(statsHost, [
      { key: 'id', label: 'Statistic id' },
      { key: 'label', label: 'What it is' },
      { key: 'value', label: 'Value from the data', numeric: true },
      { key: 'unit', label: 'Unit' },
      { key: 'expected', label: 'Expected', numeric: true },
      { key: 'result', label: 'Result' }
    ], statResults, 'Key statistics calculated from the data, compared with their expected values');
  } catch (error) {
    statsHost.textContent = `Statistics could not be calculated. ${error.message}`;
    statResults = [{ status: 'fail' }];
  }

  /* data invariants */
  const loadResults = failures.map(({ key, message }) => ({
    id: `load_${key}`, group: 'Loading', description: `${key} loads`,
    status: 'fail', expected: 'loads', actual: message, detail: ''
  }));
  const checkResults = [...loadResults, ...validateData(rows)];
  logReport(checkResults);
  renderTable(checksHost, [
    { key: 'group', label: 'Group' },
    { key: 'description', label: 'Check' },
    { key: 'expected', label: 'Expected', numeric: true },
    { key: 'actual', label: 'Actual', numeric: true },
    { key: 'result', label: 'Result' }
  ], checkResults.map((r) => ({
    ...r, result: `${RESULT_TEXT[r.status]}${r.status === 'skip' ? `: ${r.detail}` : ''}`
  })), 'Data checks');

  /* summary */
  const checks = summariseReport(checkResults);
  const statFails = statResults.filter((r) => r.status === 'fail').length;
  const statChecked = statResults.filter((r) => r.status !== 'unchecked').length;
  const failed = checks.failed + statFails;
  summary.className = `check-summary check-summary--${failed ? 'fail' : 'pass'}`;
  summary.textContent = failed
    ? `\u2717 ${failed} problem${failed === 1 ? '' : 's'} found: ${statFails} of ${statChecked} statistics and ${checks.failed} of ${checks.total} data checks. Look for rows marked \u2717 FAIL.`
    : `\u2713 All ${statChecked} statistics and ${checks.passed} data checks passed${checks.skipped ? ` (${checks.skipped} skipped)` : ''}.`;
}

init();

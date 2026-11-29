/**
 * visualizations/data-table.js
 * The "View as table" content for every chart. Replaces whatever is in the container with an
 * accessible table (caption, scope="col", numbers right-aligned, missing values as a dash).
 *
 * Contract (coding-plan §6): createDataTable(container, columns, rows, caption)
 *   columns: [{ key, label, format?, numeric? }]
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §6; reviewed by K
 */
import { buildTable } from '../utils/a11y.js';

/**
 * @param {HTMLElement} container
 * @param {{key: string, label: string, format?: Function, numeric?: boolean}[]} columns
 * @param {object[]} rows
 * @param {string} caption
 * @returns {{element: HTMLElement, destroy: Function}}
 */
export function createDataTable(container, columns, rows, caption) {
  const element = buildTable(columns, rows, caption);
  container.replaceChildren(element);
  return {
    element,
    destroy() { element.remove(); }
  };
}

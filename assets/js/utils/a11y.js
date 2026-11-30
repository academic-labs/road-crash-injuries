/**
 * utils/a11y.js
 * Accessibility helpers shared by every chart (coding-plan §6, §8, §9).
 *   announce(message)                     polite live-region message, throttled
 *   describeChart(svg, {title, desc})     accessible name + description for an SVG
 *   makeRovingFocus(container, getItems)  one Tab stop per chart, arrow keys inside
 *   buildTable(columns, rows, caption)    accessible table for "View as table"
 *   contrastRatio / readableTextColor     text colour that stays readable on any fill
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §6, §8, §9;
 * reviewed by K
 */

import * as d3 from './d3.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const THROTTLE_MS = 150;
const MISSING = '\u2013';

/* ---------- announce ---------- */

let region = null;
let pending = '';
let timer = null;
let lastSent = 0;

function getRegion() {
  if (region) return region;
  region = document.createElement('div');
  region.className = 'visually-hidden';
  region.setAttribute('role', 'status');           // implies aria-live="polite"
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'true');
  document.body.append(region);
  return region;
}

/**
 * A11Y: speak a short message. Rapid calls (arrow keys held down) are throttled so a screen
 * reader is not flooded: only the latest message in each ~150 ms window is spoken.
 */
export function announce(message) {
  const target = getRegion();
  pending = message;
  if (timer) return;
  const wait = Math.max(0, THROTTLE_MS - (Date.now() - lastSent));
  timer = setTimeout(() => {
    timer = null;
    lastSent = Date.now();
    target.textContent = '';                       // clear first so a repeated message is re-read
    target.textContent = pending;
  }, wait);
}

/* ---------- describeChart ---------- */

let idCounter = 0;

/**
 * A11Y: give an SVG an accessible name and description. Call again after each redraw; it
 * replaces its own title and desc. Interactive charts get role="group" because role="img"
 * can hide focusable children from some screen readers; static graphics get role="img".
 * @param {SVGElement|{node: Function}} svg  an SVG element or a d3 selection of one
 */
export function describeChart(svg, { title, desc, interactive = false }) {
  const node = typeof svg.node === 'function' ? svg.node() : svg;
  node.querySelectorAll(':scope > title[data-a11y], :scope > desc[data-a11y]').forEach((el) => el.remove());

  idCounter += 1;
  const titleId = `chart-title-${idCounter}`;
  const descId = `chart-desc-${idCounter}`;
  const titleEl = document.createElementNS(SVG_NS, 'title');
  const descEl = document.createElementNS(SVG_NS, 'desc');
  titleEl.id = titleId;
  descEl.id = descId;
  titleEl.dataset.a11y = '';
  descEl.dataset.a11y = '';
  titleEl.textContent = title;
  descEl.textContent = desc;
  node.prepend(titleEl, descEl);

  node.setAttribute('role', interactive ? 'group' : 'img');
  node.setAttribute('aria-labelledby', `${titleId} ${descId}`);
}

/* ---------- makeRovingFocus ---------- */

/**
 * A11Y: roving tabindex. Exactly one item is a Tab stop; arrow keys move between items.
 * Items are listed in visual order. Redraws are fine: call controller.refresh() afterwards.
 *
 * @param {HTMLElement|SVGElement} container  element that receives keydown events
 * @param {() => Element[]} getItems          returns the current focusable marks, in visual order
 * @param {object} [options]
 * @param {number|(() => number)} [options.columns]  grid width (or a function returning it, for charts
 *                                            whose width changes); Up/Down then move by this many items
 * @param {boolean} [options.wrap]            wrap around at the ends
 * @param {(el, index) => void} [options.onFocusItem]   called after focus moves (open tooltip, announce)
 * @param {(event, el, index) => boolean} [options.onKey]  return true to stop the default handling
 *                                            (e.g. C3 uses Up/Down to change series)
 * @param {(el, index) => void} [options.onActivate]    Enter or Space
 * @returns {{refresh: Function, focusItem: Function, destroy: Function}}
 */
export function makeRovingFocus(container, getItems, options = {}) {
  const { wrap = false, onFocusItem, onKey, onActivate } = options;
  const columnsNow = () => (typeof options.columns === 'function' ? options.columns() : options.columns) || null;
  let current = 0;

  function setCurrent(index) {
    const items = getItems();
    items.forEach((el, i) => el.setAttribute('tabindex', i === index ? '0' : '-1'));
    current = index;
  }

  function focusItem(index) {
    const items = getItems();
    if (!items.length) return;
    let next = index;
    if (wrap) next = (index + items.length) % items.length;
    next = Math.max(0, Math.min(items.length - 1, next));
    setCurrent(next);
    items[next].focus();
    if (onFocusItem) onFocusItem(items[next], next);
  }

  function handleKeydown(event) {
    const items = getItems();
    const index = items.indexOf(event.target);
    if (index === -1) return;                       // keystrokes from buttons etc. are not ours
    if (onKey && onKey(event, items[index], index) === true) return;

    const vertical = columnsNow() || 1;
    const moves = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      ArrowDown: index + vertical,
      ArrowUp: index - vertical,
      Home: 0,
      End: items.length - 1
    };
    if (event.key in moves) {
      event.preventDefault();
      focusItem(moves[event.key]);
    } else if ((event.key === 'Enter' || event.key === ' ') && onActivate) {
      event.preventDefault();
      onActivate(items[index], index);
    }
  }

  // Clicking or tapping a mark also makes it the Tab stop
  function handleFocusin(event) {
    const index = getItems().indexOf(event.target);
    if (index !== -1 && index !== current) setCurrent(index);
  }

  container.addEventListener('keydown', handleKeydown);
  container.addEventListener('focusin', handleFocusin);
  setCurrent(0);

  return {
    refresh() { setCurrent(Math.min(current, Math.max(0, getItems().length - 1))); },
    focusItem,
    destroy() {
      container.removeEventListener('keydown', handleKeydown);
      container.removeEventListener('focusin', handleFocusin);
    }
  };
}

/* ---------- contrast ---------- */

function luminance(color) {
  const { r, g, b } = d3.rgb(color);
  const channel = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two CSS colours (1 to 21). */
export function contrastRatio(colorA, colorB) {
  const [light, dark] = [luminance(colorA), luminance(colorB)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * A11Y: pick dark or light text for a fill so text reaches 4.5:1 (WCAG 1.4.3).
 * @returns {{color: string, ratio: number, passes: boolean}}  passes is false when neither colour
 *   reaches 4.5:1; the caller then prints the text on a plain plate instead.
 */
export function readableTextColor(fill, dark, light) {
  const darkRatio = contrastRatio(fill, dark);
  const lightRatio = contrastRatio(fill, light);
  const useDark = darkRatio >= lightRatio;
  const ratio = useDark ? darkRatio : lightRatio;
  return { color: useDark ? dark : light, ratio, passes: ratio >= 4.5 };
}

/* ---------- buildTable ---------- */

/**
 * A11Y: build an accessible data table (caption, scope="col", numbers right-aligned).
 * The wrapper is focusable and labelled so keyboard users can scroll a wide table.
 * @param {{key: string, label: string, format?: Function, numeric?: boolean}[]} columns
 * @param {object[]} rows
 * @param {string} caption
 * @returns {HTMLElement}
 */
export function buildTable(columns, rows, caption) {
  const wrap = document.createElement('div');
  wrap.className = 'data-table-wrap';
  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'region');
  wrap.setAttribute('aria-label', caption);

  const table = document.createElement('table');
  table.className = 'data-table';
  const cap = document.createElement('caption');
  cap.textContent = caption;
  table.append(cap);

  const headRow = document.createElement('tr');
  for (const column of columns) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = column.label;
    if (column.numeric) th.className = 'is-numeric';
    headRow.append(th);
  }
  const thead = document.createElement('thead');
  thead.append(headRow);

  const tbody = document.createElement('tbody');
  for (const row of rows) {
    const tr = document.createElement('tr');
    for (const column of columns) {
      const td = document.createElement('td');
      const value = row[column.key];
      const missing = value === null || value === undefined || Number.isNaN(value);
      td.textContent = missing ? MISSING : (column.format ? column.format(value) : String(value));
      if (column.numeric) td.className = 'is-numeric';
      tr.append(td);
    }
    tbody.append(tr);
  }

  table.append(thead, tbody);
  wrap.append(table);
  return wrap;
}

/**
 * utils/chapter-controls.js
 * Builds the controls for a chapter: radio groups, a two-choice toggle, a year slider, and the
 * sticky bar with its "Showing: ..." status line and Reset button (coding-plan §4.2, §8).
 * Controls only report what the reader chose (onChange); they never touch charts themselves.
 * Pages connect them: control -> state.set -> chart.update.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §4.2, §6, §8, §9;
 * reviewed by K
 */

const STATUS_DELAY_MS = 250;

let counter = 0;
const uid = (prefix) => `${prefix}-${++counter}`;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * A group of radio "choices" (pills). The native inputs give arrow-key movement for free.
 * @param {{name?: string, legend: string, options: {value: string, label: string}[], value: string,
 *          onChange: (value: string) => void}} config
 * @returns {{element: HTMLFieldSetElement, setValue: (value: string) => void}}
 */
export function createRadioGroup({ name = uid('radio'), legend, options, value, onChange }) {
  const fieldset = el('fieldset', 'control-group');
  fieldset.append(el('legend', '', legend));
  const row = el('div', 'control-group__options');
  const inputs = options.map((option) => {
    const label = el('label', 'choice');
    const input = el('input');
    input.type = 'radio';
    input.name = name;
    input.value = option.value;
    input.checked = option.value === value;
    input.addEventListener('change', () => { if (input.checked) onChange(option.value); });
    label.append(input, el('span', '', option.label));
    row.append(label);
    return input;
  });
  fieldset.append(row);
  return {
    element: fieldset,
    setValue(next) { inputs.forEach((input) => { input.checked = input.value === next; }); }
  };
}

/** A two-choice switch (for example Index | Counts). Same behaviour and look as a radio group. */
export function createToggle(config) {
  return createRadioGroup(config);
}

/**
 * A native range slider with a visible <output>. onChange fires while dragging, so the charts
 * follow the slider. The arrow keys, Home and End all work natively.
 * @returns {{element: HTMLElement, setValue: (value: number) => void}}
 */
export function createYearSlider({ id = uid('year'), label, min, max, value, onChange }) {
  const wrap = el('div', 'year-control');
  const text = el('label', '', label);
  text.htmlFor = id;
  const input = el('input');
  input.type = 'range';
  input.id = id;
  input.min = String(min);
  input.max = String(max);
  input.step = '1';
  input.value = String(value);
  const output = el('output', '', String(value));
  output.htmlFor = id;
  input.addEventListener('input', () => {
    output.textContent = input.value;
    onChange(Number(input.value));
  });
  wrap.append(text, input, output);
  return {
    element: wrap,
    setValue(next) { input.value = String(next); output.textContent = String(next); }
  };
}

/**
 * Fill the sticky controls bar: your controls, the "Showing: ..." line and a Reset button.
 * The status line is the page's one polite live region for this chapter. Its text changes after a
 * short delay, so dragging a slider does not make a screen reader read every value.
 * @param {HTMLElement} host            the <div class="chapter-controls"> in the page
 * @param {{controls: HTMLElement[], onReset: () => void}} config
 * @returns {{setStatus: (text: string) => void}}
 */
export function createControlsBar(host, { controls, onReset }) {
  const inner = el('div', 'chapter-controls__inner');
  const title = el('h2', 'chapter-controls__title', 'Filter & compare');
  const status = el('p', 'chapter-controls__status');
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');
  const reset = el('button', 'button button--quiet chapter-controls__reset', 'Reset');
  reset.type = 'button';
  reset.addEventListener('click', onReset);
  inner.append(title, ...controls, status, reset);
  host.replaceChildren(inner);

  let timer = null;
  return {
    setStatus(text) {
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = text; }, STATUS_DELAY_MS);
    }
  };
}

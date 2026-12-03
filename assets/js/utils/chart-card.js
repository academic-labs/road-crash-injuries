/**
 * utils/chart-card.js
 * Builds the <figure class="chart-card"> that wraps every chart (coding-plan §4.3):
 * title, takeaway, "How to read this chart", chart body, legend slot, View as table,
 * Download CSV, source and caveat. It also owns the three states (loading, error, empty)
 * and redraws the chart when its width changes.
 *
 * Usage (pages only):
 *   const card = createChartCard({ id, title, ..., render: (body) => createLineChart(body, {...}) });
 *   container.append(card.element);          // attach BEFORE the first update (width is measured)
 *   card.setLoading(true);
 *   card.update(data, viewState);            // or card.setError(error) / card.setEmpty(message)
 *
 * render(bodyEl) is called once and must return { update(data, viewState), resize?(), destroy?() }.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: created based on coding-plan §4.3, §6, §9;
 * reviewed by K
 */
import { DATA_DIR } from './constants.js';
import { hideTooltip, setTooltipHost } from './tooltip.js';
import { createDataTable } from '../visualizations/data-table.js';

const RESIZE_DEBOUNCE_MS = 120;
// Highlight quantitative figures in chart takeaways while leaving years, "per 100,000" and "aged 65" plain.
const TAKEAWAY_TOKEN = /\bper\s+100,000\b|\baged\s+\d+\b|\b20\d{2}\s*[\u2013-]\s*20\d{2}\b|\b20\d{2}\b|([+\-\u2212]?\d[\d,]*(?:\.\d+)?%?(?:\s+of\s+\d+)?)/gi;
let modalState = null;

function setTakeawayContent(node, content) {
  if (content instanceof Node) {
    node.replaceChildren(content);
    return;
  }
  const text = content == null ? '' : String(content);
  if (!text) {
    node.textContent = '';
    return;
  }
  const frag = document.createDocumentFragment();
  let cursor = 0;
  for (const match of text.matchAll(TAKEAWAY_TOKEN)) {
    const start = match.index;
    const value = match[1];
    if (!value) continue;
    if (start > cursor) frag.append(document.createTextNode(text.slice(cursor, start)));
    const strong = document.createElement('strong');
    strong.className = 'takeaway-num';
    strong.textContent = value;
    frag.append(strong);
    cursor = start + match[0].length;
  }
  if (cursor < text.length) frag.append(document.createTextNode(text.slice(cursor)));
  node.replaceChildren(frag);
}

function getZoomModal() {
  if (modalState) return modalState;
  const dialog = document.createElement('dialog');
  dialog.className = 'chart-modal';
  dialog.setAttribute('aria-labelledby', 'chart-modal-title');

  const inner = document.createElement('div');
  inner.className = 'chart-modal__inner';

  const head = document.createElement('div');
  head.className = 'chart-modal__head';
  const titleWrap = document.createElement('div');
  const title = document.createElement('h2');
  title.id = 'chart-modal-title';
  title.className = 'chart-modal__title';
  const takeaway = document.createElement('p');
  takeaway.className = 'chart-modal__takeaway';
  titleWrap.append(title, takeaway);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'button chart-modal__close';
  closeBtn.textContent = 'Close';
  head.append(titleWrap, closeBtn);

  const bodySlot = document.createElement('div');
  bodySlot.className = 'chart-modal__body';
  inner.append(head, bodySlot);
  dialog.append(inner);
  document.body.append(dialog);

  let restore = null;
  const close = () => {
    if (dialog.open) dialog.close();
  };
  closeBtn.addEventListener('click', close);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener('close', () => {
    hideTooltip();
    setTooltipHost(document.body);
    if (restore) {
      const fn = restore;
      restore = null;
      fn();
    }
  });

  modalState = {
    open({ headingText, takeawayText, elements, onClose }) {
      if (dialog.open) dialog.close();
      title.textContent = headingText;
      setTakeawayContent(takeaway, takeawayText || '');
      takeaway.hidden = !takeawayText;
      bodySlot.replaceChildren(...elements);
      restore = onClose;
      dialog.showModal();
      setTooltipHost(dialog);
      closeBtn.focus();
    },
    updateCopy({ takeawayText }) {
      if (!dialog.open) return;
      setTakeawayContent(takeaway, takeawayText || '');
      takeaway.hidden = !takeawayText;
    },
    isOpenFor(fn) {
      return dialog.open && restore === fn;
    }
  };
  return modalState;
}

/** Create an element with a class and optional text or node content. */
function el(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) setContent(node, content);
  return node;
}

function setContent(node, content) {
  if (content instanceof Node) node.replaceChildren(content);
  else node.textContent = content;
}

/**
 * @param {object} config
 * @param {string} config.id            unique, used for element ids
 * @param {string} config.title         include the units, e.g. "Hospitalisations per year"
 * @param {string|Node} config.takeaway one plain-language line
 * @param {string|Node} config.howToRead
 * @param {string} config.source
 * @param {string} config.caveat
 * @param {string} [config.wide]        span full grid width on desktop
 * @param {string} config.csvFile       file name inside assets/data/processed/
 * @param {{key: string, label: string, format?: Function, numeric?: boolean}[]} config.tableColumns
 * @param {(data: any, viewState: any) => object[]} config.getTableRows
 * @param {(body: HTMLElement) => {update: Function, resize?: Function, destroy?: Function}} config.render
 */
export function createChartCard(config) {
  const {
    id, title, takeaway, howToRead, source, caveat, wide = false,
    csvFile, tableColumns, getTableRows, render
  } = config;

  let chart = null;
  let latest = { data: null, viewState: {} };
  let tableOpen = false;
  let resizeTimer = null;
  let lastWidth = 0;

  /* ----- structure ----- */
  const root = el('figure', wide ? 'chart-card chart-card--wide' : 'chart-card');
  root.id = `${id}-card`;
  root.setAttribute('aria-labelledby', `${id}-title`);

  const head = el('div', 'chart-card__head');
  const heading = el('h3', 'chart-card__title', title);
  heading.id = `${id}-title`;
  const zoomButton = el('button', 'button button--quiet chart-card__zoom', 'Expand');
  zoomButton.type = 'button';
  zoomButton.setAttribute('aria-haspopup', 'dialog');
  zoomButton.setAttribute('aria-label', `Expand ${title}`);
  head.append(heading, zoomButton);

  const takeawayEl = el('p', 'chart-card__takeaway');
  setTakeawayContent(takeawayEl, takeaway);

  const help = el('details', 'chart-card__help');
  help.append(el('summary', '', 'How to read this chart'), el('p', '', howToRead));

  const messageEl = el('div', 'chart-card__message');
  messageEl.hidden = true;

  const scrollHintAnchor = document.createComment(`${id}-scroll-hint-anchor`);
  const scrollHint = el('p', 'chart-card__scroll-hint', 'Scroll sideways to see the full chart \u2192');
  scrollHint.hidden = true;

  const bodyAnchor = document.createComment(`${id}-body-anchor`);
  const bodyEl = el('div', 'chart-card__body');
  bodyEl.id = `${id}-body`;

  const legendAnchor = document.createComment(`${id}-legend-anchor`);
  const legendEl = el('ul', 'chart-legend');
  legendEl.hidden = true;                 // charts that need a legend fill and show this

  const tableEl = el('div', 'chart-card__table');
  tableEl.id = `${id}-table`;
  tableEl.hidden = true;

  const tableButton = el('button', 'button', 'View as table');
  tableButton.type = 'button';
  tableButton.setAttribute('aria-controls', tableEl.id);

  const csvLink = el('a', 'button button--quiet', 'Download CSV');
  csvLink.href = DATA_DIR + csvFile;
  csvLink.setAttribute('download', csvFile);

  const actions = el('div', 'chart-card__actions');
  actions.append(tableButton, csvLink);

  const sourceEl = el('p', 'chart-card__source', `Source: ${source}`);
  const caveatEl = el('p', 'chart-card__caveat', caveat);

  root.append(head, takeawayEl, help, messageEl, scrollHintAnchor, scrollHint, legendAnchor, legendEl, bodyAnchor, bodyEl, tableEl, actions, sourceEl, caveatEl);

  chart = render(bodyEl);

  function syncScrollHint() {
    const overflowing = !bodyEl.hidden && bodyEl.clientWidth > 0 && bodyEl.scrollWidth > bodyEl.clientWidth + 2;
    scrollHint.hidden = !overflowing;
    if (overflowing) bodyEl.tabIndex = 0;
    else bodyEl.removeAttribute('tabindex');
  }

  /* ----- zoom modal ----- */
  const restoreFromModal = () => {
    delete bodyEl.dataset.expanded;
    scrollHintAnchor.after(scrollHint);
    legendAnchor.after(legendEl);
    bodyAnchor.after(bodyEl);
    zoomButton.focus();
    requestAnimationFrame(() => {
      chart?.resize?.();
      syncScrollHint();
    });
  };

  zoomButton.addEventListener('click', () => {
    if (tableOpen) setTableOpen(false);
    bodyEl.dataset.expanded = 'true';
    getZoomModal().open({
      headingText: title,
      takeawayText: takeawayEl.textContent,
      elements: [scrollHint, legendEl, bodyEl],
      onClose: restoreFromModal
    });
    requestAnimationFrame(() => {
      chart?.resize?.();
      syncScrollHint();
    });
  });

  /* ----- table view ----- */
  function renderTable() {
    const rows = latest.data ? getTableRows(latest.data, latest.viewState) : [];
    createDataTable(tableEl, tableColumns, rows, `${title}: data table`);
  }

  function setTableOpen(open) {
    tableOpen = open;
    tableEl.hidden = !open;
    bodyEl.hidden = open || !messageEl.hidden;
    legendEl.hidden = open || legendEl.childElementCount === 0;
    tableButton.textContent = open ? 'Back to chart' : 'View as table';
    if (open) {
      renderTable();
      // A11Y: focus moves to the table when it opens, and back to the button when it closes
      tableEl.querySelector('.data-table-wrap')?.focus();
    } else {
      tableButton.focus();
      requestAnimationFrame(() => {
        chart?.resize?.();
        syncScrollHint();
      });
    }
    if (open) scrollHint.hidden = true;
  }

  tableButton.addEventListener('click', () => setTableOpen(!tableOpen));

  /* ----- states ----- */
  function showMessage(text, kind) {
    messageEl.className = `chart-card__message chart-card__message--${kind}`;
    messageEl.replaceChildren(el('p', '', text));
    if (kind === 'error') {
      const again = el('p', '');
      again.append('You can still ', Object.assign(el('a', '', 'download the data (CSV)'), {
        href: csvLink.href
      }), '.');
      messageEl.append(again);
      messageEl.setAttribute('role', 'alert');
    } else {
      messageEl.removeAttribute('role');
    }
    messageEl.hidden = false;
    if (tableOpen) setTableOpen(false);   // before disabling, so focus can return to the button
    bodyEl.hidden = true;
    scrollHint.hidden = true;
    tableButton.disabled = true;
    zoomButton.disabled = true;
  }

  function clearMessage() {
    messageEl.hidden = true;
    messageEl.removeAttribute('role');
    bodyEl.hidden = tableOpen;
    tableButton.disabled = false;
    zoomButton.disabled = false;
  }

  /** Show or hide the loading state (aria-busy on the chart body). */
  function setLoading(isLoading) {
    bodyEl.setAttribute('aria-busy', isLoading ? 'true' : 'false');
  }

  /** Show an error that says what happened and how to still get the data. */
  function setError(error) {
    setLoading(false);
    const detail = error && error.name === 'DataError' ? error.message : 'Something went wrong.';
    showMessage(`This chart could not be shown. ${detail}`, 'error');
    console.error(error);
  }

  /** Show an empty-selection message instead of a blank chart. */
  function setEmpty(message) {
    setLoading(false);
    showMessage(message, 'empty');
  }

  /* ----- update and resize ----- */
  function update(data, viewState = {}) {
    latest = { data, viewState };
    clearMessage();
    setLoading(false);
    chart.update(data, viewState);
    syncScrollHint();
    if (tableOpen) renderTable();
  }

  function setTakeaway(content) {
    setTakeawayContent(takeawayEl, content);
    if (modalState?.isOpenFor(restoreFromModal)) {
      modalState.updateCopy({ takeawayText: takeawayEl.textContent });
    }
  }

  /** Point the Download CSV link at another file (when the chart reads a different file). */
  function setCsvFile(file) {
    csvLink.href = DATA_DIR + file;
    csvLink.setAttribute('download', file);
  }

  // Redraw to the container's pixel width (debounced). A hidden body has width 0: skip it.
  const observer = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const width = bodyEl.clientWidth;
      if (width > 0 && width !== lastWidth) {
        lastWidth = width;
        chart?.resize?.();
      }
      syncScrollHint();
    }, RESIZE_DEBOUNCE_MS);
  });
  observer.observe(bodyEl);

  function destroy() {
    observer.disconnect();
    clearTimeout(resizeTimer);
    chart?.destroy?.();
    root.remove();
  }

  return {
    element: root,
    bodyEl,
    legendEl,
    update,
    setLoading,
    setError,
    setEmpty,
    setTakeaway,
    setCsvFile,
    destroy
  };
}

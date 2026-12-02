/**
 * utils/tooltip.js
 * One shared tooltip element, created once and reused by every chart.
 * Charts never create or delete tooltips: they only show, move and hide this one.
 *
 * Content shape: { title?: string, rows?: [label, value][], note?: string }
 *
 * Two ways to open it:
 *   - pointer:  showTooltip(event, content)        follows the pointer
 *   - keyboard: showTooltipAt(element, content)    sits beside a focused mark
 * attachTooltip() wires both for you.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: extended the original with focus mode,
 * Escape, hoverable behaviour and aria-describedby; reviewed by K
 */
import * as d3 from './d3.js';

const TIP_ID = 'chart-tooltip';
const GAP_PX = 14;
const EDGE_PX = 8;
const HIDE_DELAY_MS = 200;

let tip = null;
let anchor = null;      // element currently described by the tooltip (keyboard mode)
let hideTimer = null;

function getTip() {
  if (tip) return tip;
  tip = d3.select('body').append('div')
    .attr('id', TIP_ID)
    .attr('class', 'tooltip')
    .attr('role', 'tooltip');
  tip.append('div').attr('class', 'tooltip-title');
  tip.append('div').attr('class', 'tooltip-rows');
  tip.append('div').attr('class', 'tooltip-note');

  // A11Y: hoverable. Leaving a mark starts a short delay; entering the tooltip cancels it.
  tip.on('pointerenter', cancelHide).on('pointerleave', hideTooltip);
  // A11Y: dismissible with Escape without moving focus (WCAG 1.4.13)
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hideTooltip();
  });
  // Scrolling strands a pointer tooltip, so hide it; a keyboard tooltip follows its mark
  window.addEventListener('scroll', () => {
    if (anchor) placeBesideAnchor();
    else hideTooltip();
  }, { passive: true });
  window.addEventListener('resize', hideTooltip);
  return tip;
}

function cancelHide() {
  clearTimeout(hideTimer);
  hideTimer = null;
}

function scheduleHide() {
  cancelHide();
  hideTimer = setTimeout(hideTooltip, HIDE_DELAY_MS);
}

/** Add or remove the tooltip id from an element's aria-describedby without touching other ids. */
function setDescribedBy(element, on) {
  if (!element) return;
  const ids = (element.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
  const next = on ? [...new Set([...ids, TIP_ID])] : ids.filter((id) => id !== TIP_ID);
  if (next.length) element.setAttribute('aria-describedby', next.join(' '));
  else element.removeAttribute('aria-describedby');
}

function setAnchor(element) {
  if (anchor && anchor !== element) setDescribedBy(anchor, false);
  anchor = element;
  // A11Y: the tooltip describes the focused mark only while it is open
  if (anchor) setDescribedBy(anchor, true);
}

function fill({ title = '', rows = [], note = '' }) {
  const t = getTip();
  t.select('.tooltip-title').text(title).style('display', title ? null : 'none');
  t.select('.tooltip-rows').selectAll('div').data(rows).join((enter) => {
    const row = enter.append('div');
    row.append('span').attr('class', 'tooltip-label');
    row.append('span').attr('class', 'tooltip-value');
    return row;
  }).each(function ([label, value]) {
    const row = d3.select(this);
    row.select('.tooltip-label').text(label);
    row.select('.tooltip-value').text(value);
  });
  t.select('.tooltip-note').text(note).style('display', note ? null : 'none');
  cancelHide();
  t.classed('is-visible', true);
}

/** Put the tooltip's top-left at (x, y), clamped inside the viewport. */
function place(x, y) {
  tip.style('transform', `translate(${Math.max(EDGE_PX, x)}px, ${Math.max(EDGE_PX, y)}px)`);
}

/** Open at the pointer. */
export function showTooltip(event, content) {
  setAnchor(null);
  fill(content);
  moveTooltip(event);
}

/** Follow the pointer, flipping to the other side near the viewport edges. */
export function moveTooltip(event) {
  if (!tip || anchor) return;
  const node = tip.node();
  let x = event.clientX + GAP_PX;
  let y = event.clientY + GAP_PX;
  if (x + node.offsetWidth > window.innerWidth - EDGE_PX) x = event.clientX - GAP_PX - node.offsetWidth;
  if (y + node.offsetHeight > window.innerHeight - EDGE_PX) y = event.clientY - GAP_PX - node.offsetHeight;
  place(x, y);
}

function placeBesideAnchor() {
  if (!tip || !anchor) return;
  const node = tip.node();
  const rect = anchor.getBoundingClientRect();
  let x = rect.left + rect.width / 2 - node.offsetWidth / 2;
  let y = rect.bottom + GAP_PX;
  if (y + node.offsetHeight > window.innerHeight - EDGE_PX) y = rect.top - GAP_PX - node.offsetHeight;
  x = Math.min(x, window.innerWidth - EDGE_PX - node.offsetWidth);
  place(x, y);
}

/** Open beside a focused element (keyboard and screen-reader users). */
export function showTooltipAt(element, content) {
  setAnchor(element);
  fill(content);
  placeBesideAnchor();
}

export function hideTooltip() {
  cancelHide();
  setAnchor(null);
  if (tip) tip.classed('is-visible', false);
}

/**
 * Move the shared tooltip container into a modal <dialog> (top layer) while open,
 * or back into document.body when the dialog closes.
 */
export function setTooltipHost(host = document.body) {
  const node = getTip().node();
  if (host && node.parentNode !== host) host.append(node);
}

/**
 * Wire a selection of marks to the tooltip. getContent(d) returns { title, rows, note }.
 * Marks that should work by keyboard must also be focusable (tabindex set by the chart).
 */
export function attachTooltip(selection, getContent) {
  selection
    .on('pointerenter.tooltip', (event, d) => showTooltip(event, getContent(d)))
    .on('pointermove.tooltip', moveTooltip)
    .on('pointerleave.tooltip', (event) => {
      // Touch has no hover: leave it open until Escape, a scroll or the next mark
      if (event.pointerType !== 'touch') scheduleHide();
    })
    .on('focus.tooltip', function (event, d) { showTooltipAt(this, getContent(d)); })
    .on('blur.tooltip', hideTooltip);
}

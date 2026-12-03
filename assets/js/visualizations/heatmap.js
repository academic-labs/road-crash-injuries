/**
 * visualizations/heatmap.js
 * C4: age by year heatmap. Rows are the seven age groups (youngest at the top), columns are years,
 * colour is the share of that year's cases in that age group. A single-hue sequential scale (darker
 * = a bigger share) runs from 0 to the highest share in the current view, with a legend. The share
 * is printed in each cell once cells are at least 30 px wide, in whichever of dark or white text
 * reaches 4.5:1 (a white plate is used if neither does). Colour is never the only cue.
 *
 * Contract (coding-plan §6): createHeatmap(container, options) -> { update, resize, destroy }
 *
 * update(data, viewState):
 *   data = { years: [2011, ...], ages: ['0-7', ...],
 *            cells: [{ year, age, count, share, total }] }     // share and total use known ages only
 *
 * options: title, describe(data, viewState), legendTitle, tooltip({ cell }) -> { title, rows, note },
 *   ariaLabel(cell) -> string, rowHeight
 *
 * Keyboard: one Tab stop; arrow keys move between cells (Left/Right = years, Up/Down = age
 * groups); Home/End first and last; Escape closes the tooltip.
 *
 */
import * as d3 from '../utils/d3.js';
import { BREAKPOINTS, cssVar, getDuration } from '../utils/constants.js';
import { formatDecimal } from '../utils/format.js';
import { attachTooltip, hideTooltip } from '../utils/tooltip.js';
import { describeChart, makeRovingFocus, readableTextColor } from '../utils/a11y.js';

const MARGIN = { top: 28, right: 8, bottom: 30, left: 52 };
const LEGEND_HEIGHT = 56;
const MIN_PRINT_WIDTH_PX = 30;           // print the value in a cell only at this width or wider
const MIN_DRAW_WIDTH_PX = 440;
const MOBILE_DRAW_WIDTH_PX = 580;
let gradientCounter = 0;

export function createHeatmap(container, options = {}) {
  const opts = {
    title: 'Heatmap',
    describe: () => '',
    legendTitle: 'Share of cases with a known age (%)',
    tooltip: null,
    ariaLabel: null,
    rowHeight: 38,
    ...options
  };

  const gradientId = `heat-gradient-${++gradientCounter}`;
  const svg = d3.select(container).append('svg').attr('class', 'chart chart--heatmap');
  const svgNode = svg.node();
  const defs = svg.append('defs');
  const gCells = svg.append('g').attr('class', 'chart__cells');
  const gRing = svg.append('g').attr('class', 'chart__focus-ring').attr('aria-hidden', 'true').attr('display', 'none');
  const gLabels = svg.append('g').attr('class', 'chart__axis').attr('aria-hidden', 'true');
  const gLegend = svg.append('g').attr('class', 'chart__legend').attr('aria-hidden', 'true');
  const axisTitle = svg.append('text').attr('class', 'chart__axis-title').attr('x', 0).attr('y', 14);
  gRing.append('rect').attr('class', 'chart__ring-halo');
  gRing.append('rect').attr('class', 'chart__ring');

  let current = null;
  let columns = 1;
  let lastWidth = 0;
  let lastExpanded = false;
  let lastMobile = false;

  const getItems = () => gCells.selectAll('.chart__cell').nodes();
  const roving = makeRovingFocus(svgNode, getItems, { columns: () => columns });

  function draw(animate) {
    if (!current) return;
    const width = container.clientWidth;
    if (!width) return;
    const expanded = !!container.closest('.chart-modal');
    const mobile = window.innerWidth < BREAKPOINTS.medium;
    lastWidth = width;
    lastExpanded = expanded;
    lastMobile = mobile;
    const { data, viewState } = current;
    const duration = animate ? getDuration() : 0;

    const w = Math.max(mobile ? MOBILE_DRAW_WIDTH_PX : MIN_DRAW_WIDTH_PX, width);
    columns = data.years.length;
    const innerW = w - MARGIN.left - MARGIN.right;
    const cellW = innerW / columns;
    const rowH = expanded
      ? Math.max(56, Math.min(72, Math.floor((window.innerHeight * 0.58) / data.ages.length)))
      : opts.rowHeight;
    const innerH = data.ages.length * rowH;
    svg.attr('width', w).attr('height', MARGIN.top + innerH + MARGIN.bottom + LEGEND_HEIGHT);

    const maxShare = Math.max(5, Math.ceil((d3.max(data.cells, (c) => c.share) || 0) / 5) * 5);
    const interpolate = (t) => d3.interpolateBlues(0.15 + 0.75 * t);
    const fillOf = (cell) => interpolate(cell.share / maxShare);
    const dark = cssVar('--color-text');
    const light = cssVar('--color-surface');
    const colIndex = new Map(data.years.map((year, i) => [year, i]));
    const rowIndex = new Map(data.ages.map((age, i) => [age, i]));
    const cells = [...data.cells].sort((a, b) => rowIndex.get(a.age) - rowIndex.get(b.age) || colIndex.get(a.year) - colIndex.get(b.year))
      .map((cell) => ({ ...cell, key: `${cell.age}|${cell.year}` }));
    const printed = cellW >= MIN_PRINT_WIDTH_PX;
    const label = (c) => (opts.ariaLabel ? opts.ariaLabel(c)
      : `Aged ${c.age}, ${c.year}: ${formatDecimal(c.share, 1)}% of cases`);

    const wasFocused = svgNode.contains(document.activeElement);
    const focusedKey = wasFocused ? d3.select(document.activeElement).datum()?.key : null;

    gCells.attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);
    gRing.attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);
    gLabels.attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);
    axisTitle.text(opts.legendTitle);

    const groups = gCells.selectAll('g.chart__cell').data(cells, (d) => d.key).join((enter) => {
      const g = enter.append('g').attr('class', 'chart__cell').attr('tabindex', -1).attr('role', 'img');
      g.append('rect').attr('class', 'chart__cell-rect').attr('rx', 2);
      g.append('rect').attr('class', 'chart__cell-plate').attr('rx', 3);
      g.append('text').attr('class', 'chart__cell-text');
      return g;
    });
    groups.attr('aria-label', label)                       // A11Y: every focusable cell is named
      .attr('transform', (d) => `translate(${colIndex.get(d.year) * cellW},${rowIndex.get(d.age) * rowH})`);
    const rects = groups.select('rect.chart__cell-rect').attr('x', 1).attr('y', 1)
      .attr('width', Math.max(1, cellW - 2)).attr('height', rowH - 2);
    (duration ? rects.transition().duration(duration) : rects).attr('fill', fillOf);

    // A11Y: printed value in dark or white text, whichever reaches 4.5:1; else on a white plate
    const readable = (c) => readableTextColor(fillOf(c), dark, light);
    const textFill = (c) => (readable(c).passes ? readable(c).color : dark);
    groups.select('text.chart__cell-text').attr('x', cellW / 2).attr('y', rowH / 2).attr('dy', '0.32em')
      .attr('text-anchor', 'middle').attr('fill', textFill)
      .attr('display', printed ? null : 'none').text((d) => formatDecimal(d.share, 1));
    // The plate is only as wide as the printed value, so it reads as a label, not a stripe
    const plateW = Math.min(Math.max(0, cellW - 8), expanded ? 46 : 36);
    const plateH = expanded ? 24 : 20;
    groups.select('rect.chart__cell-plate').attr('x', (cellW - plateW) / 2).attr('y', rowH / 2 - plateH / 2)
      .attr('width', plateW).attr('height', plateH).attr('fill', light)
      .attr('display', (d) => (printed && !readable(d).passes ? null : 'none'));

    const content = (c) => (opts.tooltip ? opts.tooltip({ cell: c }) : {
      title: `Aged ${c.age}, ${c.year}`, rows: [['Share of cases', `${formatDecimal(c.share, 1)}%`]]
    });
    attachTooltip(groups, content);
    groups.on('focus.ring', (event, d) => {
      gRing.attr('display', null);
      gRing.selectAll('rect').attr('x', colIndex.get(d.year) * cellW + 1).attr('y', rowIndex.get(d.age) * rowH + 1)
        .attr('width', Math.max(1, cellW - 2)).attr('height', rowH - 2).attr('rx', 2);
    }).on('blur.ring', () => gRing.attr('display', 'none'));

    /* row labels (age groups) and column labels (years) */
    gLabels.selectAll('text.chart__row-tick').data(data.ages).join('text').attr('class', 'chart__row-tick')
      .attr('x', -8).attr('y', (d, i) => i * rowH + rowH / 2).attr('dy', '0.32em').attr('text-anchor', 'end').text((d) => d);
    const yearStep = cellW >= 40 ? 1 : 2;
    gLabels.selectAll('text.chart__col-tick').data(data.years.filter((y, i) => i % yearStep === 0), (d) => d)
      .join('text').attr('class', 'chart__col-tick')
      .attr('x', (d) => colIndex.get(d) * cellW + cellW / 2).attr('y', innerH + 18).attr('text-anchor', 'middle')
      .text((d) => d);

    /* legend: a gradient bar from 0 to the highest share in this view */
    const barW = Math.min(220, innerW);
    defs.selectAll('linearGradient').data([gradientId]).join('linearGradient').attr('id', (d) => d)
      .selectAll('stop').data(d3.range(6)).join('stop').attr('offset', (i) => `${i * 20}%`)
      .attr('stop-color', (i) => interpolate(i / 5));
    gLegend.attr('transform', `translate(${MARGIN.left},${MARGIN.top + innerH + MARGIN.bottom})`);
    gLegend.selectAll('rect.chart__gradient').data([0]).join('rect').attr('class', 'chart__gradient')
      .attr('x', 0).attr('y', 6).attr('width', barW).attr('height', 12).attr('fill', `url(#${gradientId})`);
    gLegend.selectAll('text.chart__legend-tick').data([0, 0.5, 1]).join('text').attr('class', 'chart__legend-tick')
      .attr('x', (d) => d * barW).attr('y', 36)
      .attr('text-anchor', (d) => (d === 0 ? 'start' : d === 1 ? 'end' : 'middle'))
      .text((d) => `${formatDecimal(d * maxShare, d === 0.5 && maxShare % 2 ? 1 : 0)}%`);

    describeChart(svg, {
      title: opts.title,
      desc: `${opts.describe(data, viewState)} Use the arrow keys to move between cells. Press Escape to close the details.`.trim(),
      interactive: true
    });

    roving.refresh();
    if (focusedKey) {
      const el = gCells.selectAll('.chart__cell').filter((d) => d.key === focusedKey).node();
      if (el) el.focus({ preventScroll: true });
    }
  }

  return {
    update(data, viewState = {}) { current = { data, viewState }; draw(true); },
    resize() {
      const expanded = !!container.closest('.chart-modal');
      const mobile = window.innerWidth < BREAKPOINTS.medium;
      if (current && (container.clientWidth !== lastWidth || expanded !== lastExpanded || mobile !== lastMobile)) draw(false);
    },
    destroy() { roving.destroy(); hideTooltip(); svg.remove(); }
  };
}

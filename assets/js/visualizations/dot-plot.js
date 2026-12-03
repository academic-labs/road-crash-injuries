/**
 * visualizations/dot-plot.js
 * A horizontal dot plot: one row per item, a dot at its value, a leader line from zero and the
 * value printed beside the dot. Position on a common scale is the most accurate way to compare
 * values (Munzner, 2014). Used by C10 (counts and rates by state); built so C7 (counterparty
 * shares) and C8 (remoteness) can reuse it: optional hollow reference dot, fixed x range.
 *
 * Contract (coding-plan §6): createDotPlot(container, options) -> { update, resize, destroy }
 *
 * update(data, viewState):
 *   data = { rows: [{ key, label, shortLabel, value, valueText?, refValue?, raw }] }
 *   Rows are drawn in the order given (the page sorts). Rows are keyed by `key`, so a re-sort
 *   moves each row smoothly to its new place instead of redrawing it.
 *
 *   data.xMax (optional) sets the end of the scale for this draw, e.g. 100 for shares.
 *
 * options: title, describe(data, viewState), xLabel, xFormat, xMax (fixed end of the scale, or
 *   null for automatic), rowHeight, labelWidth, colorVar, tooltip({ row }) -> { title, rows, note },
 *   ariaLabel(row) -> string
 *
 * Labels wrap onto several lines. On narrow plots they switch to row.shortLabel; rows without a
 * short label (long names such as counterparties) put the label on its own line above the dot.
 *
 * Keyboard: one Tab stop per plot; Up/Down (and Left/Right) move between rows in visual order;
 * Home/End first/last; Escape closes the tooltip.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §7 (C7, C8, C10), §8, §9;
 * reviewed by K
 */
import * as d3 from '../utils/d3.js';
import { BREAKPOINTS, cssVar, getDuration } from '../utils/constants.js';
import { formatInteger } from '../utils/format.js';
import { attachTooltip, hideTooltip } from '../utils/tooltip.js';
import { describeChart, makeRovingFocus } from '../utils/a11y.js';
import { wrapLines } from '../utils/text.js';

const MIN_DRAW_WIDTH_PX = 240;
const MOBILE_DRAW_WIDTH_PX = 520;
const NARROW_BELOW_PX = 420;      // below this, use short labels
const LABEL_WIDE_PX = 150;
const LABEL_NARROW_PX = 44;
const LINE_HEIGHT_PX = 15;
const CHAR_WIDTH_PX = 6.8;      // approximate, for wrapping labels at 13px
const MARGIN = { top: 30, right: 60, bottom: 30 };
const DOT_RADIUS = 6;

export function createDotPlot(container, options = {}) {
  const opts = {
    title: 'Dot plot',
    describe: () => '',
    xLabel: '',
    xFormat: formatInteger,
    xMax: null,
    rowHeight: 40,
    stackedRowHeight: 64,
    labelWidth: LABEL_WIDE_PX,
    colorVar: '--color-all-road-users',
    tooltip: null,
    ariaLabel: null,
    ...options
  };

  const svg = d3.select(container).append('svg').attr('class', 'chart chart--dotplot');
  const svgNode = svg.node();
  const gGrid = svg.append('g').attr('class', 'chart__grid');
  const gRows = svg.append('g').attr('class', 'chart__rows');
  const gRing = svg.append('g').attr('class', 'chart__focus-ring').attr('aria-hidden', 'true').attr('display', 'none');
  const gAxis = svg.append('g').attr('class', 'chart__axis chart__axis--x');
  const axisTitle = svg.append('text').attr('class', 'chart__axis-title').attr('x', 0).attr('y', 14);
  gRing.append('rect').attr('class', 'chart__ring-halo');
  gRing.append('rect').attr('class', 'chart__ring');

  let current = null;
  let lastWidth = 0;
  let lastExpanded = false;
  let lastMobile = false;

  /* ---------- keyboard ---------- */
  function getItems() {
    return gRows.selectAll('.chart__row').nodes()
      .sort((a, b) => d3.select(a).datum().index - d3.select(b).datum().index);
  }
  const roving = makeRovingFocus(svgNode, getItems);

  /* ---------- drawing ---------- */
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
    const t = (selection) => (duration ? selection.transition().duration(duration) : selection);

    const w = Math.max(mobile ? MOBILE_DRAW_WIDTH_PX : MIN_DRAW_WIDTH_PX, width);
    const narrow = w < NARROW_BELOW_PX;
    const rows = data.rows.map((row, index) => ({ ...row, index }));
    const stacked = narrow && rows.some((r) => !r.shortLabel);      // label above the dot
    const baseLabelWidth = expanded ? Math.round(opts.labelWidth * 1.15) : opts.labelWidth;
    const labelWidth = stacked ? 0 : narrow ? LABEL_NARROW_PX : baseLabelWidth;
    const rowHeight = stacked ? opts.stackedRowHeight : (expanded ? Math.max(54, opts.rowHeight) : opts.rowHeight);
    const dotRadius = expanded ? 7.5 : DOT_RADIUS;
    const marginRight = expanded ? 76 : MARGIN.right;
    const lineHeight = expanded ? 18 : LINE_HEIGHT_PX;
    const charWidth = expanded ? 7.6 : CHAR_WIDTH_PX;
    const innerW = w - labelWidth - marginRight - (stacked ? 8 : 0);
    const innerH = rows.length * rowHeight;
    const h = MARGIN.top + innerH + MARGIN.bottom;
    svg.attr('width', w).attr('height', h);

    const top = d3.max(rows, (r) => Math.max(r.value ?? 0, r.refValue ?? 0)) || 1;
    const fixedMax = data.xMax ?? opts.xMax;
    // With a fixed max (always set for C7, C8 and C10) .nice() would be discarded, so skip it
    const x = (fixedMax === null || fixedMax === undefined)
      ? d3.scaleLinear().domain([0, top * 1.05]).nice().range([0, innerW])
      : d3.scaleLinear().domain([0, fixedMax]).range([0, innerW]);

    const place = (g) => g.attr('transform', `translate(${labelWidth + (stacked ? 8 : 0)},${MARGIN.top})`);
    [gGrid, gRows, gRing].forEach(place);
    gAxis.attr('transform', `translate(${labelWidth + (stacked ? 8 : 0)},${MARGIN.top + innerH})`);

    const ticks = Math.max(3, Math.min(5, Math.round(innerW / 80)));
    gAxis.call(d3.axisBottom(x).ticks(ticks).tickFormat(opts.xFormat).tickSizeOuter(0).tickPadding(6));
    gAxis.attr('font-size', null).attr('font-family', null).select('.domain').attr('class', 'domain chart__domain');
    gGrid.selectAll('line').data(x.ticks(ticks)).join('line')
      .attr('class', 'chart__gridline').attr('y1', 0).attr('y2', innerH)
      .attr('x1', (d) => x(d)).attr('x2', (d) => x(d));
    axisTitle.text(opts.xLabel);

    const color = cssVar(opts.colorVar);
    const muted = cssVar('--color-muted');
    const surface = cssVar('--color-surface');
    const rowY = (d) => d.index * rowHeight;
    const dotX = (d) => x(d.value ?? 0);
    const refX = (d) => x(d.refValue ?? 0);
    const outerDotX = (d) => (d.refValue == null ? dotX(d) : Math.max(dotX(d), refX(d)));
    const valueText = (d) => (d.value === null ? '\u2013' : d.valueText ?? opts.xFormat(d.value));
    const labelOf = (d) => (narrow && d.shortLabel ? d.shortLabel : d.label);
    const ariaLabel = (d) => (opts.ariaLabel ? opts.ariaLabel(d)
      : `${d.label}: ${valueText(d)}`);
    const tooltipContent = (d) => (opts.tooltip ? opts.tooltip({ row: d }) : {
      title: d.label, rows: [[opts.xLabel || 'Value', valueText(d)]]
    });

    const wasFocused = svgNode.contains(document.activeElement);
    const focusedKey = wasFocused ? d3.select(document.activeElement).datum()?.key : null;

    const groups = gRows.selectAll('g.chart__row').data(rows, (d) => d.key).join((enter) => {
      const g = enter.append('g').attr('class', 'chart__row').attr('tabindex', -1).attr('role', 'img')
        .attr('transform', (d) => `translate(0,${rowY(d)})`);
      g.append('rect').attr('class', 'chart__hit-row');
      g.append('line').attr('class', 'chart__leader');
      g.append('circle').attr('class', 'chart__ref-dot').attr('r', DOT_RADIUS);
      g.append('circle').attr('class', 'chart__dot').attr('r', DOT_RADIUS);
      g.append('text').attr('class', 'chart__row-label');
      g.append('text').attr('class', 'chart__value-label');
      return g;
    });
    groups.attr('aria-label', ariaLabel);                  // A11Y: every focusable row is named
    t(groups).attr('transform', (d) => `translate(0,${rowY(d)})`);

    groups.select('rect.chart__hit-row').attr('x', -labelWidth - (stacked ? 8 : 0)).attr('y', 0)
      .attr('width', w).attr('height', rowHeight);
    // Dot line: the middle of the row, or the lower part when the label sits above it
    const mid = stacked ? rowHeight - 20 : rowHeight / 2;
    const maxChars = stacked ? Math.floor(w / charWidth) : Math.max(8, Math.floor((labelWidth - 14) / charWidth));
    const linesOf = (d) => wrapLines(labelOf(d), maxChars);
    groups.select('text.chart__row-label')
      .attr('x', stacked ? 0 : -10).attr('text-anchor', stacked ? 'start' : 'end')
      .attr('y', (d) => (stacked ? 14 : rowHeight / 2 + 4.5 - ((linesOf(d).length - 1) * lineHeight) / 2))
      .each(function (d) {
        d3.select(this).selectAll('tspan').data(linesOf(d)).join('tspan')
          .attr('x', stacked ? 0 : -10).attr('dy', (line, i) => (i === 0 ? 0 : lineHeight)).text((line) => line);
      });
    const leaders = groups.select('line.chart__leader').attr('y1', mid).attr('y2', mid).attr('x1', 0).attr('stroke', color)
      .attr('display', (d) => (d.value === null ? 'none' : null));
    t(leaders).attr('x2', dotX);
    const dots = groups.select('circle.chart__dot').attr('cy', mid).attr('r', dotRadius).attr('fill', color).attr('stroke', surface)
      .attr('display', (d) => (d.value === null ? 'none' : null));
    t(dots).attr('cx', dotX);
    // Optional hollow reference dot (for example "Everyone" on C7)
    const refDots = groups.select('circle.chart__ref-dot').attr('cy', mid).attr('r', dotRadius).attr('fill', surface).attr('stroke', muted)
      .attr('display', (d) => (d.refValue == null ? 'none' : null));
    t(refDots).attr('cx', refX);
    // Keep the value label past the outermost dot so it never collides with a hollow reference dot
    const labels = groups.select('text.chart__value-label').attr('y', mid).attr('dy', '0.32em')
      .attr('text-anchor', 'start').text(valueText);
    t(labels).attr('x', (d) => outerDotX(d) + dotRadius + 8);

    attachTooltip(groups, tooltipContent);
    groups.on('focus.ring', (event, d) => {
      gRing.attr('display', null).attr('transform', `translate(${labelWidth + (stacked ? 8 : 0)},${MARGIN.top + rowY(d)})`);
      gRing.selectAll('rect').attr('x', -labelWidth - (stacked ? 8 : 0) + 2).attr('y', 2).attr('width', w - 4)
        .attr('height', rowHeight - 4).attr('rx', 4);
    }).on('blur.ring', () => gRing.attr('display', 'none'));

    describeChart(svg, {
      title: opts.title,
      desc: `${opts.describe(data, viewState)} Use the up and down arrow keys to move between rows. Press Escape to close the details.`.trim(),
      interactive: true
    });

    roving.refresh();
    if (focusedKey) {
      const target = gRows.selectAll('.chart__row').filter((d) => d.key === focusedKey).node();
      if (target) target.focus({ preventScroll: true });
    }
  }

  return {
    update(data, viewState = {}) {
      current = { data, viewState };
      draw(true);
    },
    resize() {
      const expanded = !!container.closest('.chart-modal');
      const mobile = window.innerWidth < BREAKPOINTS.medium;
      if (current && (container.clientWidth !== lastWidth || expanded !== lastExpanded || mobile !== lastMobile)) draw(false);
    },
    destroy() {
      roving.destroy();
      hideTooltip();
      svg.remove();
    }
  };
}

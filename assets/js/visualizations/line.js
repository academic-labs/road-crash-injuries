/**
 * visualizations/line.js
 * Reusable line chart with markers, series-break rules, direct labels, tooltips and keyboard
 * support. Used by C1 (national trend) and C2 (rate); built so C3 (indexed lines) needs no rewrite.
 *
 * Contract (coding-plan §6): createLineChart(container, options) -> { update, resize, destroy }
 *
 * update(data, viewState):
 *   data = {
 *     series: [{ key, label, style: { colorVar, edgeVar?, marker, dash }, points: [{ x, y, raw }] }],
 *     annotations: [{ seriesKey, x, text }]          // direct labels, drawn above the point
 *   }
 *   annotations may set position: 'end' to label the right end of a line instead of the point's top
 *   (text, shortText for narrow screens); end labels are kept at least 14 px apart.
 *   viewState = { selectedKey, boldKey, yMin, yLabel, yFormat, referenceLine: { y, label } }   (optional)
 *     selectedKey: draw that series bold and mute the others; boldKey: bold only, nothing muted
 *
 * A series style with marker: 'focus' draws no visible marker but is still a keyboard target.
 *
 * options: title, describe(data, viewState) -> string, yAxisLabel, yFormat, xFormat, yMin,
 *   breaks (see BREAK_EVENTS), tooltip({ series, point }) -> { title, rows, note },
 *   pointLabel(series, point) -> string, heightRatio, minHeight, maxHeight, endLabelWidth.
 *
 * Keyboard: one Tab stop. Left/Right move between years, Home/End jump, Up/Down change series
 * (only when there is more than one), Escape closes the tooltip. Pointer and touch use larger
 * invisible hit circles. Sizes are pixels from the container width; the SVG is never scaled.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §6, §7 (C1-C3), §8, §9;
 * reviewed by K
 */
import * as d3 from '../utils/d3.js';
import { BREAKPOINTS, CHART_MARGIN, cssVar, getDuration } from '../utils/constants.js';
import { formatInteger, formatYear } from '../utils/format.js';
import { attachTooltip, hideTooltip } from '../utils/tooltip.js';
import { describeChart, makeRovingFocus } from '../utils/a11y.js';
import { symbolPath } from '../utils/legend.js';

const MARKER_AREA = 64;
const MIN_DRAW_WIDTH_PX = 420;        // desktop floor
const MOBILE_DRAW_WIDTH_PX = 580;     // wide scrollable canvas on mobile (< 768px)
const MOBILE_END_WIDTH_PX = 680;      // extra room when right-hand end labels are shown

/**
 * @param {HTMLElement} container  the chart card body
 * @param {object} [options]
 */
export function createLineChart(container, options = {}) {
  const opts = {
    title: 'Line chart',
    describe: () => '',
    yAxisLabel: '',
    yFormat: formatInteger,
    xFormat: formatYear,
    yMin: 0,
    breaks: [],
    tooltip: null,
    pointLabel: null,
    heightRatio: 0.5,
    minHeight: 260,
    maxHeight: 420,
    endLabelWidth: 150,      // right margin when there are end labels (56 px on narrow screens)
    ...options
  };

  const svg = d3.select(container).append('svg').attr('class', 'chart chart--line');
  const svgNode = svg.node();
  const gGrid = svg.append('g').attr('class', 'chart__grid');
  const gBreaks = svg.append('g').attr('class', 'chart__breaks').attr('aria-hidden', 'true');
  const gReference = svg.append('g').attr('class', 'chart__reference').attr('aria-hidden', 'true');
  const gLines = svg.append('g').attr('class', 'chart__lines');
  const gMarkers = svg.append('g').attr('class', 'chart__markers');
  const gNotes = svg.append('g').attr('class', 'chart__notes').attr('aria-hidden', 'true');
  const gHits = svg.append('g').attr('class', 'chart__hits').attr('aria-hidden', 'true');
  const gRing = svg.append('g').attr('class', 'chart__focus-ring').attr('aria-hidden', 'true').attr('display', 'none');
  const gAxisX = svg.append('g').attr('class', 'chart__axis chart__axis--x');
  const gAxisY = svg.append('g').attr('class', 'chart__axis chart__axis--y');
  const axisTitle = svg.append('text').attr('class', 'chart__axis-title').attr('x', 0).attr('y', 14);
  gRing.append('circle').attr('class', 'chart__ring-halo').attr('r', 11);
  gRing.append('circle').attr('class', 'chart__ring').attr('r', 11);

  let current = null;        // { data, viewState }
  let activeKey = null;      // series whose points Left/Right move through
  let seriesList = [];
  let scales = null;
  let lastWidth = 0;
  let lastExpanded = false;
  let lastMobile = false;

  /* ---------- keyboard ---------- */
  function getItems() {
    return gMarkers.selectAll('.chart__marker').filter((d) => d.series.key === activeKey)
      .nodes()
      .sort((a, b) => d3.select(a).datum().point.x - d3.select(b).datum().point.x);
  }

  const roving = makeRovingFocus(svgNode, getItems, {
    onKey(event, element, index) {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return false;
      if (seriesList.length < 2) return true;       // single series: let the page scroll
      event.preventDefault();
      const at = seriesList.findIndex((s) => s.key === activeKey);
      const next = (at + (event.key === 'ArrowDown' ? 1 : -1) + seriesList.length) % seriesList.length;
      gMarkers.selectAll('.chart__marker').attr('tabindex', -1);
      activeKey = seriesList[next].key;
      roving.focusItem(index);
      return true;
    }
  });

  /* ---------- drawing ---------- */
  function draw(animate) {
    if (!current) return;
    const width = container.clientWidth;
    if (!width) return;                              // hidden (e.g. table view): redraw when shown
    const expanded = !!container.closest('.chart-modal');
    const mobile = window.innerWidth < BREAKPOINTS.medium;
    lastWidth = width;
    lastExpanded = expanded;
    lastMobile = mobile;
    const { data, viewState } = current;
    const duration = animate ? getDuration() : 0;
    const t = (selection) => (duration ? selection.transition().duration(duration) : selection);

    const wasFocused = svgNode.contains(document.activeElement);
    const focusedKey = wasFocused ? d3.select(document.activeElement).datum()?.key : null;

    seriesList = (data.series || []).filter((s) => s.points.some((p) => p.y != null));
    if (!seriesList.length) { svg.attr('width', 0).attr('height', 0); return; }
    if (!seriesList.some((s) => s.key === activeKey)) {
      activeKey = (seriesList.find((s) => s.key === viewState.selectedKey) || seriesList[0]).key;
    }

    const yFormat = viewState.yFormat || opts.yFormat;
    const selectedKey = viewState.selectedKey || null;
    const endNotes = (data.annotations || []).filter((a) => a.position === 'end');
    const minW = mobile ? (endNotes.length ? MOBILE_END_WIDTH_PX : MOBILE_DRAW_WIDTH_PX) : MIN_DRAW_WIDTH_PX;
    const w = Math.max(minW, width);
    const minH = expanded ? Math.max(480, opts.minHeight) : opts.minHeight;
    const maxH = expanded ? Math.max(560, Math.round(window.innerHeight * 0.68)) : opts.maxHeight;
    const ratio = expanded ? Math.max(opts.heightRatio, 0.52) : opts.heightRatio;
    const h = Math.max(minH, Math.min(maxH, Math.round(w * ratio)));
    const narrow = w < BREAKPOINTS.small;
    const endMargin = expanded ? opts.endLabelWidth + 24 : opts.endLabelWidth;
    const m = { ...CHART_MARGIN, right: endNotes.length ? (narrow ? 56 : endMargin) : CHART_MARGIN.right };
    const innerW = w - m.left - m.right;
    const innerH = h - m.top - m.bottom;
    svg.attr('width', w).attr('height', h);

    const points = seriesList.flatMap((s) => s.points);
    const xDomain = d3.extent(points, (p) => p.x);
    const yValues = points.map((p) => p.y).filter((v) => v != null);
    const reference = viewState.referenceLine || null;
    const yTop = Math.max(d3.max(yValues), reference ? reference.y : -Infinity);
    const yMin = viewState.yMin ?? opts.yMin;
    const x = d3.scaleLinear().domain(xDomain).range([0, innerW]);
    const y = d3.scaleLinear().domain([yMin, yTop * 1.08]).nice().range([innerH, 0]);
    scales = { x, y };

    const root = (g) => g.attr('transform', `translate(${m.left},${m.top})`);
    [gGrid, gBreaks, gReference, gLines, gMarkers, gNotes, gHits, gRing, gAxisX, gAxisY].forEach(root);
    gAxisX.attr('transform', `translate(${m.left},${m.top + innerH})`);

    /* axes and grid */
    const years = d3.range(xDomain[0], xDomain[1] + 1);
    const step = w < BREAKPOINTS.small ? 2 : 1;          // every 2nd year on narrow screens
    gAxisX.call(d3.axisBottom(x).tickValues(years.filter((_, i) => i % step === 0))
      .tickFormat(opts.xFormat).tickSizeOuter(0));
    const yTicks = Math.max(3, Math.round(innerH / 60));
    gAxisY.call(d3.axisLeft(y).ticks(yTicks).tickFormat(yFormat).tickSize(0).tickPadding(8));
    [gAxisX, gAxisY].forEach((g) => {
      g.attr('font-size', null).attr('font-family', null).select('.domain').attr('class', 'domain chart__domain');
    });
    gGrid.selectAll('line').data(y.ticks(yTicks)).join('line')
      .attr('class', 'chart__gridline').attr('x1', 0).attr('x2', innerW)
      .attr('y1', (d) => y(d)).attr('y2', (d) => y(d));
    axisTitle.text(viewState.yLabel || opts.yAxisLabel);

    /* series-break rules, drawn behind the data */
    const visibleBreaks = opts.breaks.filter((b) => b.year >= xDomain[0] && b.year <= xDomain[1]);
    const breakGroups = gBreaks.selectAll('g').data(visibleBreaks, (b) => b.year).join((enter) => {
      const g = enter.append('g');
      g.append('line').attr('class', 'chart__break-line');
      g.append('text').attr('class', 'chart__break-label');
      return g;
    });
    breakGroups.select('line').attr('x1', (b) => x(b.year)).attr('x2', (b) => x(b.year))
      .attr('y1', 0).attr('y2', innerH);
    breakGroups.select('text').attr('x', (b) => x(b.year) + 5).attr('y', innerH - 6)
      .text((b) => b.shortLabel);

    /* optional reference line (C3 index mode: 2011 = 100) */
    gReference.selectAll('g').data(reference ? [reference] : []).join((enter) => {
      const g = enter.append('g');
      g.append('line').attr('class', 'chart__reference-line');
      g.append('text').attr('class', 'chart__reference-label');
      return g;
    }).each(function (r) {
      const g = d3.select(this);
      g.select('line').attr('x1', 0).attr('x2', innerW).attr('y1', y(r.y)).attr('y2', y(r.y));
      g.select('text').attr('x', 4).attr('y', y(r.y) - 6).text(r.label);
    });

    /* lines */
    const line = d3.line().defined((p) => p.y != null).x((p) => x(p.x)).y((p) => y(p.y));
    const lineGroups = gLines.selectAll('g.chart__series').data(seriesList, (s) => s.key).join((enter) => {
      const g = enter.append('g').attr('class', 'chart__series');
      g.append('path').attr('class', 'chart__line').attr('fill', 'none').attr('d', (s) => line(s.points));
      return g;
    });
    lineGroups.classed('is-muted', (s) => !!selectedKey && s.key !== selectedKey)
      .classed('is-selected', (s) => s.key === (selectedKey || viewState.boldKey));
    const paths = lineGroups.select('path.chart__line')
      .attr('stroke', (s) => cssVar(s.style.colorVar))
      .attr('stroke-dasharray', (s) => s.style.dash || null);
    t(paths).attr('d', (s) => line(s.points));

    /* markers (keyboard focus targets) and hit circles (pointer targets) */
    const items = seriesList.filter((s) => s.style.marker).flatMap((s) => s.points
      .filter((p) => p.y != null)
      .map((p) => ({ series: s, point: p, key: `${s.key}|${p.x}` })));
    const place = (d) => `translate(${x(d.point.x)},${y(d.point.y)})`;
    const label = (d) => (opts.pointLabel ? opts.pointLabel(d.series, d.point)
      : `${opts.xFormat(d.point.x)}: ${d.series.label}, ${yFormat(d.point.y)}`);

    const markers = gMarkers.selectAll('path.chart__marker').data(items, (d) => d.key).join((enter) => enter
      .append('path').attr('class', 'chart__marker').attr('tabindex', -1)
      .attr('role', 'img').attr('transform', place));
    markers
      .attr('d', (d) => symbolPath(d.series.style.marker, expanded ? 92 : MARKER_AREA))
      .attr('fill', (d) => (d.series.style.marker === 'focus' ? 'none' : cssVar(d.series.style.colorVar)))
      .attr('stroke', (d) => (d.series.style.marker === 'focus' ? 'none' : cssVar(d.series.style.edgeVar || '--color-surface')))
      .attr('aria-label', label)       // A11Y: every focusable mark is named
      .classed('is-muted', (d) => !!selectedKey && d.series.key !== selectedKey);
    t(markers).attr('transform', place);

    const tooltipContent = (d) => (opts.tooltip ? opts.tooltip(d) : {
      title: opts.xFormat(d.point.x),
      rows: [[d.series.label, yFormat(d.point.y)]]
    });
    const spacing = innerW / Math.max(1, xDomain[1] - xDomain[0]);
    const hitRadius = Math.max(10, Math.min(22, spacing / 2));      // up to 44px across
    const hits = gHits.selectAll('circle.chart__hit').data(items, (d) => d.key).join('circle')
      .attr('class', 'chart__hit').attr('r', hitRadius)
      .attr('cx', (d) => x(d.point.x)).attr('cy', (d) => y(d.point.y));
    attachTooltip(hits, tooltipContent);
    attachTooltip(markers, tooltipContent);                           // adds keyboard focus
    hits.on('pointerenter.active', (event, d) => markers.classed('is-active', (m) => m.key === d.key))
      .on('pointerleave.active', () => markers.classed('is-active', false));

    // A11Y: dual-tone focus ring that follows the focused marker
    markers.on('focus.ring', (event, d) => {
      gRing.attr('display', null).attr('transform', `translate(${m.left + x(d.point.x)},${m.top + y(d.point.y)})`);
    }).on('blur.ring', () => gRing.attr('display', 'none'));
    gRing.attr('transform', null);

    /* direct labels: above a point (first year, peak, latest) or at the right end of a line */
    const find = (a) => {
      const series = seriesList.find((item) => item.key === a.seriesKey);
      const point = series && series.points.find((q) => q.x === a.x);
      return point && point.y != null ? { ...a, px: x(point.x), py: y(point.y) } : null;
    };
    const notes = (data.annotations || []).filter((a) => a.position !== 'end').map(find).filter(Boolean);
    gNotes.selectAll('text.chart__note').data(notes, (d) => `${d.seriesKey}|${d.x}`).join('text')
      .attr('class', 'chart__label chart__note')
      .attr('x', (d) => d.px).attr('y', (d) => d.py - 12)
      .attr('text-anchor', (d) => (d.x === xDomain[0] ? 'start' : d.x === xDomain[1] ? 'end' : 'middle'))
      .text((d) => d.text);

    const ends = endNotes.map(find).filter(Boolean).sort((a, b) => a.py - b.py);
    let previous = -Infinity;
    ends.forEach((d) => { d.ly = Math.max(d.py, previous + 14); previous = d.ly; });   // 14 px apart
    const overflow = ends.length ? ends[ends.length - 1].ly - innerH : 0;
    if (overflow > 0) ends.forEach((d) => { d.ly -= overflow; });
    gNotes.selectAll('text.chart__end-label').data(ends, (d) => d.seriesKey).join('text')
      .attr('class', 'chart__label chart__end-label')
      .attr('x', (d) => d.px + 8).attr('y', (d) => d.ly).attr('dy', '0.32em').attr('text-anchor', 'start')
      .text((d) => (narrow && d.shortText ? d.shortText : d.text));

    /* accessible name and description */
    const keys = seriesList.length > 1
      ? 'Use the left and right arrow keys to move between years and the up and down arrow keys to change line.'
      : 'Use the left and right arrow keys to move between years.';
    describeChart(svg, {
      title: opts.title,
      desc: `${opts.describe(data, viewState)} ${keys} Press Escape to close the details.`.trim(),
      interactive: true
    });

    roving.refresh();
    if (focusedKey) {
      const target = gMarkers.selectAll('.chart__marker').filter((d) => d.key === focusedKey).node();
      if (target) target.focus({ preventScroll: true });
    }
  }

  return {
    /** Draw new data (animated, unless the user prefers reduced motion). */
    update(data, viewState = {}) {
      current = { data, viewState };
      draw(true);
    },
    /** Redraw at the container's current width, breakpoint or modal state, without animation. */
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

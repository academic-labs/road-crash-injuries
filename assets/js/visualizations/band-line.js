/**
 * visualizations/band-line.js
 * C5: a range band with one bold line. The shaded band is the usual range for each month (lowest
 * to highest of 2017 to 2019), a thin dashed line is the 2017 to 2019 average, and the bold line is
 * 2020. A ring marks each 2020 month that falls outside the usual range. It shows WHEN 2020
 * differed from normal; it cannot show why (the caption says so).
 *
 * Contract (coding-plan §6): createBandLine(container, options) -> { update, resize, destroy }
 *
 * update(data, viewState):
 *   data = {
 *     style: { colorVar, edgeVar?, marker, dash },          // the selected road user group
 *     months: [{ month, name, min, max, mean, v2019, v2020, change, outside }],
 *     annotation: { month, text, shortText }                 // optional label for one month
 *   }
 *
 * options: title, describe(data) -> string, yAxisLabel, tooltip({ month }) -> { title, rows, note },
 *   pointLabel(month) -> string, heightRatio, minHeight, maxHeight
 *
 * Keyboard: one Tab stop; Left/Right move between months; Home/End first/last; Escape closes the
 * tooltip. The y axis starts at 0 and rescales for each selection.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §7 (C5), §8, §9;
 * reviewed by K
 */
import * as d3 from '../utils/d3.js';
import { BREAKPOINTS, CHART_MARGIN, cssVar, getDuration } from '../utils/constants.js';
import { formatInteger } from '../utils/format.js';
import { attachTooltip, hideTooltip } from '../utils/tooltip.js';
import { describeChart, makeRovingFocus } from '../utils/a11y.js';
import { symbolPath } from '../utils/legend.js';

const MIN_DRAW_WIDTH_PX = 420;
const MOBILE_DRAW_WIDTH_PX = 580;

export function createBandLine(container, options = {}) {
  const opts = {
    title: 'Range band chart',
    describe: () => '',
    yAxisLabel: 'Hospitalisations per month',
    tooltip: null,
    pointLabel: null,
    heightRatio: 0.5,
    minHeight: 260,
    maxHeight: 420,
    ...options
  };

  const svg = d3.select(container).append('svg').attr('class', 'chart chart--band');
  const svgNode = svg.node();
  const gGrid = svg.append('g').attr('class', 'chart__grid');
  const gBand = svg.append('g').attr('class', 'chart__bandlayer').attr('aria-hidden', 'true');
  const gLine = svg.append('g').attr('class', 'chart__lines');
  const gRings = svg.append('g').attr('class', 'chart__rings').attr('aria-hidden', 'true');
  const gMarkers = svg.append('g').attr('class', 'chart__markers');
  const gNotes = svg.append('g').attr('class', 'chart__notes').attr('aria-hidden', 'true');
  const gHits = svg.append('g').attr('class', 'chart__hits').attr('aria-hidden', 'true');
  const gFocus = svg.append('g').attr('class', 'chart__focus-ring').attr('aria-hidden', 'true').attr('display', 'none');
  const gAxisX = svg.append('g').attr('class', 'chart__axis chart__axis--x');
  const gAxisY = svg.append('g').attr('class', 'chart__axis chart__axis--y');
  const axisTitle = svg.append('text').attr('class', 'chart__axis-title').attr('x', 0).attr('y', 14);
  gFocus.append('circle').attr('class', 'chart__ring-halo').attr('r', 11);
  gFocus.append('circle').attr('class', 'chart__ring').attr('r', 11);

  let current = null;
  let lastWidth = 0;
  let lastExpanded = false;
  let lastMobile = false;

  const getItems = () => gMarkers.selectAll('.chart__marker').nodes()
    .sort((a, b) => d3.select(a).datum().month - d3.select(b).datum().month);
  const roving = makeRovingFocus(svgNode, getItems, {
    // Up and Down do nothing here, so the page can still scroll
    onKey: (event) => event.key === 'ArrowUp' || event.key === 'ArrowDown'
  });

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

    const months = data.months;
    if (!months.length) { svg.attr('width', 0).attr('height', 0); return; }
    const style = data.style;
    const color = cssVar(style.colorVar);

    const wasFocused = svgNode.contains(document.activeElement);
    const focusedMonth = wasFocused ? d3.select(document.activeElement).datum()?.month : null;

    const w = Math.max(mobile ? MOBILE_DRAW_WIDTH_PX : MIN_DRAW_WIDTH_PX, width);
    const narrow = w < BREAKPOINTS.small;
    const minH = expanded ? Math.max(460, opts.minHeight) : opts.minHeight;
    const maxH = expanded ? Math.max(560, Math.round(window.innerHeight * 0.66)) : opts.maxHeight;
    const ratio = expanded ? Math.max(opts.heightRatio, 0.52) : opts.heightRatio;
    const h = Math.max(minH, Math.min(maxH, Math.round(w * ratio)));
    const m = CHART_MARGIN;
    const innerW = w - m.left - m.right;
    const innerH = h - m.top - m.bottom;
    svg.attr('width', w).attr('height', h);

    const x = d3.scaleLinear().domain([1, 12]).range([0, innerW]);
    const top = d3.max(months, (d) => Math.max(d.max, d.v2020 ?? 0));
    const y = d3.scaleLinear().domain([0, top * 1.08]).nice().range([innerH, 0]);
    const root = (g) => g.attr('transform', `translate(${m.left},${m.top})`);
    [gGrid, gBand, gLine, gRings, gMarkers, gNotes, gHits, gFocus, gAxisY].forEach(root);
    gAxisX.attr('transform', `translate(${m.left},${m.top + innerH})`);

    /* axes */
    const ticks = months.filter((d, i) => !narrow || i % 2 === 0).map((d) => d.month);
    const abbreviation = new Map(months.map((d) => [d.month, d.name.slice(0, 3)]));
    gAxisX.call(d3.axisBottom(x).tickValues(ticks).tickFormat((d) => abbreviation.get(d)).tickSizeOuter(0));
    const yTicks = Math.max(3, Math.round(innerH / 60));
    gAxisY.call(d3.axisLeft(y).ticks(yTicks).tickFormat(formatInteger).tickSize(0).tickPadding(8));
    [gAxisX, gAxisY].forEach((g) => g.attr('font-size', null).attr('font-family', null)
      .select('.domain').attr('class', 'domain chart__domain'));
    gGrid.selectAll('line').data(y.ticks(yTicks)).join('line').attr('class', 'chart__gridline')
      .attr('x1', 0).attr('x2', innerW).attr('y1', (d) => y(d)).attr('y2', (d) => y(d));
    axisTitle.text(opts.yAxisLabel);

    /* usual range band, its edges (so the shape does not rely on a pale fill), and the average */
    const area = d3.area().x((d) => x(d.month)).y0((d) => y(d.min)).y1((d) => y(d.max));
    const edge = (field) => d3.line().x((d) => x(d.month)).y((d) => y(d[field]));
    gBand.selectAll('path.chart__band').data([months]).join('path').attr('class', 'chart__band').attr('d', area);
    gBand.selectAll('path.chart__band-edge').data(['min', 'max']).join('path').attr('class', 'chart__band-edge')
      .attr('d', (field) => edge(field)(months));
    gBand.selectAll('path.chart__mean').data([months]).join('path').attr('class', 'chart__mean')
      .attr('d', d3.line().x((d) => x(d.month)).y((d) => y(d.mean)));

    /* the 2020 line */
    const line = d3.line().defined((d) => d.v2020 !== null).x((d) => x(d.month)).y((d) => y(d.v2020));
    const path = gLine.selectAll('path.chart__line').data([months]).join((enter) => enter.append('path')
      .attr('class', 'chart__line is-selected').attr('fill', 'none').attr('d', line))
      .attr('stroke', color).attr('stroke-dasharray', style.dash || null);
    t(path).attr('d', line);

    const valued = months.filter((d) => d.v2020 !== null);
    const place = (d) => `translate(${x(d.month)},${y(d.v2020)})`;

    /* a ring marks a month outside the usual range (also stated in the tooltip and table) */
    gRings.selectAll('circle.chart__outside-ring').data(valued.filter((d) => d.outside), (d) => d.month).join('circle')
      .attr('class', 'chart__outside-ring').attr('r', expanded ? 12 : 10)
      .attr('cx', (d) => x(d.month)).attr('cy', (d) => y(d.v2020));

    const markers = gMarkers.selectAll('path.chart__marker').data(valued, (d) => d.month).join((enter) => enter
      .append('path').attr('class', 'chart__marker').attr('tabindex', -1).attr('role', 'img').attr('transform', place));
    markers.attr('d', symbolPath(style.marker || 'circle', expanded ? 92 : 64)).attr('fill', color)
      .attr('stroke', cssVar(style.edgeVar || '--color-surface'))
      .attr('aria-label', (d) => (opts.pointLabel ? opts.pointLabel(d)      // A11Y: every focusable mark is named
        : `${d.name} 2020: ${formatInteger(d.v2020)}`));
    t(markers).attr('transform', place);

    const content = (d) => (opts.tooltip ? opts.tooltip({ month: d }) : {
      title: `${d.name} 2020`, rows: [['Hospitalisations', formatInteger(d.v2020)]]
    });
    const radius = Math.max(10, Math.min(22, innerW / 11 / 2));
    const hits = gHits.selectAll('circle.chart__hit').data(valued, (d) => d.month).join('circle')
      .attr('class', 'chart__hit').attr('r', radius).attr('cx', (d) => x(d.month)).attr('cy', (d) => y(d.v2020));
    attachTooltip(hits, content);
    attachTooltip(markers, content);                                       // adds keyboard focus
    hits.on('pointerenter.active', (event, d) => markers.classed('is-active', (q) => q.month === d.month))
      .on('pointerleave.active', () => markers.classed('is-active', false));
    markers.on('focus.ring', (event, d) => gFocus.attr('display', null)
      .attr('transform', `translate(${m.left + x(d.month)},${m.top + y(d.v2020)})`))
      .on('blur.ring', () => gFocus.attr('display', 'none'));

    /* the annotation sits in the top margin, joined to its point by a thin dotted line */
    const note = data.annotation;
    const target = note && valued.find((d) => d.month === note.month);
    const noteData = target ? [target] : [];
    gNotes.selectAll('line.chart__connector').data(noteData).join('line').attr('class', 'chart__connector')
      .attr('x1', (d) => x(d.month)).attr('x2', (d) => x(d.month)).attr('y1', -8).attr('y2', (d) => y(d.v2020) - 12);
    gNotes.selectAll('text.chart__note').data(noteData).join('text').attr('class', 'chart__label chart__note')
      .attr('x', (d) => x(d.month)).attr('y', -12)
      .attr('text-anchor', (d) => (d.month > 8 ? 'end' : 'start'))
      .text(narrow && note.shortText ? note.shortText : note.text);

    describeChart(svg, {
      title: opts.title,
      desc: `${opts.describe(data, viewState)} Use the left and right arrow keys to move between months. Press Escape to close the details.`.trim(),
      interactive: true
    });

    roving.refresh();
    if (focusedMonth) {
      const el = gMarkers.selectAll('.chart__marker').filter((d) => d.month === focusedMonth).node();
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

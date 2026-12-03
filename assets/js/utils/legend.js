/**
 * utils/legend.js
 * Chart legends that use more than colour: each swatch repeats the line style, marker shape or
 * outline the chart uses, so the legend works for people who cannot tell the colours apart.
 *   symbolPath(name, area)       SVG path for a marker shape (circle, square, triangle, diamond)
 *   renderLegend(list, items)    fill a <ul class="chart-legend"> (the chart card's legend slot)
 *
 * items: [{ label, type: 'line' | 'band' | 'ring', colorVar, edgeVar?, marker?, dash? }]
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §7, §9; reviewed by K
 */
import * as d3 from './d3.js';
import { cssVar } from './constants.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const SYMBOLS = {
  circle: d3.symbolCircle,
  square: d3.symbolSquare,
  triangle: d3.symbolTriangle,
  diamond: d3.symbolDiamond
};

/** SVG path data for a marker shape, centred on (0, 0). */
export function symbolPath(name, area = 64) {
  return d3.symbol().type(SYMBOLS[name] || d3.symbolCircle).size(area)();
}

function svgEl(tag, attrs) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) if (value !== null && value !== undefined) node.setAttribute(key, value);
  return node;
}

function swatch(item) {
  const svg = svgEl('svg', {
    width: 32, height: 16, viewBox: '0 0 32 16', class: 'chart-legend__swatch',
    'aria-hidden': 'true', focusable: 'false'
  });
  const color = cssVar(item.colorVar);
  if (item.type === 'band') {
    svg.append(svgEl('rect', { x: 1, y: 2, width: 30, height: 12, fill: color, stroke: cssVar('--color-break'), 'stroke-width': 1 }));
  } else if (item.type === 'dot') {
    svg.append(svgEl('circle', { cx: 16, cy: 8, r: 6, fill: color, stroke: cssVar('--color-surface'), 'stroke-width': 1.5 }));
  } else if (item.type === 'ring') {
    svg.append(svgEl('circle', { cx: 16, cy: 8, r: 6, fill: cssVar('--color-surface'), stroke: color, 'stroke-width': 2 }));
  } else {
    svg.append(svgEl('line', {
      x1: 1, x2: 31, y1: 8, y2: 8, stroke: color, 'stroke-width': 2.5, 'stroke-dasharray': item.dash || null
    }));
    if (item.marker) {
      svg.append(svgEl('path', {
        d: symbolPath(item.marker), transform: 'translate(16,8)', fill: color,
        stroke: cssVar(item.edgeVar || '--color-surface'), 'stroke-width': 1.5
      }));
    }
  }
  return svg;
}

/** Fill a legend list. Shows it (the chart card keeps it hidden until it has content). */
export function renderLegend(list, items) {
  list.replaceChildren(...items.map((item) => {
    const li = document.createElement('li');
    li.className = 'chart-legend__item';
    li.append(swatch(item), document.createTextNode(item.label));
    return li;
  }));
  list.hidden = items.length === 0;
}

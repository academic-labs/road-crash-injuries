/**
 * visualizations/tile-map.js
 * C9: a custom tile-grid map. Each state or territory is one equal square placed roughly where it
 * sits on the map, so large, thinly populated areas do not dominate and small ones stay visible.
 * Colour = crude rate on a stepped scale whose domain is FIXED across years, so colours mean the
 * same thing when the year slider moves. The rate is also printed on every tile (never colour
 * alone), the text colour is chosen to reach 4.5:1, and a "break" badge marks a series-break year.
 *
 * Contract (coding-plan §6): createTileMap(container, options) -> { update, resize, destroy }
 *
 * update(data, viewState):
 *   data = { tiles: [{ code, name, row, col, value, raw }], domain: [low, high] }
 *     value = rate per 100,000 (null if missing); raw = the source row (is_break_year, etc.)
 *   viewState = { year }   (used only in the accessible name)
 *
 * options: title, describe(data, viewState) -> string, tooltip({ tile }) -> { title, rows, note },
 *   ariaLabel(tile) -> string, legendTitle, steps (default 5)
 *
 * Keyboard: one Tab stop; arrow keys move to the neighbouring tile in the direction pressed
 * (Left/Right fall back to reading order at the end of a row); Home/End first/last; Escape closes
 * the tooltip. Size comes from the container width: tile = min(96, width/4), at least 64.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §7 (C9), §8, §9;
 * reviewed by K
 */
import * as d3 from '../utils/d3.js';
import { BREAKPOINTS, cssVar, getDuration } from '../utils/constants.js';
import { formatInteger, formatRate } from '../utils/format.js';
import { attachTooltip, hideTooltip } from '../utils/tooltip.js';
import { describeChart, makeRovingFocus, readableTextColor } from '../utils/a11y.js';

const GRID = 4;                // 4 x 4 tile grid
const MAX_TILE = 96;
const MIN_TILE = 64;
const MOBILE_MIN_TILE = 92;
const PAD = 3;                 // gap between tiles
const LEGEND_HEIGHT = 64;

export function createTileMap(container, options = {}) {
  const opts = {
    title: 'Tile map',
    describe: () => '',
    tooltip: null,
    ariaLabel: null,
    legendTitle: 'Rate per 100,000 people',
    steps: 5,
    ...options
  };

  const svg = d3.select(container).append('svg').attr('class', 'chart chart--tilemap');
  const svgNode = svg.node();
  const gTiles = svg.append('g').attr('class', 'chart__tiles');
  const gRing = svg.append('g').attr('class', 'chart__focus-ring').attr('aria-hidden', 'true').attr('display', 'none');
  const gLegend = svg.append('g').attr('class', 'chart__legend').attr('aria-hidden', 'true');
  gRing.append('rect').attr('class', 'chart__ring-halo');
  gRing.append('rect').attr('class', 'chart__ring');

  let current = null;
  let ordered = [];          // tiles in reading order (row, then column)
  let lastWidth = 0;
  let lastExpanded = false;
  let lastMobile = false;

  /* ---------- keyboard ---------- */
  function getItems() {
    return gTiles.selectAll('.chart__tile').nodes();
  }

  /** The tile next to this one in the direction pressed, or null. */
  function neighbour(index, key) {
    const here = ordered[index];
    const indexed = ordered.map((tile, i) => ({ tile, i }));
    const byDistance = (a, b) => Math.abs(a.tile.col - here.col) - Math.abs(b.tile.col - here.col);
    let found;
    if (key === 'ArrowRight') {
      found = indexed.filter(({ tile }) => tile.row === here.row && tile.col > here.col).sort((a, b) => a.tile.col - b.tile.col);
      if (!found.length && index < ordered.length - 1) return index + 1;       // reading order
    } else if (key === 'ArrowLeft') {
      found = indexed.filter(({ tile }) => tile.row === here.row && tile.col < here.col).sort((a, b) => b.tile.col - a.tile.col);
      if (!found.length && index > 0) return index - 1;
    } else if (key === 'ArrowUp') {
      found = indexed.filter(({ tile }) => tile.row < here.row)
        .sort((a, b) => (b.tile.row - a.tile.row) || byDistance(a, b));
    } else {
      found = indexed.filter(({ tile }) => tile.row > here.row)
        .sort((a, b) => (a.tile.row - b.tile.row) || byDistance(a, b));
    }
    return found && found.length ? found[0].i : null;
  }

  const roving = makeRovingFocus(svgNode, getItems, {
    onKey(event, element, index) {
      if (!event.key.startsWith('Arrow')) return false;
      event.preventDefault();
      const next = neighbour(index, event.key);
      if (next !== null) roving.focusItem(next);
      return true;
    }
  });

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

    const minTile = mobile ? MOBILE_MIN_TILE : MIN_TILE;
    const maxTile = expanded
      ? Math.max(132, Math.min(164, Math.floor((window.innerHeight * 0.64) / GRID)))
      : MAX_TILE;
    const size = Math.max(minTile, Math.min(maxTile, Math.floor(width / GRID)));
    const gridSize = size * GRID;
    svg.attr('width', gridSize).attr('height', gridSize + LEGEND_HEIGHT);

    // Stepped sequential colour with a fixed domain: same colour = same rate in every year
    const [low, high] = data.domain;
    const colors = d3.range(opts.steps).map((i) => d3.interpolateBlues(0.15 + (i * 0.75) / (opts.steps - 1)));
    const scale = d3.scaleQuantize().domain([low, high]).range(colors);
    const stepSize = (high - low) / opts.steps;
    const neutral = cssVar('--color-border');
    const dark = cssVar('--color-text');
    const light = cssVar('--color-surface');

    ordered = [...data.tiles].sort((a, b) => a.row - b.row || a.col - b.col);
    const fillOf = (tile) => (tile.value === null ? neutral : scale(tile.value));
    const label = (tile) => (opts.ariaLabel ? opts.ariaLabel(tile, viewState)
      : `${tile.name}: ${tile.value === null ? 'no data' : formatRate(tile.value)} per 100,000 people`);
    const tooltipContent = (tile) => (opts.tooltip ? opts.tooltip({ tile }) : {
      title: tile.name,
      rows: [['Rate per 100,000', tile.value === null ? '\u2013' : formatRate(tile.value)]]
    });

    const wasFocused = svgNode.contains(document.activeElement);
    const focusedKey = wasFocused ? d3.select(document.activeElement).datum()?.code : null;

    const tiles = gTiles.selectAll('g.chart__tile').data(ordered, (d) => d.code).join((enter) => {
      const g = enter.append('g').attr('class', 'chart__tile').attr('tabindex', -1).attr('role', 'img');
      g.append('rect').attr('class', 'chart__tile-rect').attr('rx', 6);
      g.append('rect').attr('class', 'chart__tile-plate');
      g.append('text').attr('class', 'chart__tile-code');
      g.append('text').attr('class', 'chart__tile-value');
      g.append('g').attr('class', 'chart__tile-badge');
      return g;
    });
    tiles.attr('transform', (d) => `translate(${d.col * size},${d.row * size})`)
      .attr('aria-label', label);                         // A11Y: every focusable tile is named

    const rects = tiles.select('rect.chart__tile-rect')
      .attr('x', PAD).attr('y', PAD).attr('width', size - 2 * PAD).attr('height', size - 2 * PAD);
    (duration ? rects.transition().duration(duration) : rects).attr('fill', fillOf);

    // A11Y: dark or light text, whichever reaches 4.5:1; if neither does, a plain plate is used
    const readable = (tile) => readableTextColor(fillOf(tile), dark, light);
    const textFill = (tile) => (readable(tile).passes ? readable(tile).color : dark);
    tiles.select('text.chart__tile-code').attr('x', size / 2).attr('y', size * 0.4)
      .attr('text-anchor', 'middle').attr('fill', textFill).text((d) => d.code);
    tiles.select('text.chart__tile-value').attr('x', size / 2).attr('y', size * 0.62)
      .attr('text-anchor', 'middle').attr('fill', textFill)
      .text((d) => (d.value === null ? '\u2013' : formatRate(d.value)));
    tiles.select('rect.chart__tile-plate')
      .attr('x', PAD + 4).attr('y', size * 0.4 - 16).attr('width', size - 2 * PAD - 8).attr('height', size * 0.22 + 22)
      .attr('rx', 4).attr('fill', light).attr('display', (d) => (readable(d).passes ? 'none' : null));

    // "break" badge only in the year a series break starts (is_break_year = 1)
    tiles.select('g.chart__tile-badge').each(function (d) {
      const badge = d3.select(this).attr('display', d.raw && d.raw.is_break_year === 1 ? null : 'none');
      badge.selectAll('*').remove();
      if (d.raw && d.raw.is_break_year === 1) {
        badge.append('rect').attr('class', 'chart__badge').attr('x', size / 2 - 22).attr('y', size - PAD - 19)
          .attr('width', 44).attr('height', 16).attr('rx', 8);
        badge.append('text').attr('class', 'chart__badge-text').attr('x', size / 2).attr('y', size - PAD - 7)
          .attr('text-anchor', 'middle').text('break');
      }
    });

    attachTooltip(tiles, tooltipContent);
    tiles.on('focus.ring', (event, d) => {
      gRing.attr('display', null).attr('transform', `translate(${d.col * size},${d.row * size})`);
      gRing.selectAll('rect').attr('x', PAD).attr('y', PAD).attr('width', size - 2 * PAD)
        .attr('height', size - 2 * PAD).attr('rx', 6);
    }).on('blur.ring', () => gRing.attr('display', 'none'));

    /* stepped legend */
    const swatch = gridSize / opts.steps;
    gLegend.attr('transform', `translate(0,${gridSize + 8})`);
    gLegend.selectAll('text.chart__legend-title').data([opts.legendTitle]).join('text')
      .attr('class', 'chart__legend-title').attr('x', 0).attr('y', 12).text((d) => d);
    gLegend.selectAll('rect.chart__swatch').data(colors).join('rect')
      .attr('class', 'chart__swatch').attr('x', (d, i) => i * swatch).attr('y', 20)
      .attr('width', swatch).attr('height', 12).attr('fill', (d) => d);
    gLegend.selectAll('text.chart__legend-tick').data(d3.range(opts.steps + 1)).join('text')
      .attr('class', 'chart__legend-tick').attr('x', (i) => i * swatch).attr('y', 48)
      .attr('text-anchor', (i) => (i === 0 ? 'start' : i === opts.steps ? 'end' : 'middle'))
      .text((i) => formatInteger(Math.round(low + i * stepSize)));

    describeChart(svg, {
      title: opts.title,
      desc: `${opts.describe(data, viewState)} Use the arrow keys to move between states and territories. Press Escape to close the details.`.trim(),
      interactive: true
    });

    roving.refresh();
    if (focusedKey) {
      const target = gTiles.selectAll('.chart__tile').filter((d) => d.code === focusedKey).node();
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

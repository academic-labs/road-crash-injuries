/**
 * visualizations/sankey.js
 * C6: a Sankey (flow) diagram. Road user groups on the left, the other vehicle, person or object on
 * the right. Link width = number of people hospitalised. LAYOUT ONLY comes from d3-sankey (tutor
 * approved, coding-plan §2); drawing, labels, interaction and accessibility are written here.
 *
 * Contract (coding-plan §6): createSankey(container, options) -> { update, resize, destroy }
 *
 * update(data, viewState):
 *   data = { nodes: [{ id, label, side: 'left' | 'right', order, colorVar, edgeVar? }],
 *            links: [{ source, target, value }] }       // source and target are node ids; value > 0
 *   viewState = { selectedId }    // a left node id to emphasise; others are muted
 *
 * options: title, describe(data, viewState), height, tooltipNode({ node, links }) -> content,
 *   tooltipLink({ link }) -> content, nodeLabel(node) -> aria-label
 *
 * Keyboard: ONE Tab stop; arrow keys cycle the eleven nodes in reading order; Home/End first and
 * last; focus (or hover) highlights the connected links and opens the tooltip; Escape closes it.
 * Links are not focusable: every flow is in the node tooltips and in the table view.
 *
 */
import * as d3 from '../utils/d3.js';
import { BREAKPOINTS, cssVar } from '../utils/constants.js';
import { formatInteger, formatPercent } from '../utils/format.js';
import { attachTooltip, hideTooltip } from '../utils/tooltip.js';
import { describeChart, makeRovingFocus } from '../utils/a11y.js';
import { wrapLines } from '../utils/text.js';

const NODE_WIDTH = 14;
const NODE_PADDING = 18;
const LINE_HEIGHT_PX = 15;
const CHAR_WIDTH_PX = 6.8;
const MIN_DRAW_WIDTH_PX = 560;
const MOBILE_DRAW_WIDTH_PX = 720;

export function createSankey(container, options = {}) {
  const opts = {
    title: 'Sankey diagram',
    describe: () => '',
    height: 380,
    tooltipNode: null,
    tooltipLink: null,
    nodeLabel: null,
    ...options
  };

  const svg = d3.select(container).append('svg').attr('class', 'chart chart--sankey');
  const svgNode = svg.node();
  const root = svg.append('g').attr('class', 'chart__sankey-root');
  const gLinks = root.append('g').attr('class', 'chart__links');
  const gNodes = root.append('g').attr('class', 'chart__nodes');
  const gRing = root.append('g').attr('class', 'chart__focus-ring').attr('aria-hidden', 'true').attr('display', 'none');
  gRing.append('rect').attr('class', 'chart__ring-halo');
  gRing.append('rect').attr('class', 'chart__ring');

  let current = null;
  let lastWidth = 0;
  let lastExpanded = false;
  let lastMobile = false;

  const getItems = () => gNodes.selectAll('.chart__node').nodes();
  const roving = makeRovingFocus(svgNode, getItems);

  /** Stop labels overlapping: nudge boxes down (then back up) so each keeps clear of its neighbour. */
  function spreadLabels(items, top, bottom) {
    const sorted = [...items].sort((a, b) => a.centre - b.centre);
    let edge = top;
    sorted.forEach((item) => { item.top = Math.max(item.centre - item.height / 2, edge); edge = item.top + item.height + 2; });
    const over = edge - 2 - bottom;
    if (over > 0) sorted.forEach((item) => { item.top = Math.max(top, item.top - over); });
  }

  function draw() {
    if (!current) return;
    const width = container.clientWidth;
    if (!width) return;
    const expanded = !!container.closest('.chart-modal');
    const mobile = window.innerWidth < BREAKPOINTS.medium;
    lastWidth = width;
    lastExpanded = expanded;
    lastMobile = mobile;
    const { data, viewState } = current;

    const wasFocused = svgNode.contains(document.activeElement);
    const focusedId = wasFocused ? d3.select(document.activeElement).datum()?.id : null;

    const w = Math.max(mobile ? MOBILE_DRAW_WIDTH_PX : MIN_DRAW_WIDTH_PX, width);
    const wide = w >= 760;
    const marginLeft = wide ? (expanded ? 152 : 124) : 104;
    const marginRight = wide ? (expanded ? 224 : 190) : 150;
    const innerW = w - marginLeft - marginRight;
    const innerH = expanded
      ? Math.max(520, Math.min(680, Math.round(window.innerHeight * 0.66)))
      : opts.height;
    const lineHeight = expanded ? 18 : LINE_HEIGHT_PX;
    const charWidth = expanded ? 7.8 : CHAR_WIDTH_PX;
    svg.attr('width', w).attr('height', innerH + 16);
    root.attr('transform', `translate(${marginLeft},8)`);

    const layout = d3.sankey().nodeId((d) => d.id).nodeWidth(NODE_WIDTH).nodePadding(NODE_PADDING)
      .nodeAlign(d3.sankeyJustify).nodeSort((a, b) => a.order - b.order).extent([[0, 0], [innerW, innerH]]);
    const graph = layout({
      nodes: data.nodes.map((n) => ({ ...n })),
      links: data.links.map((l) => ({ ...l }))
    });
    const leftNodes = graph.nodes.filter((n) => n.side === 'left');
    const groupTotal = new Map(leftNodes.map((n) => [n.id, n.value]));
    // The page decides what "share" means; here it is the share of the road user group
    graph.links.forEach((l) => { l.share = (l.value / groupTotal.get(l.source.id)) * 100; });

    const selectedId = viewState.selectedId || null;
    const colorOf = (n) => cssVar(n.colorVar);
    const linkColor = (l) => cssVar(l.source.colorVar);

    /* links */
    const links = gLinks.selectAll('path.chart__link').data(graph.links, (d) => `${d.source.id}>${d.target.id}`)
      .join('path').attr('class', 'chart__link').attr('fill', 'none')
      .attr('d', d3.sankeyLinkHorizontal()).attr('stroke', linkColor)
      .attr('stroke-width', (d) => Math.max(1, d.width));
    const linkContent = (l) => (opts.tooltipLink ? opts.tooltipLink({ link: l }) : {
      title: `${l.source.label} \u2192 ${l.target.label}`,
      rows: [['People hospitalised', formatInteger(l.value)], [`Share of ${l.source.label.toLowerCase()}`, formatPercent(l.share)]]
    });
    attachTooltip(links, linkContent);

    /* nodes with their labels */
    const nodes = [...graph.nodes].sort((a, b) => (a.side === b.side ? a.y0 - b.y0 : a.side === 'left' ? -1 : 1));
    const groups = gNodes.selectAll('g.chart__node').data(nodes, (d) => d.id).join((enter) => {
      const g = enter.append('g').attr('class', 'chart__node').attr('tabindex', -1).attr('role', 'img');
      g.append('rect').attr('class', 'chart__node-rect');
      g.append('text').attr('class', 'chart__node-label');
      return g;
    });
    groups.attr('aria-label', (d) => (opts.nodeLabel ? opts.nodeLabel(d)   // A11Y: every focusable node is named
      : `${d.label}: ${formatInteger(d.value)} people`));
    groups.select('rect.chart__node-rect').attr('x', (d) => d.x0).attr('y', (d) => d.y0)
      .attr('width', (d) => d.x1 - d.x0).attr('height', (d) => Math.max(1, d.y1 - d.y0))
      .attr('fill', (d) => (d.side === 'left' ? colorOf(d) : cssVar('--color-muted')))
      .attr('stroke', (d) => (d.edgeVar ? cssVar(d.edgeVar) : cssVar('--color-surface')));

    // Labels: name (wrapped) and the total; kept apart so small neighbouring nodes do not collide
    const maxChars = (side) => Math.floor(((side === 'left' ? marginLeft : marginRight) - 14) / charWidth);
    const boxes = nodes.map((n) => {
      const lines = [...wrapLines(n.label, maxChars(n.side)), formatInteger(n.value)];
      return { node: n, lines, height: lines.length * lineHeight, centre: (n.y0 + n.y1) / 2 };
    });
    ['left', 'right'].forEach((side) => spreadLabels(boxes.filter((b) => b.node.side === side), 0, innerH));
    const boxById = new Map(boxes.map((b) => [b.node.id, b]));
    groups.select('text.chart__node-label')
      .attr('x', (d) => (d.side === 'left' ? d.x0 - 8 : d.x1 + 8))
      .attr('y', (d) => boxById.get(d.id).top + 11)
      .attr('text-anchor', (d) => (d.side === 'left' ? 'end' : 'start'))
      .each(function (d) {
        const box = boxById.get(d.id);
        d3.select(this).selectAll('tspan').data(box.lines).join('tspan')
          .attr('x', d.side === 'left' ? d.x0 - 8 : d.x1 + 8)
          .attr('dy', (line, i) => (i === 0 ? 0 : lineHeight))
          .attr('class', (line, i) => (i === box.lines.length - 1 ? 'chart__node-total' : null))
          .text((line) => line);
      });

    /* emphasis: a selected road user group, or the links of the focused/hovered node */
    function applyEmphasis(activeId) {
      svg.classed('has-active', !!activeId);
      links.classed('is-active', (l) => !!activeId && (l.source.id === activeId || l.target.id === activeId))
        .classed('is-selected', (l) => !activeId && !!selectedId && l.source.id === selectedId)
        .classed('is-muted', (l) => !activeId && !!selectedId && l.source.id !== selectedId);
      groups.classed('is-muted', (n) => !activeId && !!selectedId && n.side === 'left' && n.id !== selectedId);
    }
    applyEmphasis(null);

    const nodeContent = (n) => {
      if (opts.tooltipNode) {
        return opts.tooltipNode({ node: n, links: [...n.sourceLinks, ...n.targetLinks] });
      }
      const flows = n.side === 'left' ? n.sourceLinks : n.targetLinks;
      return {
        title: n.label,
        rows: flows.map((l) => {
          const other = n.side === 'left' ? l.target : l.source;
          return [other.label, `${formatInteger(l.value)} (${formatPercent(l.share)})`];
        }),
        note: `Total: ${formatInteger(n.value)} people hospitalised`
      };
    };
    attachTooltip(groups, nodeContent);
    groups.on('pointerenter.flow focus.flow', (event, d) => applyEmphasis(d.id))
      .on('pointerleave.flow blur.flow', () => applyEmphasis(null));

    // A11Y: dual-tone focus ring around the focused node
    groups.on('focus.ring', (event, d) => {
      gRing.attr('display', null);
      gRing.selectAll('rect').attr('x', d.x0 - 3).attr('y', d.y0 - 3).attr('width', d.x1 - d.x0 + 6)
        .attr('height', Math.max(1, d.y1 - d.y0) + 6).attr('rx', 3);
    }).on('blur.ring', () => gRing.attr('display', 'none'));

    describeChart(svg, {
      title: opts.title,
      desc: `${opts.describe(data, viewState)} Use the arrow keys to move between the ${graph.nodes.length} boxes. Each box lists its flows. Press Escape to close the details.`.trim(),
      interactive: true
    });

    roving.refresh();
    if (focusedId) {
      const el = gNodes.selectAll('.chart__node').filter((d) => d.id === focusedId).node();
      if (el) el.focus({ preventScroll: true });
    }
  }

  return {
    update(data, viewState = {}) { current = { data, viewState }; draw(); },
    resize() {
      const expanded = !!container.closest('.chart-modal');
      const mobile = window.innerWidth < BREAKPOINTS.medium;
      if (current && (container.clientWidth !== lastWidth || expanded !== lastExpanded || mobile !== lastMobile)) draw();
    },
    destroy() { roving.destroy(); hideTooltip(); svg.remove(); }
  };
}

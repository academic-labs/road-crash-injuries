/**
 * main.js
 * Runs on every page. Three jobs:
 *   1. Measure the sticky header (+ chapter controls) and publish the heights as CSS variables,
 *      so scroll-padding-top always clears them (focus is never hidden under a sticky bar).
 *   2. Keep the nav <details> open at >= 768px and collapsed below.
 * 3. Fill <span data-stat="ID" data-format="FORMAT"> tokens from stats.js (only on pages that have them).
 *
 */
import { BREAKPOINTS } from './utils/constants.js';

// A11Y: dynamic sticky height, so anchors and focused elements are never covered
function watchStickyHeight() {
  const header = document.querySelector('.site-header');
  const controls = document.querySelector('.chapter-controls');
  const root = document.documentElement;

  const update = () => {
    const headerHeight = header ? header.offsetHeight : 0;
    const controlsHeight = controls ? controls.offsetHeight : 0;
    root.style.setProperty('--header-height', `${headerHeight}px`);
    root.style.setProperty('--sticky-height', `${headerHeight + controlsHeight}px`);
  };

  const observer = new ResizeObserver(update);
  [header, controls].filter(Boolean).forEach((el) => observer.observe(el));
  update();
}

function syncNav() {
  const nav = document.querySelector('details.site-nav');
  if (!nav) return;
  const query = window.matchMedia(`(min-width: ${BREAKPOINTS.medium}px)`);
  const sync = () => { nav.open = query.matches; };
  query.addEventListener('change', sync);
  sync();
}

// Load stats.js only when the page has tokens, so other pages do not fetch every CSV
function fillStatTokens() {
  if (!document.querySelector('[data-stat]')) return;
  import('./utils/stats.js').then(({ applyStatTokens }) => applyStatTokens(document));
}

watchStickyHeight();
syncNav();
fillStatTokens();

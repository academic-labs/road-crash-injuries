// Single place to pin the D3 version. Every module imports D3 from here.
// Vendored from jsDelivr (see assets/vendor/README.md) so the site has no runtime CDN
// dependency: layout by d3-sankey (0.12.3), core d3 (7.9.0).
export * from '../../vendor/d3@7.9.0.esm.js';
export {
  sankey,
  sankeyLinkHorizontal,
  sankeyJustify
} from '../../vendor/d3-sankey@0.12.3.esm.js';

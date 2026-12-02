# Vendored JavaScript dependencies

The site runs entirely offline from GitHub Pages: these files replace the runtime
jsDelivr CDN imports, so a CDN outage can never leave the site blank. ES module
imports cannot use Subresource Integrity, which is the other reason the code is
vendored instead of hot-linked.

| File(s) | Package | Source | Licence |
| --- | --- | --- | --- |
| `d3@7.9.0.esm.js` and the `d3-*` / helper `.esm.js` files it re-exports | d3 7.9.0 | <https://cdn.jsdelivr.net/npm/d3@7.9.0/+esm> | BSD-3-Clause (ISC for delaunator / robust-predicates) |
| `d3-sankey@0.12.3.esm.js`, `d3-array@2.3.1.esm.js`, `d3-shape@1.3.5.esm.js`, `d3-path@1.0.7.esm.js` | d3-sankey 0.12.3 | <https://cdn.jsdelivr.net/npm/d3-sankey@0.12.3/+esm> | BSD-3-Clause |

The files are exactly what jsDelivr's `+esm` build serves, with the absolute
`/npm/...+esm` URLs rewritten to relative filenames; each file keeps the versions
jsDelivr resolved for that package, so some sub-packages appear more than once
(the versions differ). The one import point for site code is
`assets/js/utils/d3.js`.

To regenerate or upgrade: `python3 scripts/vendor_d3.py` (update `ROOTS` first),
then update the table above and the pinned version comment in `d3.js`.

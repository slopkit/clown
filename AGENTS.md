# Clown (SlopKit UI): agent rules

`docs/guide.md` covers the layout, the dev server, the docs site, the build and the deploy. Work on the docs site or component reference pages is the `clown-docs` skill.

## Library design

- Break APIs, tokens and markup freely when a redesign calls for it: backwards compatibility is not required.
- The library serves from ui.slopkit.dev (importmap and CSS) only, never from jsDelivr or another third-party CDN.
- Library paths (`/slopkit-ui.css`, `/themes/*`, `/fonts/*`, `/core/*`, `/<category>.js`, `/<category>/vk-*.js`) are a public API every SlopKit site imports: keep them where they are. `ci/verify-site.mjs` checks them.
- Nothing under `packages/` imports `@slopkit/brand`.

## Components

- Prevent FOUC in the library (`slopkit-ui.css`), never with a demo-only fix in a page. Content-bearing tags stay readable while undefined or under `html.no-js`; interactive elements and overlays stay cloaked until defined.
- Define accessibility styles used inside shadow DOM (`.sr-only` and the like) in each component's shadow styles: global CSS does not reach them.
- Read breakpoints from the `--vk-breakpoint-*` tokens, never hardcoded values. CSS variables do not work in `@media` or `@container`, so `core/vk-breakpoints-init.js` mirrors them as `html[data-vk-bp-*]`.
- An element cannot match its own `@container` query. For a self-responsive component put `container-type` on `:host` and the responsive layout on an inner wrapper (`vk-row` flexes an inner `.row`); `vk-table` toggles a JS-set `data-stacked` instead.
- Responsive table stacking belongs to `vk-table` (`stack-sm`), not to page-level dual markup or another component.
- Charts use a transparent background and take their colours from the design tokens, never an ECharts built-in theme.
- Theme editor: the shared header picker sets the global theme everywhere, editor chrome included. Token edits and sidebar presets change only the live preview and the working theme, which is captured against a clean base: strip the global override before `captureCurrentTheme()`, or exports come out incomplete.

## Generated files

`node rebuild.js` regenerates the docs catalog, the theme stylesheets, the component sidecars, the Topcoat wrappers and the agent skills in `.cursor/skills/slopkit-ui/categories/` from the `@vk-component` doc blocks. Edit the doc blocks and rerun it, rather than editing the output. Internal chrome components (`vk-site-*`) carry plain comments, not `@vk-component`, and stay out of `docs-categories.js`, so the catalog, docs and skills leave them out.

---
status: draft
mr_iid: 63
---
# Split the theme editor utilities by responsibility

Status: draft (kit::spec). Scope: [`vk-theme-editor.js`](../../../packages/components/core/vk-theme-editor.js) and the modules split out of it.

## Problem Statement

[`vk-theme-editor.js`](../../../packages/components/core/vk-theme-editor.js) is 1149 lines and is the only module for the whole theme system. It holds config flags and token overrides, colour conversion and contrast math, DOM override handling and CSS/JSON export and import, saved-theme storage in `localStorage`, palette generation with 29 preset definitions, the preview `postMessage` bridge, and small token diff and merge helpers.

The 29 presets in that file drive the 29 committed stylesheets in [packages/components/themes](../../../packages/components/themes/). Adding a preset such as Quickpage, Narc, Hoard, Gawk, Mem, Reftag, or Hurl means editing the same module that holds storage and preview code, and nothing in the file marks which part is safe in Node.

The callers already split along that line without saying so. [build-themes.mjs](../../../packages/components/build-themes.mjs) and [generate.mjs](../../../packages/topcoat/generate.mjs) run in Node and import preset data and CSS export from the same entry that browser callers use for DOM, storage, and preview helpers ([vk-all.js](../../../packages/components/vk-all.js), [vk-site-chrome.js](../../../packages/components/core/vk-site-chrome.js), the [theme editor page](../../../apps/docs/src/pages/theme-editor/index.astro), its preview iframe, and the docs demos). The pure preset and colour code stays Node-safe only by convention, so one top-level `document` or `localStorage` reference breaks the theme build.

## Solution

Keep `core/vk-theme-editor.js` as the stable public entry and re-export barrel, and move the pure config, colour, and preset code into three focused modules behind it. A preset addition then edits a module that holds preset data and palette math only, colour math gets its own module and tests, and the DOM side stays in the entry. Every import path and exported name used today keeps working.

## Delivery shape

- Size: tiny
- Shape: single-task
- Rationale: one module split with an unchanged public entry, behaviour-pinning tests, and regenerated build assets, shipped as one task.

## User Stories

1. As a maintainer adding a theme preset, I want preset data and palette math in their own module, so adding a preset does not touch storage or preview code.
2. As a maintainer changing colour contrast or palette generation, I want colour math in a DOM-free module with direct tests, so colour changes get a focused review.
3. As a maintainer changing the editor UI, storage, or preview protocol, I want the DOM-side code in the entry module, so preset additions do not touch it.
4. As a host page, docs page, demo, or Node build script, I want every existing import from the theme editor entry to keep working, so no caller path or export changes.
5. As a Node build script, I want the pure modules to import with no browser globals, so I can use preset and colour data without a DOM.

## Implementation Decisions

1. The public entry stays `packages/components/core/vk-theme-editor.js`. Three new modules live beside it under the existing public `/core/*` paths:
   - `core/vk-theme-config.js` holds corner styles, the default and normalised theme config, config-to-root-token mapping, config token names, config flags recovered from tokens, and theme override resolution.
   - `core/vk-theme-color.js` holds hex/rgb/hsl conversion, colour mixing, colour normalisation, WCAG luminance, and contrast ratio.
   - `core/vk-theme-presets.js` holds palette builders, product accents, preset definition and the preset list, preset lookup, swatch tokens and helpers, merge-with-base, and random theme generation. It imports config and colour.
2. The entry keeps the DOM side: override `<style data-vk-theme-override>` apply and clear, computed-token capture, CSS/JSON export, CSS parse and import, saved-theme storage, the preview `postMessage` bridge and its message aliases, token diff and merge, and the download helper. It imports the three modules and re-exports every name the entry exported before the split, including `TOKEN_GROUPS`, `ALL_TOKEN_NAMES`, and `STORAGE_KEY` from [vk-theme-tokens.js](../../../packages/components/core/vk-theme-tokens.js). The entry's export list is the same 45 names before and after the split.
3. A helper shared between two new modules is exported by the pure module that owns it and not re-exported from the entry unless it was public before, so the entry's export list neither grows nor shrinks.
4. Dependencies flow one way: config and colour are independent leaves, presets imports config and colour, the entry imports all three. No module imports the entry.
5. Config, colour, and presets evaluate in Node with no `window`, `document`, or `localStorage` access at module evaluation time. Browser access stays inside functions of the entry. The entry stays importable in Node so [build-themes.mjs](../../../packages/components/build-themes.mjs) can keep calling its CSS export.
6. Nothing observable changes: exported names, argument order, defaults, return shapes, preset ids, values, and order, the storage key `slopkit-ui-themes`, the override style attribute and emitted selectors, the preview message types `vk-theme-apply` and `vk-theme-preview-ready`, and the bytes of the 29 committed theme stylesheets.
7. Callers keep importing the existing entry: vk-all, vk-site-chrome, the docs theme editor, the preview iframe, docs demos, build-themes, and the topcoat generator. The guide, the themes docs page, and the theme editor page comment change only where they say presets live; no docs page changes its import path.
8. `node rebuild.js` regenerates the Topcoat copies of every core module reachable from vk-all and the generated Rust asset table. The new copied modules and generated file are committed with the split. `vk-theme-tokens.js` and its metadata are not touched.

## Testing Decisions

- The public seam is `core/vk-theme-editor.js` imported in jsdom, using the existing vitest and jsdom setup in [packages/components/tests](../../../packages/components/tests/). Tests import only from that entry, so a lost or renamed re-export fails the suite.
- Characterisation tests pin current behaviour before the move: preset ids, order, and count (29), exported CSS for a representative preset, override CSS and apply/clear in jsdom, config flag round trips, colour conversions and contrast ratio, saved-theme save/load/delete, the preview message shape, and an export inventory that every pre-split export is still exported with the same kind.
- The pure modules also get direct tests with no DOM use, covering colour math, config round trips, preset order and count, and the random theme range.
- The build check is `node rebuild.js`: the first run changes only the new copied core modules and the generated Rust asset table, a second run reports 0 changed files, `git diff` on the committed theme stylesheets is empty, and importing the preset module in Node prints 29 presets.
- No test asserts the internal call order of a private module.

## Out of Scope

- Any change to theme values, preset ids or order, token names, CSS output, storage keys or migrated records, or the preview protocol.
- Changing the theme editor UI or its controls, or any docs page beyond the lines that say where presets live.
- Moving `vk-theme-tokens.js` or changing its token metadata.
- Splitting `vk-site-chrome.js` or the chat package.
- Adding a theme, a token, or a validation rule.

## Further Notes

- Rejected: keeping one module with section banners. It does not separate Node-safe preset data from browser code, does not let tests import the pure half, and preset additions still touch the storage and preview module.
- The `vk-chart` refresh inside `subscribeThemePreview` stays in the entry untouched.
- [ci/verify-site.mjs](../../../ci/verify-site.mjs) checks that `core/vk-theme-editor.js` exists at its public path. No public path is removed or renamed.

---
status: draft
mr_iid: 63
---
# Split the theme editor utilities by responsibility

Status: draft (kit::spec). Scope: `packages/components/core/vk-theme-editor.js` and its callers.

## Problem Statement

`packages/components/core/vk-theme-editor.js` is 1149 lines and is the single public module for the theme system. It holds five jobs that change for different reasons:

- config flags and token overrides (`normalizeThemeConfig`, `configToRootTokens`, `CONFIG_TOKEN_NAMES`, `resolveThemeOverrides`, lines 16–118);
- colour conversion and contrast math (lines 120–223);
- DOM apply/export/import (`applyThemeOverrides`, `themeOverrideCss`, `exportThemeCss`, `exportThemeJson`, `importTheme`, lines 223–415);
- saved-theme storage in `localStorage` (lines 417–488);
- random palette generation and the 29 preset definitions (`buildThemePalette`, `PRODUCT_ACCENTS`, `THEME_PRESETS`, swatch helpers, lines 491–1073);
- the preview `postMessage` bridge and small diff/merge/download helpers (lines 1074–1149).

The history shows which part changes most often. Presets are added as products launch: six recent commits to this file (`Add the Quickpage theme preset`, `Add Narc, Hoard, Gawk, Mem, Reftag and Hurl theme presets`, and four earlier preset commits) each edited a preset entry inside the same file that holds storage, DOM CSS generation, colour math, and the preview protocol. Adding one preset currently means opening a 1149-line file and scrolling past unrelated browser code.

The callers split across the same boundaries without saying so. `packages/components/build-themes.mjs` runs in Node and imports only `THEME_PRESETS` and `exportThemeCss`; `apps/docs/src/pages/theme-editor/index.astro` imports the editor's DOM, storage, preset, and colour helpers together; `vk-site-chrome.js` imports preset lookup, swatch, CSS cache, and apply/clear helpers; `vk-all.js`, docs demos, and the preview iframe import through the same path. The pure data side is only safe in Node by accident: nothing in the module marks which half must stay free of `document` and `localStorage`.

The public path `/core/vk-theme-editor.js` and every export it carries are a contract: the library serves them from ui.slopkit.dev and `vk-all.js` re-exports a subset. The split must keep that entry point and those names.

## Solution

Keep `core/vk-theme-editor.js` as the stable public entry point, but turn it into the DOM-side composition and re-export barrel for three smaller pure-or-focused modules:

- **`core/vk-theme-config.js`** — theme config flags and token overrides: `CORNER_STYLES`, `DEFAULT_THEME_CONFIG`, `normalizeThemeConfig`, `configToRootTokens`, `CONFIG_TOKEN_NAMES`, `configTokensToFlags`, `resolveThemeOverrides`. No DOM.
- **`core/vk-theme-color.js`** — colour utilities: hex/rgb/hsl conversion, mixing, normalisation, WCAG luminance and contrast. No DOM.
- **`core/vk-theme-presets.js`** — palette builders, `PRODUCT_ACCENTS`, `definePreset`, `THEME_PRESETS`, `getThemePreset`, `listThemePresets`, `THEME_SWATCH_TOKENS`, `mergeThemeWithBase`, `getThemeSwatchColors`, `generateRandomTheme`. Imports config and colour; no DOM or storage.

`core/vk-theme-editor.js` keeps the DOM-side pieces: override `<style>` application, computed-token capture, CSS/JSON export and import, saved-theme storage, the preview bridge, `diffTokens`, `mergeThemes`, and `downloadFile`. It imports what it needs from the three modules and re-exports every public name those modules held, so a caller importing from `core/vk-theme-editor.js` sees no change. `core/vk-theme-editor.js` may also re-export `TOKEN_GROUPS`, `ALL_TOKEN_NAMES`, and `STORAGE_KEY` from `core/vk-theme-tokens.js` as it does today.

Dependency direction is one way: colour and config are independent leaves, presets imports config and colour, the editor imports all three. No module imports the editor.

## Why the current shape blocks change

- A preset change and a storage/preview change cannot be reviewed or tested on their own; both edit one file.
- The Node build script (`build-themes.mjs`) cannot express "I need only the pure preset data"; it depends on the whole module staying free of top-level browser access.
- The preset data is indistinguishable from the editor's DOM effects in the docs and in `vk-all.js`, so a reader cannot tell which exports a Node tool may call.

## User Stories

1. As a maintainer adding a theme preset, I want to edit a module that holds preset data and palette math only, so I do not scroll past storage and preview code to add one entry.
2. As a maintainer changing colour contrast or palette generation, I want the pure math in one module with direct unit tests, so a preset edit and a colour-math change are separate reviews.
3. As a maintainer changing the editor's UI, storage, or preview protocol, I want the DOM-side code in one module, so preset additions do not touch it.
4. As a host page or the docs app, I want every existing import from `@slopkit/core/vk-theme-editor.js` to keep working unchanged, so no page or skill path moves.

## Implementation Decisions

- The public entry stays `packages/components/core/vk-theme-editor.js`. The new files live beside it in `packages/components/core/` and are served under `/core/*` by the existing copy pipeline; the old paths and exports are kept.
- Re-export every removed name from `vk-theme-editor.js`, including aliases `PREVIEW_MSG` and `PREVIEW_READY_MSG` and the `TOKEN_GROUPS`/`ALL_TOKEN_NAMES`/`STORAGE_KEY` re-exports. Names, argument order, defaults, and return shapes stay identical.
- Keep the theme editor's persistent storage key (`slopkit-ui-themes` in `vk-theme-tokens.js`), the applied `<style data-vk-theme-override>` shape, the preview message types (`vk-theme-apply`, `vk-theme-preview-ready`), and every CSS selector emitted by `themeOverrideCss`/`exportThemeCss` unchanged.
- The pure modules (`vk-theme-config.js`, `vk-theme-color.js`, `vk-theme-presets.js`) must import cleanly in Node with no `window`, `document`, or `localStorage` access at module evaluation time, because `build-themes.mjs` and `rebuild.js` import them directly.
- `node rebuild.js` regenerates the Topcoat copies of every `core/*.js` module and `packages/topcoat/src/generated.rs`; commit those generated files with the move.
- Do not change `vk-theme-tokens.js`, any preset's values or order, any exported signature, or any caller's import path.

## Migration Order

1. **Pin the behaviour.** Add characteristic unit tests for the public module in `packages/components/tests/` before moving anything: each preset id/order, `exportThemeCss` for a representative preset, `themeOverrideCss` and `applyThemeOverrides`/`clearThemeOverrides` in jsdom, config flag round trips, colour conversions/contrast, storage save/load/delete, and the preview message shape. Record the committed `themes/*.css` bytes as the build check (`node rebuild.js` must leave them unchanged).
2. **Extract config.** Move the config flag helpers to `vk-theme-config.js`, re-export them from the editor, run the component tests and `node rebuild.js`.
3. **Extract colour.** Move the colour utilities to `vk-theme-color.js`, re-export them, run the tests and `node rebuild.js`.
4. **Extract presets.** Move palette builders, presets, swatch/merge/random helpers to `vk-theme-presets.js`, re-export them, run the tests and `node rebuild.js`, and confirm `themes/*.css` and the generated Topcoat assets moved only as copied files.
5. **Verify the public surface.** A test (or a script assertion) checks that every export present on `vk-theme-editor.js` before the split is still exported with a function/value of the same kind. Update `docs/guide.md` and the theme-editor page comment only to name the new module layout; docs pages keep importing `@slopkit/core/vk-theme-editor.js`.

## Risks

- **Circular imports.** Presets need config and colour; keeping dependency direction one way (`config`/`color` → `presets` → `editor`) avoids a cycle. Check by importing `vk-theme-presets.js` directly in Node.
- **Breaking the public export surface.** Apps and demos import named exports through `vk-theme-editor.js`, and `vk-all.js` re-exports a subset. Check with the export-surface assertion and by grepping `@slopkit/core/vk-theme-editor.js` and `vk-all.js`.
- **Preset or CSS drift.** `THEME_PRESETS` order and values drive 29 committed theme files and the Topcoat theme copies. Check: `node rebuild.js` reports 0 changed files after the initial regeneration, and `git diff -- packages/components/themes` is empty.
- **Node build path.** `build-themes.mjs` imports the preset module in Node; any top-level browser access breaks rebuild and CI. Check: `node -e "import('./packages/components/core/vk-theme-presets.js')"` and `node rebuild.js`.
- **Topcoat generated files.** New core modules change the bundled module list and `src/generated.rs`; CI's `topcoat:generated` job checks them. Commit the regenerated files and keep `node rebuild.js` idempotent.

## Testing Decisions

- The public seam is `core/vk-theme-editor.js` in jsdom: tests import from that path only, so a lost re-export fails the suite.
- Pure modules also get direct Node-friendly tests for the colour math, config round trips, preset list/order, and `generateRandomTheme` range.
- `node rebuild.js` is the build-time check for preset data: generated theme CSS and Topcoat assets must be unchanged except for the copied module files and `src/generated.rs` entries.
- No test asserts a private module's internal call order.

## Out of Scope

- Any change to theme values, preset ids/order, token names, CSS output, storage keys/migrated records, or the preview protocol.
- Changing the theme editor UI, its controls, or `apps/docs` pages.
- Moving `vk-theme-tokens.js` or changing its token metadata.
- Splitting `vk-site-chrome.js` or the chat package.
- Adding a theme, a token, or a validation rule.

## Acceptance Criteria

- `packages/components/core/vk-theme-editor.js` imports from `vk-theme-config.js`, `vk-theme-color.js`, and `vk-theme-presets.js` and re-exports every export it had before the split; no import path or exported name changes for callers.
- The three new modules import without a DOM or `localStorage` at module evaluation and are safe for `build-themes.mjs` in Node.
- `packages/components` tests pass, `node rebuild.js` regenerates only the expected copied module assets and `packages/topcoat/src/generated.rs`, and a second `node rebuild.js` reports 0 changed files.
- The 29 committed theme stylesheets are byte-identical before and after.
- `vk-all.js`, the docs theme editor, the preview iframe, and the docs demos keep loading through `@slopkit/core/vk-theme-editor.js`.

## Proof

- `cd packages/components && npm test` (existing tests plus the new theme-editor characterisation tests) is green.
- `node rebuild.js` twice: first run changes only the new `packages/topcoat/assets/js/core/*` copies and `packages/topcoat/src/generated.rs`; second run reports `0 files changed`; `git diff -- packages/components/themes` is empty.
- `node -e "import('./packages/components/core/vk-theme-presets.js').then(m => console.log(m.THEME_PRESETS.length))"` prints the same preset count in Node.
- A grep of `@slopkit/core/vk-theme-editor.js` and `vk-all.js` finds no changed import.
- Build/check of `apps/docs` and `ci/topcoat-test.sh` are run where the toolchain is available; they are not part of this spec's local proof if bun/cargo are absent.

## Further Notes

The theme editor's `vk-chart` refresh in `subscribeThemePreview` calls `_renderChart` on elements in the preview; that stays in the editor module and is untouched. The module's current exports are re-exported wholesale from the editor entry, so this split does not need to touch `vk-all.js` or the docs pages.

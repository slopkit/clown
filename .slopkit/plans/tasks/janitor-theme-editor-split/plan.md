---
title: Theme editor config, colour, and preset code import without a DOM
status: "status::draft"
kind: task
spec: janitor-theme-editor-split
source_mr_iid: 63
mr_iid: 63
---
# Theme editor config, colour, and preset code import without a DOM

**Outcome:** preset additions and colour changes happen in DOM-free modules behind the unchanged `core/vk-theme-editor.js` entry, Node builds and tests import them without a browser, and every existing caller and stylesheet output stays as it is.
**Spec:** [janitor-theme-editor-split](../../../specs/janitor-theme-editor-split/SPEC.md), Implementation Decisions 1–8.

## Problem and evidence

[`packages/components/core/vk-theme-editor.js`](../../../packages/components/core/vk-theme-editor.js) is 1149 lines and holds config flags and token overrides (lines 16–118), colour conversion and contrast math (120–223), DOM override apply and CSS/JSON export (223–415), `localStorage` storage (417–488), palette generation with the 29 presets (491–1073), and the preview `postMessage` bridge (1074–1149).

Six recent commits added a preset each, and every one edited this same file. `packages/components/build-themes.mjs` and `packages/topcoat/generate.mjs` import the module from Node alongside browser callers (`vk-all.js`, `vk-site-chrome.js`, the docs theme editor and its preview iframe). The pure preset and colour code stays Node-safe only by convention, so a single top-level `document` or `localStorage` reference breaks `node rebuild.js` and the CI `topcoat:generated` job.

## In scope

- `core/vk-theme-editor.js` stays the public entry, keeps the DOM, storage, and preview code, and re-exports every name it exports today: the 3 names from `vk-theme-tokens.js` plus 42 of its own, 45 in total, with no addition.
- Three modules beside the entry carry the pure code, with the boundaries the spec sets: config (corner styles, default and normalised config, root-token mapping, config token names, flags recovered from tokens, override resolution), colour (hex/rgb/hsl conversion, mixing, normalisation, luminance, contrast ratio), and presets (palette builders, product accents, the 29 presets and their lookup, swatch helpers, merge-with-base, random theme). Presets imports config and colour.
- Config, colour, and presets load in Node with no `window`, `document`, or `localStorage` at module evaluation. Browser access stays inside entry functions, and the entry itself stays importable in Node.
- Observable behaviour is unchanged: 29 byte-identical `themes/*.css` files, preset ids, names, descriptions, and order, the storage key `slopkit-ui-themes`, the override style attribute and emitted selectors, the preview message types `vk-theme-apply` and `vk-theme-preview-ready`, and override CSS round trips.
- Callers keep importing `core/vk-theme-editor.js`. The guide, the themes docs page, and the theme editor page comment change only where they name where presets live.
- The output of `node rebuild.js` is committed: the new core modules copied into the topcoat crate and the regenerated Rust module table.

## Out of scope

- Any change to theme values, token names, CSS output, the `localStorage` schema, the CSS-import parser, the preview origin check, or the theme editor UI.
- New public import paths, or moving `vk-theme-tokens.js`, `vk-site-chrome.js`, or the chat package.
- Any change to the paths `ci/verify-site.mjs` checks.

## Risks and unknowns

- A top-level browser global in a new module passes jsdom tests and fails only in Node. Check: import each new module and the entry in a plain `node` child process, then run `node rebuild.js`. Fallback: keep the browser lookup inside an entry function, or take the document as an argument.
- The barrel can lose a re-export or turn a constant into a wrapper without any call site noticing until runtime. Check: an export inventory test that imports the entry and compares names and kinds against the 45-name pre-split list, and asserts nothing new is exported. Fallback: restore the re-export on the entry; do not widen a new module's public use.
- A helper shared between a new module and the entry can tempt a new module to import the entry, creating a cycle that pulls browser code into Node. Check: import each new module alone in Node and inspect its imports for the entry. Fallback: export the helper from the leaf module that owns it.
- The generated topcoat copies go stale, because `packages/topcoat/generate.mjs` follows relative imports from `vk-all.js` and rewrites the embedded module table in `src/generated.rs`. Check: `node rebuild.js`, commit the regenerated files, run it again and see `git status --porcelain -- packages/topcoat` empty. Fallback: regenerate; do not hand-edit copied modules.
- The docs site imports the entry through the importmap, and its relative imports resolve under `/core/` at runtime. Check: the review deploy's theme editor and preview iframe load with no failed request, and `ci/verify-site.mjs` passes. Fallback: the new modules sit beside the entry under `core/`, which the site copy already takes wholesale.

## Dependencies

None.

## Approach

Three new modules sit behind the existing entry: config and colour are leaves with no import of each other or the entry, presets imports config and colour, and the entry imports all three and re-exports their public names beside the existing `vk-theme-tokens.js` re-exports. The entry keeps the DOM override style element, computed-token capture, CSS and JSON export and import, `localStorage` storage, the preview bridge, token diff and merge, and the download helper, so `build-themes.mjs` keeps importing preset data and CSS export from one Node-safe entry.

Pin behaviour through the public entry before moving anything. The same suite then runs unchanged across the split, so a lost export, a reordered preset, a changed stylesheet, or changed override CSS fails at the move instead of in a later preset commit. The existing `packages/components` vitest setup covers the jsdom cases; the pure-module tests run under vitest's node environment so a jsdom default cannot hide a browser reference. Tests import the public entry for entry behaviour and the pure modules directly for their own interfaces. No test asserts private helpers or call order.

## Acceptance criteria

- Given a plain Node process with no DOM, when each new module and `core/vk-theme-editor.js` are imported, then the imports succeed and expose `THEME_PRESETS`, `exportThemeCss`, and the other pre-split exports without touching a browser global at load time.
- Given a caller imports any pre-split name from `core/vk-theme-editor.js`, when the module loads after the split, then all 45 names exist with the same kind (function, constant, frozen object) and the entry exports nothing new.
- Given the 29 presets, when `node rebuild.js` regenerates the theme stylesheets, then `packages/components/themes/*.css` are byte-identical and preset ids, names, descriptions, and order match.
- Given a theme with config flags and token overrides, when it is applied to a jsdom document, exported to CSS and JSON, imported back, and saved, loaded, and deleted, then the style element attribute, emitted selectors, storage key, stored record fields, and round-tripped tokens match pre-split behaviour.
- Given the preview bridge, when the editor posts a theme and the preview subscribes, then the message types `vk-theme-apply` and `vk-theme-preview-ready`, the origin check, and the `vk-chart` refresh behave as before.
- Given a maintainer adds or edits a preset, when they change preset data, then the edit stays inside the presets module and touches no DOM, storage, or preview code.
- Given the docs theme editor and its preview iframe on the built site, when they load, then they import `core/vk-theme-editor.js` and its relative imports resolve from `/core/` with no failed request, and no docs page changes its import path.
- Given the guide, the themes docs page, and the theme editor page comment, when they name where presets live, then each points at the presets module.

## Proof

- `cd packages/components && npm test`: the new tests pass against the pre-split entry, except the checks that import the new modules, which can only run after the move; the existing tests stay green.
- The export inventory check reports the same 45 names and kinds before and after. `node -e "import('./packages/components/core/vk-theme-editor.js')"` and the same for each new module run in plain Node with no DOM.
- `node rebuild.js` writes only the new topcoat core copies and `src/generated.rs`; a second run leaves `git status --porcelain -- packages/topcoat` empty; `git diff -- packages/components/themes` is empty; the module count printed by `packages/topcoat/generate.mjs` matches the copied files.
- The `topcoat:generated` job passes on the MR, the review deploy's theme editor and preview iframe load with no 404 in the network log, and `ci/verify-site.mjs` passes on the assembled site.
- The random palette range and contrast threshold tests pass on the colour and preset modules under the node environment.

## Open decisions

None.

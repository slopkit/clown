---
title: Command palette keeps its search, outside click, and opt-outs
status: "status::draft"
kind: task
parent: janitor-overlay-lifecycle
spec: janitor-overlay-lifecycle
source_mr_iid: 76
split_from_mr_iid: 76
mr_iid: 92
blocked_by: 91
---
**Outcome:** `vk-command-palette` opens and closes through the shared lifecycle with no Tab trap and no focus restore, keeps focusing its search input, its search keys, and its outside-click close, and still emits `vk-open` on every open path, including connecting with `open` set and setting the attribute.
**Spec:** [janitor-overlay-lifecycle](../../../specs/janitor-overlay-lifecycle/SPEC.md), implementation decision 4.

## Problem and evidence

[vk-command-palette.js](../../../packages/components/navigation/vk-command-palette.js) is the last overlay element on its own open and close code. It imports `resolveOpenAttributeChange`, `animateOverlayClose`, `lockScroll`, and `unlockScroll`, registers its shadow `click`, `input`, and `keydown` listeners and its document `mousedown` and `keydown` listeners in `connectedCallback`, removes them in `disconnectedCallback`, resolves the `open` attribute in `attributeChangedCallback`, and carries its own `close`, `_onOpen`, and `_onClose`.

Its differences are intended and several. It traps no Tab and never saves or restores the previously focused element, the only element of the eight with both opt-outs. It focuses its own search input on the next animation frame and clears its value there. It emits `vk-open` from `_onOpen`, so an attribute open or a connect with `open` set emits it, unlike the modal and drawer, and it has no `show()` method. Its document keydown handler stops propagation on Escape before closing. It registers a document `mousedown` listener for the outside click. It closes through `animateOverlayClose` on `.backdrop` and `.panel` with the 400 ms fallback, refreshes results on open and close, and keeps its shadow arrow and Enter keys, input debounce, item selection, and `options`, `recents`, and `debounce` attribute handling.

None of this is pinned by a test. [`tests/vk-overlay-focus.test.js`](../../../packages/components/tests/vk-overlay-focus.test.js) imports the tag only to check that it is defined, and the `e2e` overlays scenario exercises `vk-modal` and `vk-confirm` only. A switch that adds a Tab trap or focus restore, moves `vk-open` off the attribute path, or changes event order would pass every current check.

## In scope

- The element uses the shared lifecycle for its open and close path, configured with the no-Tab-trap and no-focus-restore opt-outs, its search input focus rule on the next animation frame, its scroll lock, `vk-open` on the open hook path so attribute and connect opens still emit it, Escape closing with propagation stopped, backdrop closing through the shared click path, and animated close on `.backdrop` and `.panel` with the 400 ms fallback.
- The element keeps its shadow key and input handlers, its document `mousedown` outside-click listener, item click selection, result refresh on open and close, and `options`, `recents`, and `debounce` attribute handling in element hooks.
- Characterisation tests for the element that pass before the switch and unchanged after it, covering connect with `open`, setting and removing the attribute, `close()`, Escape and its propagation, backdrop click, outside and inside mousedown, Tab at and entering the element, the focused element and the previously focused element after close, search keys, input debounce, item selection, result refresh, scroll lock timing, `data-closing` timing including reduced motion, event order, and disconnect cleanup.
- Regenerated Topcoat assets and Rust asset table committed with the change.

## Out of scope

- Adding a Tab trap, focus restore, or a `show()` method, or moving `vk-open` off the attribute and connect paths.
- Changing search behaviour, result rendering, keyboard shortcuts, the empty and no-results messages, malformed `options` or `recents` handling, or markup.
- Migrating any other element, or changing the shared module's common behaviour.
- Removing the gzip-visible element extras the epic's proof allows: the palette's shadow key handler and document mousedown listener.
- Adding tests for the other seven elements.

## Risks and unknowns

- The no-Tab-trap and no-focus-restore opt-outs are easy to erase. The shared module's defaults trap Tab and save and restore focus, so an omitted opt-out silently changes behaviour. Check: a test presses Tab and Shift+Tab in the open palette and asserts the key is not prevented and focus is not pulled back, and a test focuses a control outside, opens the palette, closes it, and asserts that control is not refocused. Fallback: supply the opt-outs in configuration rather than editing the shared module.
- `vk-open` fires on connect with `open` and on attribute opens, not only from a method, and it fires before scroll locks and results refresh. Check: tests record `vk-open` count and `document.body.style.overflow` when the event fires on all three open paths, and a later `show`-like call does not exist. Fallback: emit from the element's open hook at the same point.
- Escape currently stops propagation on the document listener. Check: a test adds a window keydown listener, presses Escape while the palette is open, and asserts the palette closes and the window listener does not see the key. Fallback: keep propagation control in the configured Escape handler.
- The outside click and shared click paths overlap: the palette closes on a backdrop click, selects on an item click, and closes on a document `mousedown` outside the host. A shared backdrop handler plus the element's own click handler could double close, and a missed disconnect would leave the document listener alive. Check: tests assert one close per path, no close on a mousedown inside the host, `vk-select` before the close on item click, and no close from a later outside mousedown or Escape after disconnect. Fallback: keep the document listener and item handling in element hooks and make the close idempotent.
- Closing timing is part of the contract. `data-closing` appears synchronously while `open` remains, both `.backdrop` and `.panel` must finish or the 400 ms fallback must run before `open` and `data-closing` clear, and `vk-close` fires after scroll unlocks and results refresh. Reduced motion clears both in the same turn. Check: tests use fake timers, dispatch `animationend`, cover the reduced-motion path, assert the same `.panel` node across open and close, and record body overflow and results state at the moment `vk-close` fires. Fallback: fix the close configuration, not the timing.
- The 400 ms close fallback and the 200 ms search debounce race with real timers, and focus is scheduled on the next animation frame. Check: the characterisation tests use fake timers for both waits and the existing `requestAnimationFrame` stub, and assert the event, attribute, and focus results rather than wall-clock time. The palette focuses its input directly, so the zero-size `focusableIn` problem from the other elements does not apply here. Fallback: fix the fixture.
- Generated Topcoat copies go stale on any edit here, and the palette sits on the default 11,000 byte gzipped limit. Check: a second `node rebuild.js` leaves `git status --porcelain -- packages/topcoat` empty, `topcoat:generated` passes, and `node ci/verify-npm.mjs` (`npm:package`) keeps `vk-command-palette` under 11,000. Fallback: trim module imports or exports, never hand-edit generated files or raise the limit silently.

## Dependencies

Blocked by task 4 (`overlay-lifecycle-drawer-sidebar-dock`, MR !91), which follows task 3 (!90), task 2 (!89), and task 1 (!88). All of them edit `core/vk-overlay-lifecycle.js` and the generated Topcoat output, so this task builds on the lifecycle and configuration API they leave behind and cannot be tested before !91 merges. The plan can land while the chain is open.

## Approach

State the palette's differences in one configuration block beside its markup, and keep only local behaviour in hooks. The configuration supplies the no-Tab-trap and no-focus-restore opt-outs, the focus rule that clears and focuses the search input on the next animation frame, scroll lock, Escape closing with propagation stopped, backdrop closing, animated close on `.backdrop` and `.panel` with the 400 ms fallback, and the events attached to the open and close hook paths so `vk-open` fires on connect-with-open and attribute opens and `vk-close` fires after cleanup. The hooks keep the shadow ArrowUp, ArrowDown, and Enter handling, the input handler with its debounce and `vk-search`, item click selection with `vk-select`, the document `mousedown` outside-click listener, result refresh on open and close, and the `options`, `recents`, and `debounce` attribute handling.

Event order and timing must match today: `vk-open` fires before scroll locks and results refresh, `vk-select` fires before the close starts, and `vk-close` fires after scroll unlocks and `open` and `data-closing` are gone. Pin the palette with characterisation tests before the switch, then switch the element. Rejected: normalizing the palette onto the common defaults by adding a Tab trap or focus restore, adding a `show()` method, or moving `vk-open` off the attribute and connect paths, all of which change its public behaviour.

## Acceptance criteria

- Given `vk-command-palette` with a control focused outside, when it opens by setting the `open` attribute or property or by connecting with `open` set, then `open` is set, `vk-open` fires once before body scroll locks and results refresh, body scroll becomes hidden, results show recents or the start prompt as before, and on the next animation frame the search input is empty and focused while the outside control is no longer focused.
- Given the palette open with its search input focused, when Tab or Shift+Tab is pressed, then the key is left to the browser and focus is not trapped or pulled back. Given a control outside was focused before the palette opened, when the palette closes, then that control is not refocused.
- Given the palette open, when the user types, presses ArrowDown, ArrowUp, or Enter, clicks an item, or changes `options` or `recents`, then results filter and refresh as before, ArrowDown and ArrowUp wrap the highlight, Enter selects the highlighted item or the only item, an item click selects, `vk-select` carries `{ value, item }` and fires before the close starts, and `vk-search` fires debounced with `{ value }`. Given malformed `options` or `recents` JSON or no matching items, then the results stay empty with the existing message and no error escapes.
- Given the palette open, when Escape is pressed, the backdrop is clicked, a mousedown lands outside the element, `close()` is called, or the `open` attribute is removed while connected, then it enters closing with `data-closing` set in the same turn while `open` remains, Escape does not reach a window keydown listener, and when both `.backdrop` and `.panel` finish their animation or the 400 ms fallback runs, `open` and `data-closing` clear, body scroll unlocks, results refresh with the query and highlight cleared, and `vk-close` fires once after those. A further close, Escape, backdrop click, or outside mousedown while closing does nothing and fires no second event.
- Given the palette open, when a mousedown lands inside the element on something other than an item or backdrop, then it stays open. Given `close()` is called on a closed palette, then nothing changes and no event fires.
- Given `prefers-reduced-motion: reduce`, when the palette closes by any path, then `open` and `data-closing` clear in the same turn, body scroll is unlocked before `vk-close` fires, and `vk-close` fires once.
- Given the palette connected and open, when it is removed from the document, then its shadow and document listeners are removed, body scroll unlocks, no `vk-close` fires, and `open` stays on the element; a later outside mousedown or Escape does nothing.
- Given a reader of the palette element, its differences from the common lifecycle are stated in one configuration block beside its markup, and the element carries no copied listener wiring, open attribute resolution, close animation, or scroll lock code.

## Proof

- `cd packages/components && npm ci && npm test` passes with the new palette characterisation tests green on the commit before the switch and on the commit after it, with no changed assertion; both runs are recorded in this MR by commit and job. The existing `tests/vk-overlay-focus.test.js` stays green.
- The characterisation tests cover every open and close path above, including connect with `open`, attribute set and removal, `close()`, Escape with a window listener observing propagation, backdrop click, outside and inside mousedown, Tab and Shift+Tab not prevented, focus on the next animation frame, the outside control not refocused, search debounce, arrow and Enter keys, item selection and event order, empty and malformed options, scroll lock timing, `data-closing` with fake timers and `animationend`, the reduced-motion path, the same `.panel` node across open and close, and listener removal on disconnect.
- The `e2e` overlays scenario passes against `node serve.js .` with `e2e/features/__snapshots__/overlays.feature.snap` unchanged. It exercises `vk-modal` and `vk-confirm` only, so the palette rests on the tests above.
- Restricted to the eight element files, a grep for `resolveOpenAttributeChange`, `animateOverlayClose`, `_previouslyFocused`, `trapTab`, `focusableIn`, and the common `document.addEventListener('keydown', this)` pattern finds only configured extras: dock's `lockScroll` calls in `_syncMode`, and the palette's shadow key handler and document mousedown listener. The open attribute path, close animation, focus save and restore, and common keydown listener live in `core/vk-overlay-lifecycle.js`.
- `node rebuild.js` leaves `git status --porcelain -- packages/topcoat` empty on a second run and `topcoat:generated` passes; `topcoat:test` needs cargo and nix, which this session lacks, so the pipeline is its run.
- `node ci/verify-npm.mjs` (`npm:package`) passes with `vk-command-palette` under its 11,000 byte gzipped limit.

## Open decisions

None.

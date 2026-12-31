---
title: Lightbox keeps its arrow keys and its missing open event
status: "status::draft"
kind: task
parent: janitor-overlay-lifecycle
spec: janitor-overlay-lifecycle
source_mr_iid: 76
split_from_mr_iid: 76
mr_iid: 90
---
**Outcome:** `vk-lightbox` opens and closes through the shared overlay lifecycle, still navigates on ArrowLeft and ArrowRight, updates its slide on open, and still emits `vk-close` with no `vk-open`.
**Spec:** [janitor-overlay-lifecycle](../../../specs/janitor-overlay-lifecycle/SPEC.md), implementation decision 4.

## Problem and evidence

[vk-lightbox.js](../../../packages/components/media/vk-lightbox.js) still carries the open and close code the modal and drawer moved out in task 1: listeners registered in `connectedCallback` and removed in `disconnectedCallback`, `resolveOpenAttributeChange`, `show()` and `close()` around `animateOverlayClose`, and the `_onOpen` / `_onClose` pair.

Its differences are intended and stated in the epic:

- `handleEvent` handles ArrowLeft and ArrowRight (with `preventDefault()`) beside Escape and Tab; arrows do nothing when the element is closed.
- Every keydown and shadow click is ignored while `data-closing` is set.
- Escape calls `stopPropagation()` before closing.
- `.nav-prev` and `.nav-next` clicks navigate the slide; `.backdrop` and `.close` close it.
- `show()` returns early while already open, and `close()` returns early while closed or already closing.
- `show()` and the attribute path refresh the slide without emitting `vk-change`; only an `index` change emits `vk-change`.
- Focus lands on the first focusable in shadow then light DOM (`.close` when sized), falling back to `.stage` on the next animation frame. The Tab trap includes light-DOM focusables.
- No open path emits `vk-open`; the only close event is `vk-close`, fired after scroll unlocks and focus is restored. The doc block lists `vk-close` only.
- `index` and `items` attribute handling stays local; `items` re-renders the shadow tree, replacing every node inside it while the element can be open.

## In scope

- `vk-lightbox` opens and closes through `core/vk-overlay-lifecycle.js` from task 1, configuring its focus rule, animated close, close event, absent open event, extra keys, and extra click targets, and running its slide refresh from an open hook.
- Characterisation tests for the element that pass before the switch and unchanged after it, covering connect with `open`, the attribute path, `show()` and `close()`, Escape, Tab, backdrop and close-button clicks, nav-button and arrow-key navigation, the focus target and Tab wrap, restored focus, scroll lock, `data-closing` timing with and without reduced motion, and events.
- The regenerated Topcoat copies and asset table produced by `node rebuild.js`, committed with the change.

## Out of scope

- Giving `vk-lightbox` a `vk-open` event, changing its event order or payloads, or changing its arrow-key bindings.
- Markup, styles, keyframes, animation timing, slide presentation, attributes, or properties.
- Migrating any other element, or changing the shared lifecycle module's general behaviour.

## Risks and unknowns

- The shared module's defaults do not match the lightbox: `show()` emits `vk-open` unless the show event list is empty, and the focus fallback selector is `.panel`, while the lightbox falls back to `.stage`. Check: a `show()` test asserts no `vk-open` fires, and a test with no sized focusable asserts `.stage` receives focus. Fallback: configure both in the element's lifecycle configuration; do not change the shared defaults, which modal and drawer rely on.
- The shared keydown listener replaces the element's own. Arrow keys go through the configured extra key handlers, which the module invokes only while `open` and not while `data-closing`. Check: the tests press ArrowLeft and ArrowRight while open and assert the slide and `vk-change` move, and assert the keydown default was prevented; they also press an arrow while closed and assert no change and no `preventDefault()`. Fallback: widen the shared key configuration in this task rather than adding a second document keydown listener.
- Escape's `stopPropagation()` and the arrow keys' `preventDefault()` are observable. Check: a bubble listener on `document.body` records whether Escape and arrow events reached it, both while open and while `data-closing`. Fallback: keep Escape in the shared keydown path and call `preventDefault()` in the arrow key handlers.
- Extra keys and click targets must keep their order and guards. A `data-closing` overlay must ignore Escape, arrows, Tab, and backdrop, close, and nav clicks; `.nav-prev` / `.nav-next` clicks must not be mistaken for backdrop or close targets. Check: tests dispatch each during close and assert nothing changes and no second `vk-close` fires, and click the nav buttons while open and assert the slide changes and the element stays open. Fallback: route nav clicks through the element's own shadow hook or click-target configuration.
- The shared lifecycle must not cache shadow nodes at connect. `items` changes call `render()` and replace the shadow tree, including the nav buttons and `.close`. Check: a test changes `items` while open, then closes by clicking the new `.close` and via Escape, asserting the close still happens. Fallback: query targets at event time.
- Re-entering open must not overwrite the saved focus target. `show()` on an already-open element returns early today; if the open hook runs again it saves the active element (now inside the lightbox) and focus restore lands inside the closed overlay. Check: a test calls `show()` while open, then closes, and asserts focus returns to the outside control; another toggles `open` off and on while closing. Fallback: keep the double-open guard in the shared path.
- Slide refresh on open is an element side effect. Check: a test opens by `show()` and by the attribute after changing `index`, and asserts the image, caption, and hidden nav buttons match the current item with no `vk-change`. Fallback: keep the refresh in the open hook.
- jsdom drops unsized focusables, so the focus assertion can pass through the `.stage` fallback. Check: the test sizes at least two shadow focusables and one light-DOM focusable, asserts `.close` receives focus, and asserts Tab wraps through the light-DOM focusable. Fallback: fix the fixture, not the element.
- The 400 ms fallback and `animationend` race with real timers; both `.backdrop` and `.stage` must report `animationend` before close completes. Check: the animated-close tests use fake timers and fire `animationend` on both selectors; the reduced-motion test stubs `window.matchMedia` to report reduce and asserts `open`, `data-closing`, and `vk-close` happen in one turn. Fallback: pin the observable order, not wall-clock time.
- `close()` on a closed element and a second `close()` during the animation keep today's no-op behaviour. Check: characterisation tests call each and assert no `vk-close` and no attribute change. Fallback: no change; pin it.
- Generated Topcoat copies go stale on any element or module edit. Check: a second `node rebuild.js` leaves `git status --porcelain -- packages/topcoat` empty, and `topcoat:generated` passes. Fallback: regenerate, never hand-edit.

## Dependencies

Tasks 1 and 2 are merged: `core/vk-overlay-lifecycle.js` on `main` already provides extra key handlers, extra click targets, per-path events, a focus fallback selector, and an active-open guard. Task 4 (`overlay-lifecycle-drawer-sidebar-dock`) follows this one and edits the same module and generated Topcoat output.

## Approach

Pass the lightbox's differences to the shared lifecycle as one configuration next to its markup: first-focusable focus rule with light-DOM Tab scope, animated close of `.backdrop` and `.stage`, `vk-close` on close with no open event, arrows as extra keys, and `.nav-prev` / `.nav-next` as extra click targets. Keep the slide refresh in the open hook, and keep `index` and `items` attribute handling local. Characterisation tests run against the element before the switch and unchanged after it, so a lost arrow key, a new `vk-open`, a wrong focus target, or a chained close fails at the switch. Rejected: adding `vk-open` for consistency, which the spec rules out; and keeping a second keydown listener for arrows, which leaves two document handlers.

## Acceptance criteria

- Given `vk-lightbox` open, when ArrowLeft or ArrowRight is pressed, then the slide and `index` change and `vk-change` fires with the arrow's default prevented; when Escape is pressed, then it closes and the keydown does not bubble past the document; when the backdrop or close button is clicked, then it closes; when a nav button is clicked, then the slide changes and the element stays open.
- Given `vk-lightbox` closed, when ArrowLeft, ArrowRight, Escape, Tab, or the backdrop is pressed or clicked, then nothing happens and the arrow default is not prevented.
- Given `vk-lightbox` opening from closed by `show()`, by setting `open`, or by connecting with `open` set, then it reaches the same focus target at the same animation frame (`.close` when focusables are sized, `.stage` when none is), locks body scroll, emits no `vk-open`, and refreshes the slide without emitting `vk-change`.
- Given `vk-lightbox` already open, when `show()` is called again, then nothing changes and focus still restores to the outside control after close.
- Given `vk-lightbox` closing, then `data-closing` is set while `open` stays until both `.backdrop` and `.stage` end their animation or the fallback timer expires, then `open` and `data-closing` clear, scroll unlocks, focus returns to the previously focused element, and `vk-close` fires once after both; a second `close()`, Escape, Tab, arrow, or backdrop during close does nothing.
- Given `vk-lightbox` open, when `items` is changed and the shadow tree re-renders, then closing by Escape or the new close button still works and still restores focus.
- Given `prefers-reduced-motion: reduce`, when it closes, then `open` and `data-closing` clear and `vk-close` fires in the same turn, in the same order as before.
- Given `vk-lightbox` is removed while open, then its listeners are removed and scroll is unlocked.

## Proof

- `cd packages/components && npm ci && npm test` passes with the new `vk-lightbox` characterisation tests green on the commit before the switch and on the commit after, unchanged; both runs are recorded in the merge request. The existing overlay tests (`tests/vk-overlay-focus.test.js`, `tests/vk-overlay-lifecycle.test.js`, `tests/vk-overlay-modal-drawer.test.js`, `tests/vk-overlay-confirm-form-dialog.test.js`) stay green.
- The characterisation tests use the `sized()` pattern on `.close` and at least one other shadow button plus a slotted light-DOM button, and assert the open attribute, events and payloads and order, focused element and Tab wrap including light DOM, restored focus, `document.body.style.overflow`, `data-closing` with fake timers, `animationend` on both selectors, reduced motion with a stubbed `matchMedia`, propagation and `preventDefault`, and the closed-element and during-close no-ops.
- The `e2e` overlays and overlays-forms scenarios pass against `node serve.js .` (`npm ci` in `e2e`, then `HUNT_BASE_URL=http://127.0.0.1:8080 hunt run`) with their snapshots unchanged; they cover modal, drawer, confirm, and form dialog only, so the lightbox relies on the tests above.
- `node rebuild.js` leaves `git status --porcelain -- packages/topcoat` empty on a second run; the `topcoat:generated` and `topcoat:test` jobs pass, and the `npm:package` job's per-component gzip limit (`node ci/verify-npm.mjs`) passes with the lifecycle module imported by the media category.
- A grep of `packages/components/media/vk-lightbox.js` for `resolveOpenAttributeChange`, `animateOverlayClose`, `_previouslyFocused`, `lockScroll`, `unlockScroll`, and `document.addEventListener('keydown'` finds only the configured navigation click and slide code; the open attribute, close animation, focus save and restore, scroll lock, and keydown listener live in `core/vk-overlay-lifecycle.js`.

## Open decisions

None.

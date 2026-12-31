---
title: One shared open and close lifecycle, with modal and drawer on it
status: "status::draft"
kind: task
parent: janitor-overlay-lifecycle
spec: janitor-overlay-lifecycle
source_mr_iid: 76
split_from_mr_iid: 76
mr_iid: 88
---
**Outcome:** `core/vk-overlay-lifecycle.js` owns the modal open and close path once, and `vk-modal` and `vk-drawer` wire their listeners, open attribute, close animation, scroll lock, focus save and restore through it with no visible change.
**Spec:** [janitor-overlay-lifecycle](../../../specs/janitor-overlay-lifecycle/SPEC.md), implementation decisions 1 to 3 and 5 to 7.

## Problem and evidence

[vk-modal.js](../../../packages/components/overlay/vk-modal.js) and [vk-drawer.js](../../../packages/components/overlay/vk-drawer.js) carry the same open and close code: the shadow click and document keydown listeners registered in `connectedCallback` and removed in `disconnectedCallback`, the `open` attribute routed through `resolveOpenAttributeChange`, Escape and Tab in `handleEvent`, `show` and `close` with `animateOverlayClose`, and the `_onOpen` / `_onClose` pair that calls `lockScroll`, `focusableIn`, `unlockScroll`, and the focus restore. Six more elements copy the same code with small differences.

`core/vk-overlay-focus.js` and `core/vk-overlay-motion.js` already hold the focus trap, scroll lock, and close animation, but the open and close half lives in every element file. A maintainer changing focus restore, the open attribute path, or Escape handling still edits eight files. The header of [vk-overlay-focus.js](../../../packages/components/core/vk-overlay-focus.js) says each overlay keeps its own open and close lifecycle, which stops being true here.

## In scope

- A new module `packages/components/core/vk-overlay-lifecycle.js` that exports helpers, not a base class. It owns registering and removing the common shadow click and document keydown listener pair, opening from a connected `open` attribute and an attribute change, Escape and Tab with optional dismissible and overlay-mode guards, backdrop and close-button clicks, `show` and `close` with optional close animation, saving the previously focused element, locking and unlocking body scroll, and restoring focus on close.
- Configuration for every element difference the epic records: focus target rule and Tab trap scope, dismissible and backdrop rules, animated or immediate close, open and close events with their order, an optional mode guard, opt-outs from Tab trapping and focus restore, and extra keys, listeners, and click targets. Element-local side effects stay in the element through hooks.
- `vk-modal` and `vk-drawer` use the module for their whole open and close path. Their attributes, properties, events and order, focus target and focus timing, scroll lock, `data-closing` timing under reduced motion, markup, and styles stay as they are today.
- Direct tests for the shared module with a minimal host element, and element-level characterisation tests for both elements.
- The generated Topcoat copies and asset table produced by `node rebuild.js`, and the corrected header comment in `core/vk-overlay-focus.js`.

## Out of scope

- Moving `vk-confirm`, `vk-form-dialog`, `vk-lightbox`, `vk-drawer-sidebar`, `vk-dock`, or `vk-command-palette` onto the module. Tasks 2 to 5 do that.
- Fixing any drift between the elements: no element gains or loses an event, focus target, animation, or guard.
- Changing the behaviour of `core/vk-overlay-focus.js` or `core/vk-overlay-motion.js`, moving existing `/core/*` paths, or sharing overlay CSS and keyframes.
- Markup, styles, `data-closing` timing, or animation-frame focus timing.

## Risks and unknowns

- A lifecycle that normalizes Escape, focus restore, or close animation would change behaviour in the other six elements when tasks 2 to 5 land. Check: the configuration covers every difference the epic lists, and tasks 2 to 5 configure their elements without editing the module's shared behaviour. Fallback: widen the configuration in this task rather than special-casing an element later.
- jsdom reports zero element sizes, so `focusableIn`'s `visible` filter drops every unsized control and a test only reaches the `.panel` fallback. Check: both element tests size at least two focusables with the `sized()` helper from `tests/vk-overlay-focus.test.js`. Fallback: fix the fixture, not the production code.
- The 400 ms close fallback and `animationend` race with real timers, so a test can pass on a timing accident. Check: characterisation tests use fake timers for the fallback and the existing requestAnimationFrame stub for focus timing, and cover the reduced-motion path. Fallback: pin the observable order (`data-closing`, `open`, events) rather than wall-clock time.
- `rebuild.js` copies every module reachable from `vk-all.js` into the Topcoat crate and rewrites `src/generated.rs`. Check: `node rebuild.js` then `git status --porcelain -- packages/topcoat` is empty on a second run, and the `topcoat:generated` job passes. Fallback: regenerate, never hand-edit the copies.
- The new module can push an overlay bundle over the per-component gzip limit. Check: the `npm:package` job on the MR. Fallback: trim exports or avoid importing the module where not needed; do not raise the limit silently.

## Dependencies

None. This task blocks tasks 2 to 5, which edit the same module and generated Topcoat output and chain in order.

## Approach

One module of helpers that the element calls with a configuration object placed next to its markup, so its differences read in one place. The element keeps its own markup, styles, listeners that are not the common click/keydown pair, and local side effects, calling hooks at open and close points. Rejected: a shared base class, because every element already extends the base element and the divergent paths would all become overrides. The module's configuration is designed for all eight element differences now, even though only two elements use it in this task.

Pin both elements and the module's helpers with tests that pass before the switch and unchanged after it, so a lost event, a moved focus target, or a changed `data-closing` order fails at the switch.

## Acceptance criteria

- Given `vk-modal` or `vk-drawer` mounted with a focused control outside, when it opens from closed by `show()`, by setting `open`, or by connecting with `open` already set, then it lands on the same focus target at the same animation-frame point and locks body scroll as before, and setting `open` still emits no `vk-open`.
- Given either element open, when Escape, a backdrop click, a close button, or `close()` is used, then it closes with the same animation, emits the same events with the same payloads in the same order, restores focus to the previously focused element, and unlocks scroll.
- Given `prefers-reduced-motion: reduce`, when either element closes, then `open` and `data-closing` clear in the same turn with the same events in the same order as before.
- Given the shared module driving a minimal host, when the dismissible guard or the overlay-mode guard blocks a dismissal, then Escape and a backdrop click leave the element open, and when Tab is pressed the trap follows the configured scope and the opt-outs.
- Given the shared module's configuration, when a host disconnects while open, then its listeners are removed and scroll is unlocked, and connecting with `open` set opens without emitting an open event unless the configuration asks for one.
- Given the module's own tests, they cover listener removal, connect with `open`, attribute changes, Escape and Tab with and without the guards, a custom focus rule, immediate and animated close, event order, scroll lock, focus save and restore, and the no-Tab-trap and no-focus-restore opt-outs.
- Given the generated crate, the Topcoat JavaScript assets include the new module, the existing `/core/*` paths are unchanged, and the crate still builds and tests green.

## Proof

- `cd packages/components && npm test` passes, including the new direct tests and the characterisation tests for `vk-modal` and `vk-drawer` run unchanged on the commit before the switch and on the commit after; both runs are recorded in the merge request.
- The `e2e` overlays scenario passes against `node serve.js .` with `e2e/features/__snapshots__/overlays.feature.snap` unchanged.
- `node rebuild.js` leaves `git status --porcelain -- packages/topcoat` empty on a second run; the `topcoat:generated` and `topcoat:test` jobs pass, and the `npm:package` gzip limit passes for the components that import the new module.

## Open decisions

None.

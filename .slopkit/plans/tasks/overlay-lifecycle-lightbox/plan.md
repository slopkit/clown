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
**Outcome:** `vk-lightbox` opens and closes through the shared lifecycle, still navigates on ArrowLeft and ArrowRight, updates its slide on open, and still emits `vk-close` with no `vk-open`.
**Spec:** [janitor-overlay-lifecycle](../../../specs/janitor-overlay-lifecycle/SPEC.md), implementation decision 4.

## Problem and evidence

[vk-lightbox.js](../../../packages/components/media/vk-lightbox.js) still carries the open and close code the modal and drawer moved out: listeners in `connectedCallback` and `disconnectedCallback`, `resolveOpenAttributeChange`, Escape and Tab in `handleEvent`, `show` and `close` with `animateOverlayClose`, and the `_onOpen` / `_onClose` pair.

Its differences are intended: its `handleEvent` also handles ArrowLeft and ArrowRight for slide navigation, its `show()` updates the current slide and emits no `vk-open`, and its only close event is `vk-close`. The doc block lists `vk-close` only.

## In scope

- `vk-lightbox` uses the shared lifecycle for its open and close path, with its focus rule, animation, close event, slide update on open, and arrow keys supplied as configuration and hooks.
- Characterisation tests for the element that pass before the switch and unchanged after it, covering connect with `open`, the attribute change, `show` and `close`, Escape and Tab, backdrop click, arrow keys while open, the focus target, restored focus, scroll lock, `data-closing` timing, and events.
- Regenerated Topcoat assets and Rust asset table committed with the change.

## Out of scope

- Giving `vk-lightbox` a `vk-open` event, changing its event order, or changing its arrow-key bindings.
- Markup, styles, keyframes, animation timing, slide presentation, or attributes.
- Migrating any other element, or changing the shared module's common behaviour.

## Risks and unknowns

- The arrow-key handling is part of the keydown listener the shared module now registers. If it is not offered as a configured extra key, navigation silently stops working. Check: a test presses ArrowLeft and ArrowRight while open and asserts the slide changes and Tab and Escape still work. Fallback: extend the shared configuration for extra keys rather than adding a second document keydown listener.
- Slide refresh on open is an element side effect. Check: a test asserts the slide is updated when the element opens by `show()` and by the attribute. Fallback: keep the refresh in the open hook.
- jsdom drops unsized focusables, so the focus target assertion can pass through the `.panel` fallback. Check: the test sizes at least two focusables with `sized()`. Fallback: fix the fixture.
- The failure path of a close while no slide is loaded or while already closing. Check: `close()` on a closed element and a second `close()` during the animation keep today's behaviour in the characterisation tests. Fallback: no change; pin it.
- Generated Topcoat copies go stale on any edit here. Check: second `node rebuild.js` leaves `packages/topcoat` clean. Fallback: regenerate.

## Dependencies

Task 2 (`overlay-lifecycle-confirm-form-dialog`), which follows it in the chain. Both edit the shared module and the generated Topcoat output, so this task is blocked by it.

## Approach

Configure the element's differences beside its markup and keep the slide update and arrow-key handling in element hooks, so the common listener wiring, open attribute path, close animation, and focus handling come from the shared module. Pin the element with characterisation tests before switching so a lost arrow key, a new `vk-open`, or a changed focus target fails at the switch. Rejected: adding `vk-open` for consistency, which the spec rules out.

## Acceptance criteria

- Given `vk-lightbox` open, when ArrowLeft or ArrowRight is pressed, then the current slide changes as before; when Escape or the backdrop is used, then it closes as before.
- Given `vk-lightbox` opening by `show()`, by setting `open`, or by connecting with `open` set, then it emits no `vk-open`, refreshes the slide, focuses the same target, and locks scroll.
- Given `vk-lightbox` closing, then it closes with the same animation, emits `vk-close`, restores focus to the previously focused element, and unlocks scroll.
- Given `prefers-reduced-motion: reduce`, when it closes, then `open` and `data-closing` clear in the same turn and `vk-close` fires in the same order as before.

## Proof

- `cd packages/components && npm test` passes with the lightbox characterisation tests green on the commit before the switch and on the commit after, unchanged; both runs are recorded in the merge request.
- The `e2e` overlays scenario passes with its snapshot unchanged.
- `node rebuild.js` leaves `packages/topcoat` clean on a second run, and `topcoat:generated` and `topcoat:test` pass.

## Open decisions

None.

---
title: Command palette keeps its search, outside click, and opt-outs
status: "status::draft"
kind: task
parent: janitor-overlay-lifecycle
spec: janitor-overlay-lifecycle
source_mr_iid: 76
split_from_mr_iid: 76
mr_iid: 92
---
**Outcome:** `vk-command-palette` opens and closes through the shared lifecycle with no Tab trap and no focus restore, keeps focusing its own search input and its search keys, still closes on an outside click, and still emits `vk-open` from both `show()` paths and attribute opens.
**Spec:** [janitor-overlay-lifecycle](../../../specs/janitor-overlay-lifecycle/SPEC.md), implementation decision 4.

## Problem and evidence

[vk-command-palette.js](../../../packages/components/navigation/vk-command-palette.js) is the last element on its own open and close code. It imports `resolveOpenAttributeChange` and `animateOverlayClose` and carries the common listener wiring in `connectedCallback` and `disconnectedCallback`.

Its differences are intended and several. It traps no Tab and never saves or restores the previously focused element, the only element of the eight with both opt-outs. It emits `vk-open` from `_onOpen`, so an attribute open or a connect with `open` set emits it, unlike the modal and drawer, and it has no `show()` method. It focuses its own search input, keeps its own shadow key and input handlers, registers a document `mousedown` listener for the outside click, and refreshes results on open and close.

## In scope

- The element uses the shared lifecycle for its open and close path, with the no-Tab-trap and no-focus-restore opt-outs, its open event configured on the open hook path, its search input focus rule, and animated close supplied as configuration.
- It keeps its own shadow key and input handlers, the document `mousedown` outside-click listener, and its result refresh on open and close in element hooks.
- Characterisation tests for the element that pass before the switch and unchanged after it, covering connect with `open`, the attribute change, `close()`, Escape, backdrop click, outside click, Tab arriving at and entering the element, the focused element, the previously focused element after close, scroll lock, `data-closing` timing, and events.
- Regenerated Topcoat assets and Rust asset table committed with the change.

## Out of scope

- Adding a Tab trap, focus restore, or a `show()` method, or moving `vk-open` off the attribute path.
- Changing search behaviour, result rendering, keyboard shortcuts, or markup.
- Migrating any other element, or changing the shared module's common behaviour.
- Removing the grep-visible element extras the epic's proof allows: its shadow key handler and document mousedown listener.

## Risks and unknowns

- The no-focus-restore opt-out is easy to erase: the shared module's default saves and restores focus, so an omitted opt-out would silently change behaviour without failing a focus target test. Check: a test focuses a control outside, opens the palette, closes it, and asserts that control is not refocused. Fallback: fix the configuration.
- `vk-open` firing from the open path rather than only from a method is what distinguishes this element. Check: tests assert `vk-open` on connect with `open`, on the attribute change, and alongside `vk-close` behaviour, unchanged across the switch. Fallback: keep the open event on the element's hook.
- The outside-click close uses a document `mousedown` listener distinct from the shared document keydown listener. Check: a test clicks outside and asserts the palette closes, and disconnect removes the listener. Fallback: keep it in element hooks.
- jsdom zero-size focusables and the 400 ms fallback affect the assertions. Check: at least two focusables are sized with `sized()` and fake timers cover the fallback and `animationend`. Fallback: fix the fixture.
- Generated Topcoat copies go stale on any edit here. Check: second `node rebuild.js` leaves `packages/topcoat` clean. Fallback: regenerate.

## Dependencies

Task 4 (`overlay-lifecycle-drawer-sidebar-dock`), which follows it in the chain. Both edit the shared module and the generated Topcoat output, so this task is blocked by it.

## Approach

Configure the element's opt-outs and open-event path beside its markup and keep its search handlers, outside-click listener, and result refresh in element hooks. This task completes the migration: after it lands, the open attribute path, close animation, focus save and restore, scroll lock, and the common click and keydown listener wiring live in `core/vk-overlay-lifecycle.js`, and a grep of the eight element files for the copied helpers finds only the configured extras. Rejected: giving the palette a Tab trap or focus restore, which the spec leaves out as a separate behaviour change.

## Acceptance criteria

- Given `vk-command-palette` mounted with a control focused outside, when it opens by its attribute, by connecting with `open` set, or through its open path, then it focuses its search input, locks scroll, and emits `vk-open`; when it closes, then the outside control is not refocused and scroll unlocks.
- Given the palette open, when a search key or its input handler is used, then search and result behaviour match the pre-switch tests; when Tab is pressed, then focus is not trapped.
- Given the palette open, when the user presses Escape, clicks the backdrop, or clicks outside the element, then it closes with the same animation and emits `vk-close`.
- Given `prefers-reduced-motion: reduce`, when the palette closes, then `open` and `data-closing` clear in the same turn with the same events in the same order as before.
- Given the palette opens and closes, then results refresh as before, and disconnecting while open removes its listeners and unlocks scroll.
- Given all eight element files, a grep for `resolveOpenAttributeChange`, `animateOverlayClose`, and `_previouslyFocused` finds only configured extras: dock's `lockScroll` calls in `_syncMode` and the palette's shadow key handler and document mousedown listener.

## Proof

- `cd packages/components && npm test` passes with the palette characterisation tests green on the commit before the switch and on the commit after, unchanged; both runs are recorded in the merge request.
- The `e2e` overlays scenario passes against `node serve.js .` with its snapshot unchanged.
- The grep from the acceptance criteria is run against the eight element files and its output recorded in the merge request.
- `node rebuild.js` leaves `packages/topcoat` clean on a second run, and `topcoat:generated`, `topcoat:test`, and the `npm:package` gzip limit pass.

## Open decisions

None.

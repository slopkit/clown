---
title: Confirm and form dialog keep their close events and focus rules
status: "status::draft"
kind: task
parent: janitor-overlay-lifecycle
spec: janitor-overlay-lifecycle
source_mr_iid: 76
split_from_mr_iid: 76
mr_iid: 89
---
**Outcome:** `vk-confirm` and `vk-form-dialog` open and close through the shared lifecycle with their own focus rules, event sets, and guards stated in one configuration each, and nothing observable changes.
**Spec:** [janitor-overlay-lifecycle](../../../specs/janitor-overlay-lifecycle/SPEC.md), implementation decision 4.

## Problem and evidence

[vk-confirm.js](../../../packages/components/overlay/vk-confirm.js) still carries its own open and close code beside the copies in the modal and drawer: `resolveOpenAttributeChange` with `cancel()` as the close function, `animateOverlayClose` in two close paths, and the `_onOpen` / `_onClose` pair. It differs on purpose: it focuses the last shadow focusable, traps Tab with `{ light: false }` so a light-DOM focusable is excluded, and emits `vk-confirm` or `vk-cancel` with no `vk-close`.

[vk-form-dialog.js](../../../packages/components/overlay/vk-form-dialog.js) checks `dismissible` on Escape and backdrop click, guards submitting, focuses its first non-footer form field, emits `vk-cancel` then `vk-close` when it cancels, listens for submit, and clears form errors on close. Its cancel path calls `animateOverlayClose` separately from `close()`.

## In scope

- Both elements use the shared lifecycle for their open and close path, with their focus rule, Tab trap scope, dismissible and submitting guards, close animation, event names and order, and their own extra listeners and side effects supplied as configuration and hooks.
- Characterisation tests for both elements that pass before the switch and unchanged after it, covering open on connect, attribute changes, `show` where it exists, Escape and backdrop with and without `dismissible`, Tab trapping, the focus target, restored focus, scroll lock, `data-closing` timing, and event order.
- Regenerated Topcoat assets and Rust asset table committed with the change.

## Out of scope

- Fixing the differences: `vk-confirm` keeps its shadow-only focus and Tab trap, its last-button focus, its `vk-confirm` and `vk-cancel` events and no `vk-close`; `vk-form-dialog` keeps `dismissible`, the submitting guard, its first-field focus, and `vk-cancel` before `vk-close`.
- Changing any event payload, attribute, markup, style, or animation.
- Migrating the other elements, or changing the shared module's common behaviour. If the module cannot express one of these differences, widen its configuration only as far as the difference needs.

## Risks and unknowns

- `vk-confirm`'s shadow-only focus scope is easy to lose: with `{ light: true }` the test would pass when only shadow buttons exist and hide the regression. Check: its test puts a sized light-DOM focusable beside its shadow buttons and asserts the shadow button is focused and Tab stays in the shadow tree. Fallback: fix the fixture or the configuration, never the scope.
- `vk-form-dialog`'s first-field rule is indistinguishable from the panel fallback unless there are sized controls outside the footer. Check: its test has sized controls inside and outside the footer and asserts the first non-footer field is focused. Fallback: extend the fixture.
- The submitting guard and the error-clearing side effect can be lost when the close path moves. Check: a test that submits then closes, and a cancel that emits `vk-cancel` before `vk-close`, both pass unchanged across the switch. Fallback: keep the guard in the element's hook rather than the shared rule.
- `data-closing` timing under reduced motion depends on fake timers and `animationend`. Check: the tests assert the synchronous reduced-motion close and the animated close separately. Fallback: pin event and attribute order, not elapsed time.
- Each edit to the shared module and the elements invalidates the generated Topcoat copies. Check: `node rebuild.js` then a second run with an empty `git status --porcelain -- packages/topcoat`. Fallback: regenerate.

## Dependencies

Task 1 (`overlay-lifecycle-modal-drawer`), which does not land until [its plan](../overlay-lifecycle-modal-drawer/plan.md) is delivered. Both edit the shared module and the generated Topcoat output, so this task is blocked by it.

## Approach

Move each element's differences into one configuration beside its markup and keep the local side effects (submit handling, error clearing, cancel and confirm actions) as hooks run at the lifecycle's open and close points. Pin both elements with characterisation tests before switching them, so any change to focus scope, dismissible behaviour, or event order shows at the switch rather than later. Rejected: normalizing `vk-confirm` onto the common close events, which the spec rules out as a behaviour change.

## Acceptance criteria

- Given `vk-confirm` open, when the user confirms or cancels, then it closes with the same animation, emits `vk-confirm` or `vk-cancel` and no `vk-close`, restores focus, and unlocks scroll.
- Given `vk-confirm` with a sized light-DOM focusable and sized shadow buttons, when it opens and Tab is pressed, then focus lands on the last shadow button and Tab stays inside the shadow tree.
- Given `vk-form-dialog`, when `dismissible="false"` and the user presses Escape or clicks the backdrop, then it stays open; when dismissal is allowed, then it closes.
- Given `vk-form-dialog` open with sized controls inside and outside its footer, when it opens, then focus lands on the first non-footer field, and when it cancels, then it emits `vk-cancel` before `vk-close`.
- Given `vk-form-dialog` in a submitting state, when close is attempted, then the guard behaves as before the switch.
- Given either element, when it opens by `show()` where that method exists, by setting `open`, or by connecting with `open` set, then focus, scroll lock, `data-closing`, and events match the pre-switch characterisation tests unchanged.

## Proof

- `cd packages/components && npm test` passes with both elements' characterisation tests green on the commit before the switch and on the commit after, unchanged; both runs are recorded in the merge request.
- The `e2e` overlays scenario passes with its snapshot unchanged.
- `node rebuild.js` leaves `packages/topcoat` clean on a second run, and `topcoat:generated` and `topcoat:test` pass.

## Open decisions

None.

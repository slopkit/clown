---
title: Confirm and form dialog keep their close events and focus rules
status: "status::draft"
kind: task
parent: janitor-overlay-lifecycle
spec: janitor-overlay-lifecycle
source_mr_iid: 76
split_from_mr_iid: 76
mr_iid: 89
blocked_by: 88
---
# Confirm and form dialog keep their close events and focus rules

**Outcome:** `vk-confirm` and `vk-form-dialog` open and close through the shared lifecycle, with their own focus rules, event sets, and guards stated in one configuration each, and nothing observable changes.
**Spec:** [janitor-overlay-lifecycle](../../../specs/janitor-overlay-lifecycle/SPEC.md), implementation decision 4.

## Problem and evidence

[vk-confirm.js](../../../packages/components/overlay/vk-confirm.js) still carries its own open and close code beside the copies in the modal and drawer: `resolveOpenAttributeChange` with `cancel()` as the close function, `animateOverlayClose` in both `confirm()` and `cancel()`, `focusableIn(this, { light: false })`, `trapTab(this, e, { light: false })`, and the `_onOpen` / `_onClose` pair. It has no `show()` or `close()` method. It closes through `confirm()`, `cancel()`, Escape, a backdrop click, or removing the `open` attribute, and it emits `vk-confirm` or `vk-cancel` with no `vk-close` and no `vk-open`.

[vk-form-dialog.js](../../../packages/components/overlay/vk-form-dialog.js) carries its own copy as well. It checks `dismissible` on Escape and on a backdrop click, guards `cancel()` while `submitting` (`close()` is not guarded), focuses its first non-footer field other than `.close`, emits `vk-cancel` then `vk-close` from `cancel()`, emits only `vk-close` from `close()`, emits `vk-open` only from `show()`, listens for `submit` on its shadow root, and clears the error summary in `_onClose`. Both elements unlock scroll in `disconnectedCallback` without restoring focus or emitting an event.

Once task 1 lands, both files still hold this copied lifecycle next to the new shared module. A maintainer changing the open attribute path, close animation, or focus restore still edits them by hand, and their intended differences from the common rule are buried in the copied code.

## In scope

- Both elements use the shared lifecycle for their open and close path, with their focus rule, Tab trap scope, dismissible and submitting guards, close animation, event names and order, and their own extra listeners and side effects supplied as configuration and hooks.
- Characterisation tests for both elements that pass before the switch and unchanged after it. They cover open on connect, setting `open`, removing `open`, `show()` where it exists, Escape and backdrop with and without `dismissible`, Tab trapping including the shadow-only scope, the focus target, restored focus, scroll lock, `data-closing` timing, event order, the submitting guard, and disconnect while open.
- Regenerated Topcoat assets and Rust asset table committed with the change.

## Out of scope

- Fixing the differences. `vk-confirm` keeps its shadow-only focus and Tab trap, its last-button focus, its `vk-confirm` and `vk-cancel` events and no `vk-close` or `vk-open`; `vk-form-dialog` keeps `dismissible`, the submitting guard on cancel only, its first-field focus, and `vk-cancel` before `vk-close`.
- Adding `show()` or `close()` to `vk-confirm`, or changing any event payload, attribute, markup, style, or animation.
- Migrating the other elements, or changing the shared module's common behaviour. If the module cannot express one of these differences, widen its configuration only as far as the difference needs.
- Changing the `.close` button click path when `dismissible="false"`; CSS already hides the button, and its handler still cancels if invoked.

## Risks and unknowns

- `vk-confirm`'s shadow-only focus scope is easy to lose. With `{ light: true }` the test would still pass when only shadow buttons exist and hide the regression. Check: its test puts a sized light-DOM focusable beside its shadow buttons, asserts opening focuses the last shadow button, then focuses the light element and presses Tab, asserting focus lands on the first shadow button. Fallback: fix the fixture or the configuration, never the scope.
- `vk-form-dialog`'s first-field rule is indistinguishable from the panel fallback unless there are sized controls outside the footer. Check: its test has sized controls inside and outside the footer plus the `.close` button and asserts the first non-footer field is focused. Fallback: extend the fixture.
- Escape must not be swallowed when dismissal is disabled. `vk-form-dialog` calls `stopPropagation` only when `dismissible` is true; `vk-confirm` always stops propagation. Check: a test dispatches Escape on `vk-form-dialog` with `dismissible="false"` and a listener on `document` and asserts the event still reaches it; a second case on `vk-confirm` asserts it does not. Fallback: keep the stop-propagation decision in the element's Escape hook rather than a shared default.
- Removing the `open` attribute is a separate close path from `close()` and `cancel()`. `resolveOpenAttributeChange` puts `open` back and calls the close function, so a naive attribute-off test would pass while losing the animation and the cancel event. Check: a test calls `removeAttribute('open')` and asserts `open` and `data-closing` are set again, the animation completes, and the element emits the same events as `cancel()`. Fallback: keep attribute removal wired through the configured close action.
- The submitting guard and the error-clearing side effect can be lost when the close path moves. Check: with `submitting` set, Escape, backdrop, close button and `cancel()` leave `vk-form-dialog` open while `close()` still closes it; with the error summary shown, both `cancel()` and `close()` remove it. Fallback: keep the guard and clearing in the element's hooks rather than the shared rule.
- Disconnect while open currently unlocks scroll without emitting close or restoring focus. Check: both elements' tests close by removing the element from the document while open and assert `document.body.style.overflow` is restored, no event fires, and focus stays where it was. Fallback: keep the disconnect hook in the element.
- `data-closing` timing under reduced motion depends on `matchMedia` and `animationend`, which the jsdom setup does not stub. Check: the tests assert the synchronous reduced-motion close and the animated close separately with a controlled `matchMedia` and fake timers. Fallback: pin event and attribute order, not elapsed time.
- Each edit to the shared module and the elements invalidates the generated Topcoat copies. Check: `node rebuild.js` then a second run with an empty `git status --porcelain -- packages/topcoat`. Fallback: regenerate.

## Dependencies

Task 1 (`overlay-lifecycle-modal-drawer`, MR !88), which defines `core/vk-overlay-lifecycle.js` and its configuration surface. Both tasks edit that module and the generated Topcoat output, so this task is blocked by !88 and repeats the `blocked_by: 88` header. Until !88 merges, the module does not exist on this branch.

## Approach

Move each element's differences into one configuration beside its markup and keep the local side effects as hooks at the lifecycle's open and close points. `vk-form-dialog` keeps its shadow `submit` listener, submit handling, and error clearing in its own hooks; `vk-confirm` keeps `confirm()` and `cancel()` as its close actions and its event emission in the close hook. Both keep the `open` attribute routed through the shared resolver with `cancel` as the close action. Use the module's opt-ins for focus rule, Tab trap scope, dismissible Escape and backdrop, close animation, and event hooks; widen it only where a difference has no option. Rejected: normalizing `vk-confirm` onto the common close events, which the spec rules out as a behaviour change.

## Acceptance criteria

- Given `vk-confirm` open, when the user confirms or cancels, then it closes with the same animation, clears `open` and `data-closing`, restores focus, unlocks scroll, and emits `vk-confirm` or `vk-cancel` after `open` is cleared, with no `vk-close`.
- Given `vk-confirm` with a sized light-DOM focusable and sized shadow buttons, when it opens, then focus lands on the last shadow button; when the light-DOM element has focus and Tab is pressed, then focus moves to the first shadow button, and Tab wraps inside the shadow buttons.
- Given `vk-confirm` open, when the `open` attribute is removed, then it performs the same animated close and emits the same cancel event as `cancel()`.
- Given `vk-form-dialog`, when `dismissible="false"` and the user presses Escape or clicks the backdrop, then it stays open, and the Escape event still reaches listeners outside the element. When dismissal is allowed, then Escape or a backdrop click closes it, and Escape stops propagating.
- Given `vk-form-dialog` open with sized controls inside and outside its footer and the `.close` button, when it opens, then focus lands on the first non-footer field, and when it cancels, then it emits `vk-cancel` before `vk-close`.
- Given `vk-form-dialog` with `submitting` set, when Escape, backdrop, close button, or `cancel()` is used, then it stays open; when `close()` is called, then it closes and emits `vk-close`.
- Given `vk-form-dialog` showing a validation error summary, when it closes through `cancel()` or `close()`, then the summary is removed.
- Given either element connected with `open` set, opening by setting `open`, calling `show()` where it exists, or closing by `close()` where it exists, then focus, scroll lock, `data-closing`, and emitted events match the pre-switch characterisation tests.
- Given either element open, when it is removed from the document, then scroll unlocks, no close or cancel event fires, and focus is not restored.
- Given `prefers-reduced-motion: reduce`, when either element closes, then `open` and `data-closing` clear in the same turn and the same events fire in the same order as before.

## Proof

- `cd packages/components && npm test` passes with both elements' characterisation tests green on the commit before the switch and on the commit after, unchanged; both runs are recorded in the merge request. The tests cover every acceptance criterion above, including the light-DOM focusable for `vk-confirm`, controls inside and outside the footer for `vk-form-dialog`, `removeAttribute('open')`, Escape propagation, the submitting guard, error clearing, disconnect while open, and reduced-motion close.
- `node ci/topcoat-generated.sh` passes, and `bash ci/topcoat-test.sh` passes in the pipeline; `node rebuild.js` followed by `git status --porcelain -- packages/topcoat` prints nothing on the second run.
- The `e2e` overlays scenario passes against `node serve.js .`, run from `e2e/` after `npm ci` with `HUNT_BASE_URL=http://127.0.0.1:8080 hunt run`, and `e2e/features/__snapshots__/overlays.feature.snap` is unchanged. No CI job runs this suite, so record the local run in the merge request.
- The `npm:package` gzip limits in `node ci/verify-npm.mjs` pass in the pipeline for every component and category that imports the shared module, so the lifecycle module does not push an overlay bundle over budget.
- Restricted to `vk-confirm.js` and `vk-form-dialog.js`, a grep for `resolveOpenAttributeChange`, `animateOverlayClose`, `_previouslyFocused`, `lockScroll`, `unlockScroll`, and `document.addEventListener('keydown', this)` finds nothing; the shared module holds them. Form dialog's shadow `submit` listener and its own hooks remain in its file.

## Open decisions

None.

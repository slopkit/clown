---
title: Drawer sidebar and dock keep non-animated close and overlay-only locking
status: "status::draft"
kind: task
parent: janitor-overlay-lifecycle
spec: janitor-overlay-lifecycle
source_mr_iid: 76
split_from_mr_iid: 76
mr_iid: 91
---
**Outcome:** `vk-drawer-sidebar` and `vk-dock` open and close through the shared lifecycle, clear `open` without animation, and lock scroll and trap Tab only in overlay mode, while dock keeps its `_syncMode` scroll lock and unlock on pin or mode change, push storage, bounds, and pin work.
**Spec:** [janitor-overlay-lifecycle](../../../specs/janitor-overlay-lifecycle/SPEC.md), implementation decision 4.

## Problem and evidence

[vk-drawer-sidebar.js](../../../packages/components/overlay/vk-drawer-sidebar.js) and [vk-dock.js](../../../packages/components/overlay/vk-dock.js) are the two elements furthest from the common path. Both react to the `open` attribute directly in `attributeChangedCallback` instead of routing through `resolveOpenAttributeChange`, and both clear `open` in `close()` with no animation and emit `vk-close` without `animateOverlayClose`.

Both lock scroll, trap Tab, and move focus only in overlay mode. `vk-dock` does not lock scroll in `_onOpen`; `_syncMode` locks it and `_onOpen` calls `_syncMode`. A later pin or mode change calls `_syncMode` again and locks or unlocks scroll while the element stays open, using `isScrollLocked` beside `lockScroll` and `unlockScroll`. The dock also registers pin, media-query, resize, and scroll listeners and saves push storage.

`vk-dock` checks `dismissible` on Escape in overlay mode and on a backdrop click, and its backdrop exists only in overlay mode. Both elements emit `vk-open` only from `show()`.

## In scope

- Both elements use the shared lifecycle for their open and close path, with non-animated close, the overlay-mode guard, their focus rule, their close and open events, and the dock's dismissible rule and backdrop visibility supplied as configuration and hooks.
- `vk-dock` keeps owning scroll lock through `_syncMode`: pinning or a mode change while open unlocks in push and locks again in overlay, and the shared lifecycle does not assume it holds the lock for the whole open interval.
- `vk-dock` keeps its own pin, media-query, resize, and scroll listeners, push storage, bounds, and pin work in element hooks.
- Characterisation tests for both elements that pass before the switch and unchanged after it, including the dock's scroll lock across a pin or mode change while open.
- Regenerated Topcoat assets and Rust asset table committed with the change.

## Out of scope

- Animating their close, changing their events, or locking scroll in push or pinned mode.
- Moving dock's `_syncMode`, pin, storage, or bounds logic into the shared module.
- Changing the shared module's common behaviour beyond what the overlay-mode guard and hooks need.
- Migrating the other elements.

## Risks and unknowns

- A lifecycle that locks on open and unlocks on close for the whole open interval breaks dock pin switching. Check: the dock test pins or changes mode while open and asserts body scroll unlocks in push and locks again in overlay. Fallback: let dock own lock decisions through hooks and its own `_syncMode`, not a module-owned lock state.
- The backdrop in dock exists only in overlay mode, so a backdrop click test in push or pinned mode would prove nothing. Check: the test pins the backdrop click in overlay mode and asserts it is absent in push mode. Fallback: fix the fixture.
- Their non-animated close has no `data-closing` window, so a test reusing the animated assertion would fail for the wrong reason. Check: the tests assert `open` clears in the same turn and `data-closing` never appears. Fallback: assert the actual immediate close.
- The extra listeners and push storage can be dropped or doubled when `connectedCallback` and `disconnectedCallback` move. Check: a test that connects, opens, pins, and disconnects shows one listener set, the saved storage record, and scroll unlocked. Fallback: keep registration in element hooks that the shared lifecycle calls once.
- jsdom zero-size focusables hide the real focus target. Check: size at least two focusables with `sized()` in both tests. Fallback: fix the fixture.
- Generated Topcoat copies go stale on any edit here. Check: second `node rebuild.js` leaves `packages/topcoat` clean. Fallback: regenerate.

## Dependencies

Task 3 (`overlay-lifecycle-lightbox`), which follows it in the chain. Both edit the shared module and the generated Topcoat output, so this task is blocked by it.

## Approach

Configure both elements beside their markup, with the overlay-mode guard and the dock's `_syncMode` lock authority as the load-bearing differences. Keep dock's extra listeners, storage, bounds, and pin work in its own hooks and hand scroll lock decisions to `_syncMode` rather than to the shared close path. Pin both elements with characterisation tests before switching, including the scroll lock across a pin change while the dock stays open. Rejected: normalizing these elements onto animated close or always-on scroll lock, which the spec rules out.

## Acceptance criteria

- Given `vk-drawer-sidebar` or `vk-dock` opened by `show()`, by the `open` attribute, or by connecting with `open` set, then it opens with the same focus target and scroll lock as before and emits `vk-open` only from `show()`.
- Given either element closed, then `open` clears in the same turn with no `data-closing` attribute, `vk-close` fires as before, focus restores where it did before, and scroll unlocks where it had locked.
- Given `vk-drawer-sidebar` or `vk-dock` in overlay mode, when Escape or a backdrop click closes it, then it closes; given push or pinned mode, then Escape, Tab, and scroll lock do not apply and the dock backdrop is absent.
- Given `vk-dock` with `dismissible="false"` in overlay mode, when Escape is pressed or the backdrop is clicked, then it stays open.
- Given `vk-dock` open in overlay mode, when it is pinned or moves to push mode and back, then body scroll unlocks in push and locks again in overlay while the element stays open, and its storage record, bounds, and pin state match pre-switch behaviour.
- Given `vk-dock` connected, opened, pinned, and disconnected, then its pin, media-query, resize, and scroll listeners are each registered once and removed on disconnect.

## Proof

- `cd packages/components && npm test` passes with both elements' characterisation tests green on the commit before the switch and on the commit after, unchanged; both runs are recorded in the merge request.
- The `e2e` overlays scenario passes with its snapshot unchanged.
- `node rebuild.js` leaves `packages/topcoat` clean on a second run, and `topcoat:generated` and `topcoat:test` pass.

## Open decisions

None.

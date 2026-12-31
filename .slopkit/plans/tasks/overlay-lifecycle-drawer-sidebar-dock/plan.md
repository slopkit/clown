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
**Outcome:** `vk-drawer-sidebar` and `vk-dock` open and close through the shared lifecycle, clear `open` without animation, and lock scroll and trap Tab only in overlay mode, while dock keeps its own scroll lock and unlock on pin or mode change, push storage, bounds, and pin work, and nothing user-visible changes.
**Spec:** [janitor-overlay-lifecycle](../../../specs/janitor-overlay-lifecycle/SPEC.md), implementation decision 4.

## Problem and evidence

[vk-drawer-sidebar.js](../../../packages/components/overlay/vk-drawer-sidebar.js) and [vk-dock.js](../../../packages/components/overlay/vk-dock.js) are the two elements furthest from the common path. Both react to the `open` attribute directly in `attributeChangedCallback` instead of routing through `resolveOpenAttributeChange`, both clear `open` in `close()` in the same turn with no animation, and neither ever sets `data-closing`. Each copies the shadow click and document keydown wiring, the focus save and restore, and the scroll lock calls.

Their guards differ from each other and from the six elements already migrated:

- `vk-drawer-sidebar` closes on Escape, a backdrop click, and a close-button click in every mode, with `stopPropagation()` on Escape. It traps Tab only in overlay mode. Its backdrop is displayed in push mode too when the container query puts it below the medium breakpoint.
- `vk-dock` closes on Escape only in overlay mode and only while `dismissible`, ignores backdrop clicks when `dismissible="false"`, traps Tab only in overlay mode, and also closes on any shadow `[data-action="close"]` target. Its backdrop node exists in every mode and CSS hides it outside overlay mode.
- In both elements, focus moves to the first focusable in shadow then light DOM, else `.sidebar` or `.panel`, on the next animation frame, and only after an open in overlay mode. An open in push or pinned mode saves no focus target, so a later close restores nothing.
- Open and close events follow the path rather than the element: `show()` emits `vk-open` after the open side effects ran in the same turn, `close()` emits `vk-close` after cleanup and focus restore, and removing or setting the `open` attribute emits nothing.

`vk-dock`'s scroll lock lives in `_syncMode`, not in `_onOpen`: `_onOpen` calls `_syncMode`, and `attributeChangedCallback` calls it again after `_onOpen` or `_onClose`. `_syncMode` locks scroll only when the element is open in overlay mode and no custom `push-target` selector is set; the same call unlocks on a pin or mode change to push and re-locks on return to overlay. With a `push-target` selector, overlay mode leaves body scroll unlocked and applies contained host bounds instead. Dock also owns a pin toggle on `vk-change`, a media query on its breakpoint, two window resize listeners, a capturing window scroll listener, session storage of width and pin state, `data-intro` cleared after 400 ms, and push classes on the target.

## In scope

- Both elements open and close through the shared lifecycle, with non-animated close, their focus rule, their open and close events, and their Escape, Tab, backdrop, and close-button rules supplied as configuration and hooks.
- The overlay-mode guard covers Tab trapping, the focus save and target, and scroll lock on open, not Escape or backdrop clicks for drawer-sidebar, and not the backdrop click guard for dock, where `dismissible` is the only gate.
- `vk-dock` keeps owning scroll lock through `_syncMode`, including the `push-target` case, and the shared lifecycle does not assume it holds the lock for the whole open interval.
- `vk-dock` keeps its pin, media-query, resize, and scroll listeners, push storage, bounds, `data-intro`, and pin work in element hooks.
- Characterisation tests for both elements that pass before the switch and unchanged after it, covering both modes, both `dismissible` values on dock, the event paths and their order, and dock's scroll lock across a pin or mode change while open with and without a `push-target`.
- Regenerated Topcoat assets and Rust asset table committed with the change.

## Out of scope

- Animating their close, changing their events, or locking scroll in push or pinned mode.
- Adding a mode guard where none exists today, such as drawer-sidebar's Escape and backdrop handling in push mode, or changing backdrop visibility in dock.
- Moving dock's `_syncMode`, pin, storage, bounds, or `data-intro` logic into the shared module.
- Changing the shared module's common behaviour beyond what the mode guard and hooks need.
- Migrating the other elements.

## Risks and unknowns

- **The shared module's defaults do not match these two elements.** `createOverlayLifecycle` defaults to animated close with `openAttribute: 'resolved'`, an open-path lock and release on close, `vk-open` on `show()` and `vk-close` on close, and `dismissOnEscape` on. Both elements need `openAttribute: 'direct'` and `animated: false`, dock needs `lockScroll: false`, and drawer-sidebar's Escape guard must be a function so it still fires in push mode. Check: the characterisation tests assert no `data-closing`, no lock or focus save in push mode, dock's lock across a pin change, and drawer-sidebar Escape in push mode. Fallback: configure the differences in each element's lifecycle configuration; do not change the shared defaults, which tasks 1 to 3 rely on.
- **Module lock state breaks dock.** If the shared lifecycle locks on open and unlocks on close for the whole open interval, dock unlocks on pinning and never re-locks in overlay, or locks while contained on a `push-target`. Check: the dock test opens in overlay, pins (unlocks body scroll), goes back to overlay (locks again), and a second test with a `push-target` selector asserts overlay leaves body scroll unlocked and sets `data-contained`. Fallback: dock owns its lock through hooks and `_syncMode`; the shared lifecycle does not track dock's lock.
- **A single overlay-mode guard is wrong for Escape and clicks.** Applying the guard to all keyboard and click paths would stop drawer-sidebar closing on Escape in push mode, leak Escape to the page in overlay mode, or block the dock backdrop click when dismissible. Check: both tests press Escape and click the backdrop in push and overlay mode, with a body-level keydown listener observing propagation and with dock `dismissible="false"`. Fallback: keep the mode guard separate per path, Tab and lock only, and configure Escape and click guards per element.
- **The guard governs the open path, not close release.** Opening in overlay mode and switching mode to push before closing must still unlock the scroll locked on open and restore the saved focus. Check: a test opens in overlay, sets `mode="push"` (or `unpinned`), closes, and asserts `document.body.style.overflow` restored and focus back on the outside control. Fallback: the close hook releases without a mode check.
- **The backdrop's mode visibility cannot be tested in jsdom.** The node exists in markup in every mode, and drawer-sidebar's backdrop shows in push mode at narrow container width. A test asserting the backdrop is "absent in push mode" checks the fixture, not the behaviour. Check: the dock test asserts the `dismissible` guard and the overlay-mode click; visibility stays pinned by the CSS and the element markup unchanged. Fallback: leave mode guards off the click path rather than inventing a new one.
- **Non-animated close has no closing window.** Today `data-closing` never appears and `open` leaves in the same turn as cleanup. An assertion copied from an animated element fails for the wrong reason. Check: the tests assert `open` is gone synchronously, `data-closing` never appears, and at the moment `vk-close` fires scroll is unlocked and focus restored. Fallback: pin the immediate close.
- **Event paths and double registration.** Attribute opens and closes emit nothing; `show()` emits `vk-open` after lock and focus save; `close()` emits `vk-close` once after cleanup; and close removes `open` synchronously, which runs the attribute callback too. A shared close that emits from both points fires two `vk-close`, or two `vk-push-change { active: false }` when dock clears a push. Check: the tests record every event with the state of body overflow and active focus at each, assert no `vk-open` or `vk-close` on attribute changes or connect-with-open, and assert one event per `show()` or `close()`, including a second `close()` on a closed element. Fallback: one emit point in the shared close path and idempotent hooks.
- **Dock's extra listeners and storage can double or leak.** Dock registers two window resize listeners, a capturing scroll listener, a matchMedia change listener, a self `vk-change` listener, the shared document keydown and shadow click, and re-renders after `_mounted` resets on disconnect. Check: spy on `window`/`document` add and remove listener calls across connect and disconnect and assert every one is paired, and functionally disconnect while open and pushing: body scroll unlocks, push classes clear with one `vk-push-change { active: false }`, the storage record is saved, `open` remains, no `vk-close` fires, and later Escape or a click on the shadow does nothing. Fallback: keep registration in element hooks the shared lifecycle calls once.
- **jsdom hides the real dock mode and base focus target.** jsdom has no `matchMedia` and its 1024 px inner width equals dock's default breakpoint, so dock mounts pinned in push mode unless the fixture stubs `matchMedia` and sets `unpinned`, `mode`, or a smaller inner width; unsized focusables fall through to `.panel` and `.sidebar`. Check: both tests stub `matchMedia` before mounting, set the mode explicitly, size at least two focusables with `sized()`, stub `requestAnimationFrame`, and use fake timers for the 400 ms `data-intro`. Fallback: fix the fixture.
- **Generated Topcoat copies and the dock bundle limit.** Any edit to either element or to the shared module stales `packages/topcoat`. Dock already runs on a raised 15,500 byte gzipped limit, so the lifecycle import can push it over. Check: a second `node rebuild.js` leaves `git status --porcelain -- packages/topcoat` empty, and `node ci/verify-npm.mjs` (`npm:package`) keeps dock under 15,500 and drawer-sidebar under 11,000. Fallback: trim the module's imports, never hand-edit generated files; if the limit is still tight, say so in the MR instead of quietly raising it.

## Dependencies

Tasks 1 to 3 are merged: `core/vk-overlay-lifecycle.js` on `main` already provides `createOverlayLifecycle` with a per-element overlay mode guard, element-owned scroll lock (`lockScroll: false`), direct attribute close without animation (`openAttribute: 'direct'`, `animated: false`), per-path events, and extra listeners, click targets, and key handlers. Task 5 (`overlay-lifecycle-command-palette`, MR !92) follows this one and edits the same module and generated Topcoat output.

## Approach

Configure both elements beside their markup, with non-animated close and the mode guard's scoped effect as the load-bearing differences: the guard decides whether an open takes the scroll lock and focus target and whether Tab traps, while Escape and click rules stay as each element configures them. Leave dock's scroll lock with `_syncMode` through hooks, so pin and mode changes keep their current lock and unlock, and keep dock's listeners, storage, bounds, `data-intro`, and pin work in its own hooks. Keep open and close events tied to their paths, with cleanup before `vk-close` and no events from attribute changes. Pin both elements with characterisation tests before the switch, including dock pin and mode changes while open and with a `push-target`. Rejected: normalizing these elements onto animated close, one uniform overlay-mode guard, or module-owned scroll lock, all of which the spec rules out.

## Acceptance criteria

- Given `vk-drawer-sidebar` or `vk-dock` closed, when it opens by `show()`, by setting `open`, or by connecting with `open` set, then `open` is set, and in overlay mode body scroll locks, focus moves on the next animation frame to the first focusable in shadow then light DOM or to `.sidebar` or `.panel` when none is sized, and a close restores that focus; in push or pinned mode no scroll lock, focus move, or saved focus target happens.
- Given either element opened by `show()`, then `vk-open` fires once after scroll is locked and focus saved; opened by the attribute or by connecting with `open` set, then no `vk-open` fires.
- Given `vk-dock` opens, then `data-intro` is set and removed after 400 ms; opened in push mode, then push classes and `vk-push-change { active: true, width }` apply before `vk-open`.
- Given either element closed by `close()` or a close control, then `data-closing` never appears, `open` clears in the same turn, any scroll lock is released and focus saved on an overlay open is restored before `vk-close` listeners run, and `vk-close` fires once; given `open` is removed directly, then the same cleanup runs with no `vk-close`; given `close()` is called on a closed element, then nothing changes and no event fires.
- Given `vk-drawer-sidebar` open in any mode, when Escape is pressed then it closes and the keydown does not bubble past the document; when its backdrop or close button is clicked then it closes; when Tab is pressed in overlay mode then focus stays inside the element, and in push mode Tab is left to the page.
- Given `vk-dock` open in overlay mode and dismissible (default), when Escape is pressed or the backdrop is clicked then it closes and Escape does not bubble; given `dismissible="false"`, then likewise neither closes it; given push or pinned mode, then Escape bubbles unhandled, Tab is not trapped, and the backdrop is not shown.
- Given `vk-dock` open in overlay mode without a `push-target`, when it is pinned or its mode changes to push and then back to overlay, then body scroll unlocks in push and locks again in overlay while the element stays open, push classes and `vk-push-change` follow the mode, and the pin state and storage record match. Given a `push-target` selector, overlay mode leaves body scroll unlocked and applies contained host bounds instead.
- Given either element connected, opened, and then disconnected, then every listener it registered is removed, scroll is unlocked, no `vk-close` fires, and `open` stays on the element; dock also clears its push classes with one `vk-push-change { active: false }` if it was pushing and saves its storage record when a key is set; after disconnect, Escape and clicks on its shadow do nothing.
- Given a reader of either element, its differences from the common lifecycle (non-animated close, mode guard scope, Escape and click guards, dock's `_syncMode` lock, listeners, storage, bounds, `data-intro`, and pin) are stated in one configuration block beside its markup, and the element carries no copied listener wiring, open attribute handling, focus save or restore, or Tab trap.

## Proof

- `cd packages/components && npm ci && npm test` passes with the new characterisation tests for both elements green on the commit before the switch and on the commit after it, with no changed assertion; both runs are recorded in this MR by commit and job. The existing overlay tests (`tests/vk-overlay-focus.test.js`, `tests/vk-overlay-lifecycle.test.js`, `tests/vk-overlay-modal-drawer.test.js`, `tests/vk-overlay-confirm-form-dialog.test.js`) stay green.
- The characterisation tests cover both modes, both `dismissible` values on dock, the attribute and `show()`/`close()` paths, pin and mode switches while open with and without a `push-target`, and disconnect while open. They size at least two focusables with `sized()`, stub `matchMedia`, set dock's mode explicitly, stub `requestAnimationFrame`, use fake timers for the 400 ms `data-intro`, pair `addEventListener`/`removeEventListener` spies on `window` and `document`, and place a body-level keydown listener to observe Escape propagation.
- The `e2e` overlays and overlays-forms scenarios pass against `node serve.js .` with their snapshots unchanged. They cover modal, drawer, confirm, and form dialog only, so the dock and drawer-sidebar rest on the tests above.
- `node rebuild.js` leaves `git status --porcelain -- packages/topcoat` empty on a second run, and `topcoat:generated` (`bash ci/topcoat-generated.sh`) passes. `topcoat:test` needs cargo and nix, which this session lacks, so the pipeline is its run.
- `npm:package` passes `node ci/verify-npm.mjs`: every component that imports the shared module stays under its gzipped limit, including `vk-dock` at 15,500 and `vk-drawer-sidebar` at 11,000.
- In the two element files, a grep for `resolveOpenAttributeChange`, `animateOverlayClose`, `_previouslyFocused`, `trapTab`, `focusableIn`, and `document.addEventListener('keydown'` finds none. `lockScroll`, `unlockScroll`, and `isScrollLocked` remain only in dock's `_syncMode`, close hook, and disconnect hook, and dock's pin, media-query, resize, and scroll listeners and storage stay in the element.

## Open decisions

None.

---
title: "Share the overlay open and close lifecycle across the modal elements"
status: "status::ready"
kind: epic
spec: janitor-overlay-lifecycle
mr_iid: 76
---
# Share the overlay open and close lifecycle across the modal elements

**Outcome:** a maintainer changing how an overlay restores focus, locks page scroll, or closes on Escape edits one shared module instead of eight copied element bodies.

**Spec:** [SPEC.md](../../../specs/janitor-overlay-lifecycle/SPEC.md)

**Delivery shape:** medium · single epic with 5 tasks · one shared lifecycle module plus the migration of eight elements in small groups, each pinned by characterisation tests before it switches.

## Problem and evidence

`vk-modal`, `vk-drawer`, `vk-confirm`, `vk-form-dialog`, `vk-drawer-sidebar`, `vk-dock`, `vk-lightbox`, and `vk-command-palette` each define their own modal open and close path in `connectedCallback`, `disconnectedCallback`, `attributeChangedCallback`, `handleEvent`, `show`, `close`, and the `_onOpen`/`_onClose` pair. The shared modules from !66, `packages/components/core/vk-overlay-focus.js` and `packages/components/core/vk-overlay-motion.js`, own the focus trap, scroll lock, and close animation. The open and close half is still copied in all eight element files.

The copies have drifted. Reading the eight elements today shows:

- Six elements route the `open` attribute through `resolveOpenAttributeChange` and close through `animateOverlayClose`. `vk-drawer-sidebar` and `vk-dock` react to the attribute directly and clear `open` with no animation.
- `vk-form-dialog` checks `dismissible` on Escape and on a backdrop click. `vk-dock` checks `dismissible` on Escape in overlay mode and on a backdrop click, and its backdrop is visible only in overlay mode. The other six always dismiss.
- Focus lands on the first focusable in most elements, on the last focusable in `vk-confirm`, on the first non-footer form field in `vk-form-dialog`, and on its own search input in `vk-command-palette`. `vk-confirm` focuses and traps Tab only inside its shadow tree (`{ light: false }`), so a focusable slotted in light DOM is neither focused nor trapped; the other elements include light DOM focusables. `vk-command-palette` traps no Tab and never restores the previously focused element; the other seven save and restore it when they open modally, with `vk-drawer-sidebar` and `vk-dock` doing so only in overlay mode.
- Open and close events differ by open path as well as by element. `vk-modal`, `vk-drawer`, `vk-form-dialog`, `vk-drawer-sidebar`, and `vk-dock` emit `vk-open` only from `show()`; setting `open` does not emit it. `vk-command-palette` emits `vk-open` from `_onOpen`, so an attribute open or a connect with `open` set emits it, and the element has no `show()`. `vk-lightbox` and `vk-confirm` never emit `vk-open`. `vk-lightbox` emits only `vk-close`; `vk-confirm` emits `vk-confirm` or `vk-cancel` and no `vk-close`; `vk-form-dialog` emits `vk-cancel` then `vk-close` when it cancels.
- `vk-drawer-sidebar` and `vk-dock` lock scroll, trap Tab, and move focus only in overlay mode. `vk-dock` does not lock scroll in `_onOpen`; `_syncMode` does, and `_onOpen` calls `_syncMode`. A later pin or mode change calls `_syncMode` again and locks or unlocks scroll while the element stays open.
- `vk-confirm` and `vk-command-palette` have no `show()` method.

`packages/components/tests/vk-overlay-focus.test.js` covers the focus trap and scroll lock helpers and checks that all eight tags are defined. It does not pin the open and close path of any element, so these differences are not recorded by a test either.

One change to focus restore, the `open` attribute path, or Escape handling means editing eight files and checking eight elements by hand. Adding a modal element means copying the same lifecycle again. Nothing in an element marks which of its differences are intended.

## What the epic delivers

One module, `packages/components/core/vk-overlay-lifecycle.js`, owns the open and close lifecycle of a modal overlay. It exports helpers rather than a base class, like the focus and motion modules. It owns listener registration and removal for the common shadow click and document keydown pair, opening from a connected `open` attribute or an attribute change, Escape and Tab handling with optional dismissible and mode guards, backdrop and close-button clicks, the `show` and `close` shape with optional close animation, saving the previously focused element, locking and unlocking body scroll, and restoring focus.

Each element configures its differences in one place next to its markup: its focus rule and Tab trap scope, whether Escape and backdrop dismiss it, whether close animates or clears `open`, the events for each open and close path and their order, any mode guard, any opt-out from Tab trapping or focus restore, and extra keys, listeners, or click targets. Element-local side effects such as clearing form errors, refreshing palette results, updating a lightbox slide, dock push bounds, dock storage, and dock's `_syncMode` scroll locking stay in the element and run from its hooks.

Every element keeps its current behaviour and its current differences. No element gains or loses an attribute, property, event, focus target, animation, scroll lock, markup, or public module path.

## Out of scope

- Any change to observable behaviour, including aligning the differences listed above. `vk-form-dialog` and `vk-dock` keep their dismissible rules; `vk-confirm`, `vk-lightbox`, and `vk-command-palette` keep their event and focus differences; `vk-drawer-sidebar` and `vk-dock` keep non-animated close and overlay-only locking.
- Markup, styles, keyframes, attributes, events, focus targets, close animation, focus animation-frame timing, `data-closing` timing, scroll lock, part names, and CSS classes.
- Sharing the overlay CSS or the fade, pop, and slide keyframes that several elements copy inside their shadow styles.
- `vk-toast`, which animates a child toast element, and the site chrome dropdown panels, which are not modal overlays.
- Changing the behaviour of `core/vk-overlay-focus.js` or `core/vk-overlay-motion.js`.
- Moving any existing module from its public `/core/*` path. The new module is added beside it.
- A shared base class. The spec rejected `VkOverlayBase` because every element already extends the base element and the divergent paths would all become overrides.

## Tasks and order

| # | Task | Blocked by | Delivers |
| --- | --- | --- | --- |
| 1 | One shared open and close lifecycle, with modal and drawer on it | — | vk-modal and vk-drawer wire listeners, resolve the open attribute, animate close, lock scroll, and restore focus through one module, with their events, focus target, and data-closing timing unchanged |
| 2 | Confirm and form dialog keep their close events and focus rules | 1 | vk-confirm closes on confirm or cancel, focuses its last shadow button, traps Tab in its shadow tree only, and emits no vk-close; vk-form-dialog keeps its dismissible and submitting guards, focuses its first form field, and emits vk-cancel before vk-close |
| 3 | Lightbox keeps its arrow keys and its missing open event | 2 | vk-lightbox closes with animation and focus restore through the shared lifecycle, still navigates on ArrowLeft and ArrowRight, and still emits vk-close without vk-open |
| 4 | Drawer sidebar and dock keep non-animated close and overlay-only locking | 3 | vk-drawer-sidebar and vk-dock clear open without animation and lock scroll or trap Tab only in overlay mode; dock keeps its `_syncMode` scroll lock and unlock on pin or mode change, push storage, bounds, and pin work |
| 5 | Command palette keeps its search, outside click, and opt-outs | 4 | vk-command-palette closes through the shared lifecycle without a Tab trap or focus restore, keeps its input focus and search keys, and still closes on an outside click |

Task 1 is the first end-to-end slice. Each task is blocked by the one before it because all five edit the same shared module and its generated Topcoat output; the chain keeps each landing's element configuration, tests, and generated files in one reviewable slice.

## Risks that shape the split

- **The drift is easy to erase.** A shared lifecycle that normalizes Escape, focus restore, or close animation would change user-visible behaviour in several elements. Task 1 defines opt-in configuration for every difference found in the eight elements; tasks 2 to 5 keep each element's exceptions explicit and do not fix them.
- **Open events do not follow one rule.** `vk-open` fires only from `show()` in five elements, from `_onOpen` in `vk-command-palette`, and never in `vk-lightbox` or `vk-confirm`. The open path and the event hook are separate configuration points. Tasks 2, 3, and 5 absorb the exceptions.
- **Scroll lock is not owned only by open and close.** `vk-dock` locks scroll only inside `_syncMode`, not directly in `_onOpen`, and `_syncMode` also unlocks on a pin or mode change while the element stays open; both it and `vk-drawer-sidebar` lock only in overlay mode. A lifecycle that assumes it holds the lock for the whole open interval breaks dock pin switching. Task 4 absorbs this; the shared module lets an element own lock decisions through its mode guard and hooks.
- **Extra listeners and side effects differ per element.** `vk-form-dialog` listens for submit and clears errors on close; `vk-dock` registers pin, media-query, resize, and scroll listeners and saves storage; `vk-command-palette` registers a document mousedown listener and its own shadow key and input handlers, and refreshes results on open and close; `vk-lightbox` updates its slide on open. The shared module owns only the common click and keydown pair. Each element keeps its own listeners and side effects in its hooks. Tasks 2 to 5 absorb them.
- **Characterisation tests must pass before and after the switch.** Each task adds element-level tests first and switches the element in the same task. In jsdom, `focusableIn` drops every zero-size element (`visible` in `core/vk-overlay-focus.js`) and `tests/setup.js` stubs no sizes, so unsized tests always land on the `.panel` fallback. Every element's test must size at least two focusables with the `sized()` helper from `tests/vk-overlay-focus.test.js`, give `vk-form-dialog` sized controls inside and outside its footer, and give `vk-confirm` a sized light-DOM focusable beside its shadow buttons to pin its shadow-only scope. The tests also need fake timers for the 400 ms animation fallback and `animationend`, and the existing `requestAnimationFrame` stub for focus timing, or they will pin timing accidents instead of behaviour.
- **Generated assets move with every task.** `rebuild.js` copies every module reachable from `vk-all.js` into `packages/topcoat/assets/js/core/` and rewrites the asset table in `packages/topcoat/src/generated.rs`. The `topcoat:generated` CI job fails when the checked-in copies differ. Every task that edits the shared module or an element reruns `node rebuild.js` and commits the generated result.
- **The element files are independent; the module is not.** Tasks 2 to 5 edit separate element files but the same new module and generated Topcoat output, so parallel branches would conflict there. The tasks are chained in table order.

## Acceptance criteria

- Given the shared lifecycle module, when a maintainer changes how closing restores focus, how body scroll unlocks, or how Escape dismisses, then all eight modal elements follow the new rule without edits to any element file.
- Given any of the eight elements mounted with a focused control outside, when it opens from closed by `show()` where that method exists, by setting `open`, or by connecting with `open` already set, then it reaches the same focus target at the same animation-frame point, locks body scroll where it locked before, and changes no other observable state.
- Given any of the eight elements open, when Escape, a backdrop click, a close button, or the element's own close action is used, then it closes with the same animation or immediate clear, emits the same events with the same payloads in the same order, restores focus to the previously focused element where it did before, and unlocks scroll where it locked. When dismissal is disabled (`dismissible="false"` on `vk-form-dialog`, or on `vk-dock` in overlay mode), Escape and backdrop leave the element open.
- Given `vk-dock` open in overlay mode, when pinning or a mode change moves it to push mode or back to overlay, then body scroll unlocks in push and locks again in overlay while the element stays open, matching today's `_syncMode` behaviour.
- Given `prefers-reduced-motion: reduce`, when an animated element closes, then `open` and `data-closing` clear in the same turn and the same events fire in the same order as before.
- Given a new modal element, when its author supplies its focus rule, dismissible rule, close animation choice, close events, mode guard, extra keys, and close targets to the shared module, then the element contains no copied listener wiring, open attribute handling, focus save or restore, or scroll lock code.
- Given any of the eight element files, a reader can see its intended differences from the common lifecycle in one place: non-animated close and overlay-only locking for `vk-drawer-sidebar` and `vk-dock`, dock `_syncMode` scroll locking and unlocking, push storage, bounds, and pin behaviour, confirm's confirm and cancel events, shadow-only focus and Tab trap, and last-button focus, form dialog's dismissible and submitting guards and first-field focus, lightbox's arrow keys and absent open event, and command palette's search input focus, absent Tab trap, absent focus restore, and outside click close.
- Given the generated crate, the `packages/topcoat` JavaScript assets include the shared lifecycle module, the existing `/core/*` module paths remain, and the topcoat crate still builds and tests green.

## Proof

- `cd packages/components && npm test` passes, with new direct tests for `core/vk-overlay-lifecycle.js` and element-level characterisation tests for all eight elements. The direct tests use a minimal host element and cover listener removal, open on connect, attribute changes, Escape and Tab with and without dismissible and mode guards, custom focus rules, immediate and animated close, event order, scroll lock, focus save and restore, and the no-Tab-trap and no-focus-restore opt-outs.
- For each element, the characterisation tests run green on the commit before it switches and on the commit after, with no changed assertion. They assert the open attribute, emitted events and order, focused element, restored focus, `document.body.style.overflow`, and `data-closing` timing. The task records both runs in its merge request. Every element's test uses the `sized()` helper from `tests/vk-overlay-focus.test.js` on at least two focusables, because jsdom reports zero sizes and `focusableIn`'s `visible` filter otherwise drops every candidate and leaves only the `.panel` fallback. `vk-form-dialog` has sized controls inside and outside its footer so the first-field rule is distinguishable from the panel; `vk-confirm` has a sized light-DOM focusable beside its shadow buttons so the test pins its shadow-only `{ light: false }` focus target and Tab trap. `vk-dock`'s test changes pin or mode while open and asserts the scroll lock follows `_syncMode`.
- The `e2e` Hunt overlays scenario passes against `node serve.js .` (`HUNT_BASE_URL=http://127.0.0.1:8080 hunt run` after `npm ci` in `e2e`), with `e2e/features/__snapshots__/overlays.feature.snap` unchanged. It checks modal and confirm focus trap, scroll lock, Escape close, and restored scrolling in a real browser.
- In the merge request pipeline, the `npm:package` job's per-component gzip limit passes for every component and category that imports the shared module, so the new lifecycle module does not push an overlay bundle over budget.
- `node rebuild.js` followed by `git status --porcelain -- packages/topcoat` prints nothing on the second run, and the CI jobs `topcoat:generated` (`bash ci/topcoat-generated.sh`) and `topcoat:test` (`bash ci/topcoat-test.sh`) pass.
- Restricted to the eight element files, a grep for `resolveOpenAttributeChange`, `animateOverlayClose`, `_previouslyFocused`, and the common `document.addEventListener('keydown', this)` pattern finds only configured extras: dock's `lockScroll` calls in `_syncMode` and command palette's shadow key handler and document mousedown listener. The open attribute path, close animation, focus save and restore, and common keydown listener live in `core/vk-overlay-lifecycle.js` (with the motion helpers defined in `core/vk-overlay-motion.js`).

## Open decisions

None blocking the split. The spec settled the base-class question and tied the epic to preserving current differences. Removing a difference, such as giving `vk-command-palette` a Tab trap or focus restore, is a separate behaviour change and does not block these tasks.

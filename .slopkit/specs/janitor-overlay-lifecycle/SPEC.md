---
status: draft
---
# Share the overlay open and close lifecycle across the modal elements

Status: draft (kit::spec). Scope: the overlay elements in `packages/components` that open as a modal: `vk-modal`, `vk-drawer`, `vk-confirm`, `vk-form-dialog`, `vk-drawer-sidebar`, `vk-dock`, `vk-lightbox`, and `vk-command-palette`.

## Problem Statement

Eight elements hand-write the same modal open and close lifecycle. Each one subscribes a click listener on its shadow root and a keydown listener on the document in `connectedCallback`, removes them and unlocks scroll in `disconnectedCallback`, reacts to an `open` attribute change, handles Escape and Tab in `handleEvent`, implements `show` and `close`, saves the previously focused element before opening, locks body scroll, moves focus into the panel, then restores focus and unlocks scroll when closing.

[`core/vk-overlay-focus.js`](../../../packages/components/core/vk-overlay-focus.js) and [`core/vk-overlay-motion.js`](../../../packages/components/core/vk-overlay-motion.js) were extracted in !66, which took the focus trap, scroll lock, and close animation out of these elements. The open and close half was left in place. The same `_onOpen` focus block and `_onClose` restore block appear across the modal elements, and the same `show`/`close` shape appears in six of them. A change to focus restore, to the `open` attribute path, or to Escape handling means editing eight files and checking eight elements.

The duplication has already drifted where the copies diverge without a stated reason:

- Six elements map `open` through `resolveOpenAttributeChange` and animate their close; `vk-drawer-sidebar` and `vk-dock` react to the attribute directly and clear `open` without animation.
- `vk-form-dialog` checks `dismissible` on Escape and backdrop click; `vk-dock` checks it on Escape and backdrop click in overlay mode only; the other six always dismiss.
- Focus lands on the first focusable in most elements, on the last focusable in `vk-confirm`, on the first non-footer form field in `vk-form-dialog`, and on its own search input in `vk-command-palette`. `vk-confirm` also scopes its focus target and Tab trap to its shadow tree (`{ light: false }`), ignoring light-DOM focusables; the other seven include light DOM.
- `vk-command-palette` does not save or restore the previously focused element; the others do.
- `vk-lightbox` emits `vk-close` but no `vk-open`; `vk-confirm` emits `vk-confirm` or `vk-cancel` and no `vk-close`; `vk-drawer-sidebar` and `vk-dock` only lock scroll and trap Tab in overlay mode.
- `vk-dock` locks body scroll only in `_syncMode` (which `_onOpen` and the open attribute change call alongside pin, mode, breakpoint and push-target changes), not in `_onOpen` itself; `_onClose` and `disconnectedCallback` unlock directly.

Some of those differences are intended; nothing in the code marks which ones are.

## Solution

The open and close lifecycle of a modal overlay is defined once in a shared module, `core/vk-overlay-lifecycle.js`, following the composition pattern of the focus and motion modules. Each element keeps its markup, styles, focus target, close events, and extra keys, and configures the shared part with those choices. Adding or changing a modal rule then edits one module, and each element states its differences next to its own markup instead of burying them in copied code.

## Delivery shape

- Size: medium
- Shape: single-epic
- Rationale: one shared lifecycle module plus the migration of eight elements that each must keep their current behaviour; one epic whose tasks move the elements in small groups with characterisation tests pinned first.

## User Stories

1. As a maintainer changing how an overlay restores focus, locks page scroll, or reacts to Escape, I want that behaviour in one place, so one edit covers every modal element.
2. As a maintainer adding a new modal element, I want to supply only its markup, focus rule, and events, so I do not copy listener wiring and close animation from another element.
3. As a maintainer reading an element, I want its intended differences from the common overlay behaviour stated in that element, so an accidental divergence is easy to spot.
4. As a page using any of these elements, I want the attributes, events, focus movement, scroll lock, and markup to stay as they are, so the change is invisible.

## Implementation Decisions

1. The shared lifecycle lives in a new module `packages/components/core/vk-overlay-lifecycle.js` and exports helpers, not a base class. It follows the composition pattern of `vk-overlay-focus.js` and `vk-overlay-motion.js`; each element keeps its own hooks at the points where it differs.
2. The shared part owns: registering and removing the shadow click and document keydown listeners, resolving an `open` attribute change on connect and on change, handling Escape and Tab (including an opt-in dismissible check and an opt-in "only in overlay mode" guard), closing on backdrop or close-button clicks, the `show` and `close` methods with the optional close animation, saving the previously focused element, locking and unlocking body scroll, and restoring focus on close.
3. Each element supplies its differences as configuration: the focus target rule on open, whether Escape and backdrop dismiss it, whether close animates or clears `open` immediately, which events fire on open and on each close path and in what order, and any extra keys, listeners, or click targets it handles.
4. The existing per-element differences listed in the Problem Statement are behaviour, not accidents to clean up here. Every one of them is preserved, including: `vk-drawer-sidebar` and `vk-dock` keep their non-animated close and their overlay-only locking; `vk-dock` keeps its `_syncMode`-driven scroll lock, push-mode storage, bounds, and pin work; `vk-confirm` keeps `vk-confirm` and `vk-cancel` with its last-focusable target, its shadow-only focus and trap scope, and no `vk-close`; `vk-form-dialog` keeps its submitting guard, dismissible flag, and first-form-field target; `vk-lightbox` keeps arrow-key navigation and its single `vk-close`; `vk-command-palette` keeps search, its own input focus, and its missing focus restore.
5. No observable contract changes: element attributes and properties, event names, event payloads, event order, the `data-closing` attribute lifecycle and its timing under reduced motion, focus targets and the animation-frame timing of focus, scroll lock behaviour, shadow DOM markup, part names, and CSS classes. The existing public `/core/*` module paths stay where they are; the new module is added beside them.
6. The new module is browser code like the focus and motion modules. `node rebuild.js` copies it into `packages/topcoat/assets/js/core/` and regenerates the asset table in `packages/topcoat/src/generated.rs`; both generated outputs are committed in the same change.
7. Comments that become false are updated: the header of `core/vk-overlay-focus.js` currently says each overlay keeps its own open and close lifecycle, and the element doc blocks or the guide are corrected only where they name the lifecycle's location.

## Testing Decisions

- The seam is the element: tests mount each element in the existing jsdom + vitest setup under [`packages/components/tests`](../../../packages/components/tests/) and assert on the open attribute, emitted events, focused element, and `document.body.style.overflow`. [`tests/vk-overlay-focus.test.js`](../../../packages/components/tests/vk-overlay-focus.test.js) is the prior art for testing shared overlay helpers directly.
- Before an element switches, add characterisation tests at that seam for its open and close path: connect with `open` set, toggle the attribute, call `show` and `close`, press Escape and Tab, click the backdrop, and check the focus target, restored focus, scroll lock, `data-closing` attribute, and event order. Those tests pass before the migration and after it, unchanged. Size focusables as `sized()` does in `tests/vk-overlay-focus.test.js`: jsdom gives every element zero `offsetWidth`, `offsetHeight` and `getClientRects()`, and `focusableIn` drops zero-size elements, so unsized tests always fall back to the `.panel` instead of the element's own focus target. Give each element at least two sized focusables, give `vk-confirm` a sized light-DOM focusable to pin its `{ light: false }` scope, and for `vk-dock` check scroll lock through `_syncMode` on open, close, and mode or pin changes.
- The shared module gets direct tests with a minimal host element for listener wiring, the `open` attribute path, Escape and Tab handling with and without dismissible, animated and non-animated close, and focus save and restore, so the shared part is covered without any one component.
- Keep [`e2e/features/overlays.feature`](../../../e2e/features/overlays.feature) and its snapshot as the browser-level check for focus trap, scroll lock, and close; it must pass unchanged.
- Proof at the end: the element characterisation tests and the shared module tests pass under `npm test` in `packages/components`, `node rebuild.js` is clean on a second run, the `npm:package` job passes with every overlay bundle (which now includes `core/vk-overlay-lifecycle.js`) within its per-component gzipped size limit in `ci/verify-npm.mjs`, and a grep for the copied listener and focus-restore blocks finds them only in the shared module.

## Out of Scope

- Changing any element's markup, styles, animation keyframes, attributes, events, focus target, close animation, or user-visible behaviour.
- Sharing the overlay CSS or the fade, pop, and slide keyframes that are copied into several element stylesheets. Those live inside shadow roots and are a separate change.
- `vk-toast`, which animates a child toast element, and the site chrome's dropdown panels, which are not modal overlays.
- Changing the behaviour of the focus trap, scroll lock, or close-animation modules.
- Moving any existing module or file to a new public path.

## Further Notes

- Rejected: a `VkOverlayBase` class. Every one of the eight elements extends the existing base element, and a second inheritance level would force the divergent paths (confirm and cancel events, the drawer sidebar's non-overlay mode, the dock's push mode, the command palette's search) through overrides while moving every element's class hierarchy. Helpers in a module match the shape left by the focus and motion extraction and keep the differences visible in each element.
- Known leftover after this work: the fade, pop, and slide keyframes remain duplicated inside the element style strings; see Out of Scope.

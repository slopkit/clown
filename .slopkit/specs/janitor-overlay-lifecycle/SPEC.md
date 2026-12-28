---
status: draft
mr_iid: 76
---
# Share the overlay open and close lifecycle across the modal elements

Status: draft (kit::spec). Scope: the overlay elements in `packages/components` that open as a modal: `vk-modal`, `vk-drawer`, `vk-confirm`, `vk-form-dialog`, `vk-drawer-sidebar`, `vk-dock`, `vk-lightbox`, and `vk-command-palette`.

## Problem Statement

Eight elements hand-write the same modal contract. Each one subscribes a click listener on its shadow root and a keydown listener on the document in `connectedCallback`, removes them and unlocks scroll in `disconnectedCallback`, maps an `open` attribute change through `resolveOpenAttributeChange`, handles Escape and Tab in `handleEvent`, implements `show` and `close` on top of `animateOverlayClose`, saves the previously focused element before opening, locks body scroll, moves focus into the panel, then restores focus and unlocks scroll when closing.

[`core/vk-overlay-focus.js`](../../../packages/components/core/vk-overlay-focus.js) and [`core/vk-overlay-motion.js`](../../../packages/components/core/vk-overlay-motion.js) were extracted in !66, which took the focus trap, scroll lock, and close animation out of these elements. The open and close half was left in place. The same `_onOpen` focus block and `_onClose` restore block appear in modal, drawer, confirm, form-dialog, and lightbox, and the same `show`/`close` shape appears in five elements. A change to focus restore, to the `open` attribute path, or to Escape handling means editing eight files and checking eight elements.

The duplication has already drifted where the copies diverge without a reason. `vk-drawer-sidebar` closes without animation while `vk-modal` and `vk-drawer` animate, `vk-form-dialog` and `vk-dock` check `dismissible` on Escape and backdrop click while the others do not, and focus lands on the first focusable in one element, the last focusable in another, and the first form field in a third. Some of those differences are intended; nothing in the code marks which ones are.

## Solution

The open and close lifecycle of a modal overlay is defined once in a shared module. Each element keeps its markup, styles, focus target, close events, and extra keys, and configures the shared part with those choices. Adding or changing a modal rule then edits one module, and each element states its differences next to its own markup instead of burying them in copied code.

## Delivery shape

- Size: medium
- Shape: epic+tasks
- Rationale: each element can switch to the shared lifecycle on its own with its behaviour pinned, so one task per group of elements keeps each review readable.

## User Stories

1. As a maintainer changing how an overlay restores focus, locks page scroll, or reacts to Escape, I want that behaviour in one place, so one edit covers every modal element.
2. As a maintainer adding a new modal element, I want to supply only its markup, focus rule, and events, so I do not copy listener wiring and close animation from another element.
3. As a maintainer reading an element, I want its intended differences from the common overlay behaviour stated in that element, so an accidental divergence is easy to spot.
4. As a page using any of these elements, I want the attributes, events, focus movement, scroll lock, and markup to stay as they are, so the change is invisible.

## Implementation Decisions

- The shared lifecycle follows the composition pattern already used by the focus and motion modules: exported helpers in a new module under the library's `core` directory, no new base class. Each element keeps its own hooks at the points where it differs.
- The shared part owns: registering and removing the shadow click and document keydown listeners, resolving an `open` attribute change on connect and on change, handling Escape and Tab (including an opt-in dismissible check), closing on backdrop or close-button clicks, the `show` and `close` methods with the close animation, saving the previously focused element, locking and unlocking body scroll, and restoring focus on close.
- Each element supplies its differences as configuration: the focus target rule on open (first focusable, last focusable, first form field, or its own input), whether Escape and backdrop dismiss it, whether close animates or clears `open` immediately, which events fire on open and on each close path and in what order, and any extra keys or click targets it handles.
- Existing quirks are preserved unless a decision says otherwise. In particular `vk-drawer-sidebar` and `vk-dock` keep their non-animated close and their non-overlay mode, `vk-dock` keeps its push-mode storage and bounds work, `vk-confirm` keeps confirm and cancel events and its last-focusable target, `vk-form-dialog` keeps its submitting guard and dismissible flag, `vk-lightbox` keeps arrow-key navigation, and `vk-command-palette` keeps search and its own input focus.
- No observable contract changes: element attributes and properties, event names, event payloads, event order, the `data-closing` attribute lifecycle and its timing under reduced motion, focus targets and the animation-frame timing of focus, scroll lock behaviour, shadow DOM markup, part names, CSS classes, and the close animation. The public `/core/*` module paths stay where they are.
- The new module is browser code like the focus and motion modules. `node rebuild.js` must copy it into the Topcoat bundle and regenerate the asset table in the same change.

## Testing Decisions

- The seam is the element: tests mount each element in the existing jsdom + vitest setup under [`packages/components/tests`](../../../packages/components/tests/) and assert on the open attribute, emitted events, focused element, and `document.body.style.overflow`. [`tests/vk-overlay-focus.test.js`](../../../packages/components/tests/vk-overlay-focus.test.js) is the prior art for testing shared overlay helpers directly.
- Before an element switches, add characterisation tests at that seam for its open and close path: connect with `open` set, toggle the attribute, call `show` and `close`, press Escape and Tab, click the backdrop, and check the focus target, restored focus, scroll lock, `data-closing` attribute, and event order. Keep [`e2e/features/overlays.feature`](../../../e2e/features/overlays.feature) and its snapshot as the browser-level check for focus trap, scroll lock, and close.
- The shared module gets direct tests with a minimal host element for listener wiring, the `open` attribute path, Escape and Tab handling with and without dismissible, and focus save and restore, so the shared part is covered without any one component.

## Out of Scope

- Changing any element's markup, styles, animation keyframes, attributes, events, focus target, close animation, or user-visible behaviour.
- Sharing the overlay CSS or the fade, pop, and slide keyframes that are copied into several element stylesheets. Those live inside shadow roots and are a separate change.
- `vk-toast`, which animates a child toast element, and the site chrome's dropdown panels, which are not modal overlays.
- Changing the behaviour of the focus trap, scroll lock, or close-animation modules.
- Moving any module or file to a new public path.

## Further Notes

- Rejected: a `VkOverlayBase` class. Every one of the eight elements extends the existing base element, and a second inheritance level would force the divergent paths (confirm and cancel events, the drawer sidebar's non-overlay mode, the dock's push mode, the command palette's search) through overrides while moving every element's class hierarchy. Helpers in a module match the shape left by the focus and motion extraction and keep the differences visible in each element.
- Known leftover after this work: the fade, pop, and slide keyframes remain duplicated inside the element style strings; see Out of Scope.

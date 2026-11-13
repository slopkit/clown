---
title: The chat window renders from views fed by props
status: "status::draft"
kind: task
parent: chat-v2-seams
spec: janitor-chat-v2-decomposition
source_mr_iid: 21
split_from_mr_iid: 21
mr_iid: 22
---
# The chat window renders from views fed by props

**Outcome:** the three layout shapes and the three inner pieces — chat column, display popover, message popover — are separate components that take props and callbacks; the root only picks a shape, keeps `.sk-chat` with its `data-*` values, and keeps the element-level effects.
**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md`, Implementation Decisions ("View").

## Problem and evidence

`ChatV2.tsx` returns one 330-line JSX tree (1150-1483): three inline layout branches, the chat column, the composer wrapper, the display popover with its three seg groups, and the rail popover. Everything the window renders is one function body, so a change to the left layout is reviewed beside the session feed and the prompt lifecycle, and a plan that points at a layout line has to be re-found after every other edit.

## In scope

- A view component for each layout shape (`none`, `left`, `right`), fed by values and callbacks.
- Components for the chat column, the display popover, and the message popover.
- The root keeps the `.sk-chat` element, the `data-theme` / `data-side` / `data-status` / `data-fill` / `data-vk-phone` values, the popover anchoring, the fullscreen effects, and the phone-width observer.
- The same class names and the same DOM order as today.

## Out of scope

- Styling, the stylesheet, and any new control, pane, or tab.
- Prefs, session, and file access, which have landed by now.
- The transcript, composer, minimap, and tool renderers.

## Risks and unknowns

Popover anchoring uses refs that live in the root (`popoverRef`, `layoutBtnRef`). Moving the toggle button into a layout component loses the ref unless it is passed down or hoisted. Check: the display-settings tests (`tests/v2-element.test.tsx:86` and `:103`) still find the popover after the top tab strip.

The splitter writes `--panew` from the root's state. The view components take the value and the setter; they do not own the state. Check: dragging still changes the pane width and double-click still resets it.

The phone attribute comes from the root element's own box, because container queries only reach descendants. A view that wraps the measured element would read a different box. Check: `tests/v2-phone.test.tsx` unchanged.

## Dependencies

Tasks 1, 2, and 3 must land first: this moves the state consumers into components, and moving them twice is wasted work. It lands after task 3 and before task 5.

## Approach

One module per layout shape plus one for the three inner pieces, all under `src/v2/`. Props in, callbacks out; the components own only what they already own, such as drag and hover timers. Rejected: a single view component with an internal shape branch, which keeps the branch and the review size.

## Acceptance criteria

- A host renders the window in each shape: panes, splitters, tab strips, composer, display popover, and message popover are present with the class names they have today.
- `.sk-chat` carries the same `data-theme`, `data-side`, `data-status`, `data-fill`, and `data-vk-phone` values as before for every combination the suite covers.
- The display menu still sits after the top tab strip in the top layout, and switching layout, theme, and fullscreen from it still works.
- Dragging a splitter resizes its pane; double-clicking resets it.
- The phone attribute still follows the element's own width.

## Proof

- `cd packages/chat && npm test && npm run typecheck`.
- `tests/v2-element.test.tsx` display-settings, layout-event, and popover tests pass unchanged; `tests/v2-phone.test.tsx` and `tests/v2-chrome.test.ts` pass unchanged.
- Manual: `node serve.js packages/components`, chat demo, three shapes, both popovers, desktop and phone width, matching the pre-change window.

## Open decisions

None.

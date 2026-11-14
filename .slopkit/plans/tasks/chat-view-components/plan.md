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

**Outcome:** each of the three layout shapes is its own component, as are the chat column, the display popover content, and the message popover; every one of them takes values and callbacks from the root, and the root keeps `.sk-chat`, its `data-*` values, the popover anchoring, the fullscreen effects, and the phone-width observer.
**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md`, Implementation Decisions, "View".

## Problem and evidence

`packages/chat/src/v2/ChatV2.tsx` returns one JSX expression of about 330 lines (1150-1483). Inside it are three sibling shape branches, the chat column, the composer wrapper, the display popover with its three segment groups, and the rail popover. Everything the window draws is one function body, so a change to the left layout is reviewed next to the session feed and the prompt lifecycle.

The cost is already in the plans. `.slopkit/plans/epics/chat-viewport-behaviour/plan.md` line 43 cites "the `useMemo` handle object near line 763"; that object is at line 1082 today, and every plan in this area opens with a re-orientation pass.

The suite under-covers the shapes even more than it under-covers the lines. `tests/v2-element.test.tsx` asserts the display menu's place after the top tab strip (`:86`) and the popover re-anchoring after a layout switch (`:139`), both in the `none` shape, and it checks that `.layout.right` exists (`:133`). No test renders the left shape, and no test anywhere asserts a splitter, a side nav, or an inspector nav. So the boxes this task is about to move are the boxes nothing currently pins.

## In scope

- One component per layout shape (`none`, `left`, `right`), each arranging that shape's header, side or inspector box, content box, and vertical splitter.
- The chat column, the display popover content, and the message popover as their own components.
- The chrome each shape repeats (the dock title, the tab strip, the display toggle) rendered once and placed by the shape, not copied per shape.
- The same class names, the same DOM order, and the same mount/unmount behaviour on a shape switch as today.

## Out of scope

- The stylesheet and any visual change. Class names are a contract with it, nothing in it moves.
- Any new control, pane, tab, or handle method, and any change to prefs, session, or file access. Those land in tasks 1 to 3 and stay in the root.
- The horizontal splitter above the composer. It has a separator role and no handler today; it stays inert, and wiring it is not this task.
- Scroll restoration or transcript state across a shape switch. Today the transcript remounts when the shape changes; keep that, do not improve or worsen it.
- A new dependency.

## Risks and unknowns

**The display toggle carries two refs' worth of behaviour.** The root holds the popover element and the toggle button element, anchors one to the other on every layout switch, and closes it when a press starts outside both. If a shape renders its own copy of the toggle, the root anchors the popover to a button that is not on screen, or to a stale node.
Check: the ordering test (`tests/v2-element.test.tsx:86`) and the re-anchor test (`:139`) pass unchanged, and the popover stays open across a shape switch.

**Outside-click dismissal matches on `.layout-switch`.** The document listener accepts a press whose composed path reaches the popover or any `.layout-switch` ancestor. A shape that drops that wrapper closes the popover on the press that opens it.
Check: pressing the toggle opens the popover and keeps it open; pressing anywhere else closes it.

**The splitters have no test today.** Dragging writes the pane width through the root's state and a CSS variable on the layout box, and double-click resets it to a fixed value. Moving that markup is the first time anyone can break it silently, because nothing asserts it now. That gap is also why the characterization test below is not optional.
Check: the new splitter test passes before the split and after it, with the same numbers.

**The transcript remounts on a shape switch.** The chat column is a single element placed in different parents per branch, so switching shape already unmounts and remounts it. A split that hoists it into a stable position would change scroll behaviour for a reason nobody asked for.
Check: manual switch between all three shapes on a transcript with more than a screen of turns; the scroll position behaves as it does before the change.

**The message popover shares a hover grace with the minimap.** Leaving a mark starts a short close timer; entering the popover cancels it. If the timer moves into the popover component, that one grace becomes two owners and the popover closes while the pointer is on it.
Check: hover a mark, move onto the popover within the grace and keep it; the popover stays. Move away and it closes.

**Three shapes invite three copies of the header.** The only DOM-order assertion exists for `none`, so a shape that drops the title, the strip, or the toggle is invisible to the suite unless the parity test covers all three.
Check: the parity test asserts the toggle, strip, title, panes, splitters, composer and both popovers for every shape.

**A view that reaches for a hook would duplicate the state tasks 1 to 3 just centralised.** Views take values and callbacks; only the root reads prefs, session, and files.
Check: no view module calls the prefs, session, or file hook; the root is their single caller.

## Dependencies

Tasks 1, 2, and 3 land first. This task moves the state consumers into components, and moving them a second time after a hook lands is wasted work. It lands after task 3 and before task 5, on one branch at a time, because every task edits the same root component.

## Approach

The root stays the owner of state, refs, effects, and the `.sk-chat` element. It picks the shape by `side` and hands each view what that shape arranges: the chat column, the pane body, the shape's tab strip, the toggle, the pane width and its setter. A view knows where its boxes go for its shape and nothing else; it does not know what a session is.

The display popover host stays in the root, because anchoring and open/close are root effects; the new display-popover component owns the three groups and their callbacks, and is placed inside that host. The message popover component renders position, text, and the copy action, and receives keep-open and leave callbacks so the existing grace keeps one owner.

The composer and the horizontal splitter stay where they are in the tree: they are outside the shape branch today and identical in all three shapes, so a shape view does not own them and no shape can forget them.

The header pieces each shape repeats are rendered once and placed by the shape, rather than rebuilt per shape.

Rejected: one view component with an internal `side` branch, which keeps the branch and the review size; and views that call hooks, which moves state ownership back into the layout.

## Acceptance criteria

- A host setting `side` to `none`, `left`, or `right` sees the same boxes and controls it sees today: exactly one display toggle, the tab strip for that shape, the chat pane with transcript and minimap, the composer, the display popover with its three groups, and a vertical splitter exactly where today's shape has one.
- In `none` the toggle sits in the header's action slot after the tab strip; in `left` the toggle and title share the side top and the tab strip sits below them; in `right` the inspector strip comes first and the toggle follows it in the inspector head.
- `.sk-chat` carries the same `data-theme`, `data-side`, `data-status`, `data-fill`, and `data-vk-phone` values as before for every shape and theme.
- Opening the display popover, switching shape from it, then switching theme and fill still works: the popover follows the toggle into the new shape, stays open, and each press applies.
- Dragging the left splitter resizes the left pane within its bounds and double-clicking it restores the default; the right splitter does the same on its side, in the other direction and with its own bounds.
- Hovering a minimap mark shows the message popover with that message and a working copy action; entering the popover keeps it open, and leaving it closes it.
- A phone-width stage still sets `data-vk-phone` on `.sk-chat` from the element's own box, and a desktop-width stage does not.
- Switching shape still remounts the chat column as it does today, with no new scroll behaviour.
- The stylesheet and the package manifest are unchanged.

## Proof

- `cd packages/chat && npm test && npm run typecheck`, green.
- A new parity test at the element seam, run before the split and kept after it: for each of the three shapes, it mounts, sets the shape, and asserts the toggle, tab strip, chat pane, composer, both popovers, and the expected splitter count, plus `data-side`. It fails on today's tree only if a shape really lacks a piece, so it is written and green first, then used as the regression net.
- A new splitter test at the element seam: pointer-drag the left splitter and read the pane width written on the layout box; double-click and read the default back; the same for the right splitter and its own bounds.
- `tests/v2-element.test.tsx` keeps its ordering and re-anchor assertions with no change; `tests/v2-phone.test.tsx` and `tests/v2-chrome.test.ts` pass unchanged.
- `git diff --stat` on the chat package's stylesheet and `package.json` is empty.
- A search of the new view modules finds no call to the prefs, session, or file hook, so the root is their only caller.
- Manual: `node serve.js packages/components`, open the chat page, and step through all three shapes with a transcript longer than the viewport, both popovers, a splitter drag and reset on each side, and a phone-width window. The result matches the window before the change.

## Open decisions

None.

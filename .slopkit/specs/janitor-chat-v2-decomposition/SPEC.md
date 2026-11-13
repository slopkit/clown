---
mr_iid: 20
---
# Split the chat window into session-feed, prefs, and view

Status: draft (kit::spec). Scope: `packages/chat`, the v2 chat window.

## Problem Statement

The chat window lives in one component that holds everything: layout prefs,
REST hydration, `_rig/*` update routing, file fetching, prompt dispatch,
popover anchoring, fullscreen, and the whole render tree. That file is about
1500 lines today, and the component calls 21 `useState`, 21 `useEffect`, and 20
`useCallback` hooks in one body ([ChatV2.tsx](../../../packages/chat/src/v2/ChatV2.tsx)).

Two costs follow, both visible in this repository:

- The plans that drive chat work cannot cite a stable location. The viewport
  epic tells the implementer to find "the `useMemo` handle object near line
  763" ([plan.md](../../plans/epics/chat-viewport-behaviour/plan.md)). That
  object sits near line 1080 today, because unrelated edits pushed it down. Every
  plan and review in this area opens with a re-orientation pass.
- Work on one concern touches every other concern's code. Adding an autoscroll
  lock, a display menu, or an error entry each edited the same 1500-line file,
  the layout stylesheet, and the element bridge. The file is the churn leader
  of the package: 17 commits in the last three months.

The same coupling shows up one layer out. The element wrapper re-declares all
16 handle methods by hand ([chat.tsx](../../../packages/chat/src/elements/chat.tsx)),
so a new handle capability is three coordinated edits: the handle type, the
implementation inside the monolith, and the string-named bridge.

## Solution

The component becomes a composition of four things with separate lifetimes:
layout preferences, the session feed, read-only file access, and the view. Each
one can be read, tested, and changed on its own, and the view file drops to the
size of the layout it actually draws. The public element API does not move, so
every embedding page and every test keeps working.

## Delivery shape

- Size: medium
- Shape: epic+tasks
- Rationale: each seam can ship on its own with the suite green, but they share
  one entry point, so one task per seam keeps each review readable.

## User Stories

1. As a maintainer reading a plan that touches the chat window, I want each
   concern named on its own, so a plan can point at that concern instead of a
   line number that moves.
2. As a maintainer changing the chat feed, I want the wire-format handling and
   the REST hydration in one place, so adding a session field or a `_rig/*`
   payload is one edit and one test.
3. As a maintainer changing the layout, I want the render tree separated from
   the state that feeds it, so a styling or pane change does not require
   reading the prompt lifecycle.
4. As a maintainer adding a handle capability, I want the handle contract
   implemented in one place, so the element bridge does not need a parallel
   edit.

## Implementation Decisions

Split the component by lifetime, not by JSX block.

**Layout preferences.** One hook owns `side`, the two pane widths, `theme`,
`tab`, and `inspect`, plus their `localStorage` record. It exposes the values,
the setters, and the callbacks that notify the host (`onLayout`, `onTab`,
`onTheme`). Saving stays keyed to the same storage key and the same shape, so
an existing reader keeps its prefs.

**Session feed.** One hook owns the session object: initial merge of the
`session` prop, hydration from the three REST endpoints, routing of `_rig/*`
updates, and the `ChatV2Handle` mutators that write session fields. The
translation from wire payloads (`_rig/session_context`, `git status`,
unified diffs, structured diff files) stays as pure functions in the session
module, next to the turn transitions. The hook composes them and owns the
effects.

**File access.** One hook owns the two lazily fetched trees and the single-file
read, including the bearer header and the "fetch errors are silent" policy.
The three REST calls repeat that header and policy today; they should share one
request helper, with the swallowing made explicit at the call site.

**Turn lifecycle.** Prompt dispatch and turn settling stay in the session
module and the feed hook. The view must not branch on turn state beyond what
it renders.

**View.** The three layout shapes (`none`, `left`, `right`) become separate
view components that take props and callbacks, and the chat column, the display
popover, and the message popover each get their own component. The root keeps
the `sk-chat` element, the `data-*` state attributes it already sets, the
popover and fullscreen effects, and the phone-width observer.

**Contracts that stay fixed.** The `slopkit-chat` tag, its attributes and
properties, the 16 methods on `ChatV2Handle`, the `data-theme` / `data-side` /
`data-status` / `data-fill` / `data-vk-phone` attributes, and every CSS class
name used by the layout stylesheet. No new dependency, no state library.

## Testing Decisions

The existing seam is the element itself: tests mount `slopkit-chat` in jsdom
and assert on the rendered shadow tree, the `handle` methods, and emitted
events ([v2-element.test.tsx](../../../packages/chat/tests/v2-element.test.tsx)).
Keep that seam for the whole change. It observes what a host page observes, and
it already stubs `fetch` and the ACP source, which is what the session-feed and
file hooks need.

Before moving each concern, pin its behaviour at that element seam. The merge
of REST context and `_rig/session_context` payloads has such a test now; the
remaining ones are prefs round-tripping across a remount, the queue append and
flush paths, and the lazy file fetch. Where a transition is already a pure
function in the session module, keep asserting it directly, as
`tests/v2-session.test.ts` does today.

Do not add a test that asserts a hook's internal call order. The seams are the
element and the pure session functions.

## Out of Scope

- Any change to what the chat window does: no new pane, tab, control, styling,
  or handle method. This work moves code and pins it, nothing else.
- The transcript, composer, minimap, and tool renderers. They are already
  separate components with their own tests.
- The ACP transport and the model layer.
- The unused exports in the v2 barrel: `endTurn`, `enqueuePrompt`, and
  `flushQueue` are exercised only by tests, while the component appends and
  flushes the queue itself. Removing them or wiring the component through them
  is a separate change with a behaviour question (the two flush paths differ on
  whether running turns are marked done first).
- Splitting the layout stylesheet.

## Further Notes

A companion janitor MR moves the session-context merge and the end-of-prompt
transition into the session module, so the feed hook starts from a smaller
surface. That change kept behaviour: 192 tests pass, `tsc --noEmit` is
clean, and `node rebuild.js` regenerates identical artifacts.

A rejected alternative: introducing a state machine library or an event bus to
mediate between the panes. Nothing here needs one. The concerns are separated
by lifetime, and React state plus the existing session functions already carry
that.

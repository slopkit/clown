---
title: "Chat v2 seams: prefs, session feed, file access, and view split out of ChatV2"
status: "status::draft"
kind: epic
spec: janitor-chat-v2-decomposition
source_mr_iid: 20
split_from_mr_iid: 20
mr_iid: 21
---
# Chat v2 seams: prefs, session feed, file access, and view split out of ChatV2

**Outcome:** The chat window is a composition of four pieces with separate lifetimes, plus one handle implementation. Layout prefs, the session feed, read-only file access, and the view each live on their own; `ChatV2.tsx` draws layout and picks a view, and no longer owns prefs storage, REST hydration, `_rig/*` routing, or file fetching. The `slopkit-chat` contract does not move, so every embedding page and every test keeps working.

**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md` (MR !20).

**Delivery shape:** medium · epic + 5 tasks · each seam can land alone with the element suite green, but they share one root file, so they land in order rather than in parallel.

## Problem and evidence

One component holds everything. `packages/chat/src/v2/ChatV2.tsx` is 1483 lines, with 20 `useState`, 21 `useEffect`, and 20 `useCallback` calls in a single body: layout state, the session object, turn state, the composer draft, two file trees, popover state, and fullscreen state.

Two costs are visible in this repository.

Plans cannot cite a stable location. `.slopkit/plans/epics/chat-viewport-behaviour/plan.md` line 43 points at "the `useMemo` handle object near line 763"; that object is at line 1082 of `ChatV2.tsx` today. Every plan and review in this area opens with a re-orientation pass.

A handle capability costs three coordinated edits: the type in `ChatV2.tsx`, the implementation inside the monolith, and one of the 11 hand-written re-declarations in `packages/chat/src/elements/chat.tsx`, where `ChatV2Handle` has 13 methods.

## What the epic delivers

- **Prefs.** One hook owns `side`, both pane widths, `theme`, both tab selections, and their `localStorage` record under `slopkit.chat.prefs`, and it emits `onLayout`, `onTab`, and `onTheme`. A remount restores what the user had, with the same storage key and shape.
- **Session feed.** One hook owns the session object: the merge of the `session` prop, hydration from the three REST endpoints, `_rig/*` routing, and the handle mutators that write session fields. Wire translation (`_rig/session_context`, git status, unified diffs, structured diff files) becomes pure functions in `session.ts`, asserted directly.
- **File access.** One request helper carries the bearer header for the two lazily fetched trees and the single-file read, and a failed fetch returns nothing at the call site. The trees still fetch once per session, only when a pane that needs them opens.
- **View.** Each layout shape (`none`, `left`, `right`) is a view component fed by props and callbacks, and the chat column, display popover, and message popover are their own components. The root keeps `.sk-chat`, its `data-*` attributes, popover anchoring, the fullscreen effects, and the phone-width observer.
- **Handle.** The 13 `ChatV2Handle` methods have one implementation, and the element bridge derives its methods from the handle instead of re-declaring 11 by hand, while keeping the pre-mount call queue.

## Out of scope

- Any change to what the chat window does: no new pane, tab, control, styling, or handle method. The work moves code and pins it.
- The transcript, composer, minimap, and tool renderers. They are already separate components with their own tests.
- The ACP transport and the model layer.
- The unused v2 barrel exports `endTurn`, `enqueuePrompt`, and `flushQueue`. Removing or wiring them is a separate change with a behaviour question.
- Splitting the layout stylesheet.
- Any new dependency or state library.

## Tasks and order

| # | Task | Blocked by | Delivers |
| --- | --- | --- | --- |
| 1 | Layout prefs live in one hook | — | side, widths, theme, and both tabs are read, written, persisted, and emitted from one place; a remount restores them |
| 2 | Session feed lives in one hook | — | one place owns the session object, its REST hydration, `_rig/*` routing, and the handle mutators; the wire translations are pure functions in the session module |
| 3 | File access lives in one hook | — | both trees and the single-file read go through one authenticated helper, still lazy and still silent on failure |
| 4 | The view renders from props | 1, 2, 3 | the three layout shapes and the chat column, display popover, and message popover are separate components; the root only picks one and keeps the element-level effects |
| 5 | One handle implementation | 1, 2 | the 13 methods are implemented once and the element bridge derives them, so a new capability is a type plus one implementation |

Tasks 1, 2, and 3 own disjoint state, and any order between them works behaviourally. They are listed so each MR is one seam; see the conflict risk below before running any two at once. Task 4 needs the hooks to feed it, and task 5 needs the prefs and feed mutators to have a home.

## Risks that shape the split

- **One root file, so one seam at a time.** Every task edits `ChatV2.tsx`. Parallel branches would conflict in the same regions, and the conflicts would land in the middle of a move. Run them in the listed order on one branch at a time.
- **The translations are not in `session.ts` yet.** The spec's Further Notes say a companion janitor MR moved the session-context merge and the end-of-prompt transition into the session module. On main, `227d633` moved the end-of-prompt transition (`finishPromptTurn`); `mergeSessionContext`, `mergeRigUpdate`, and `mergeRemote` still sit in `ChatV2.tsx` at lines 404, 422, and 449. Task 2 owns moving them, so do not assume they are already there.
- **The bridge runs before React mounts.** `defineReactElement` installs `extend` before the component mounts and queues calls in `pendingActions`; `setTheme`, `setLayout`, and `addAttachment` also hold element-level state until then. Task 5 must keep that queue and those element properties. A handle-derived bridge that only works after mount breaks the documented pre-mount behaviour.
- **The tests observe the element.** The suite mounts `slopkit-chat` in jsdom and asserts on the shadow tree, the handle, and the emitted events. Pin the prefs round-trip there before moving prefs; the REST/rig merge (`tests/v2-element.test.tsx:400`), the queue flush (`:349`), and the lazy file fetch (`:452`) are already pinned. Do not assert a hook's internal call order.
- **The contract is fixed.** The `slopkit-chat` tag, its attributes and properties, the 13 handle methods, the `data-theme` / `data-side` / `data-status` / `data-fill` / `data-vk-phone` attributes, every CSS class name used by the layout stylesheet, and the prefs storage key and shape.

## Acceptance criteria

- A host page mounts `slopkit-chat`, switches to the left layout, drags the pane to 300px, chooses the dark theme and the Git tab, then remounts: the window opens left at 300px, dark, on the Git tab, and `localStorage["slopkit.chat.prefs"]` holds the same keys and shape as before.
- A host page supplies `baseUrl`, `sessionId`, and `token`: the context, git, and diff panes fill from the three REST reads with the bearer header; a `_rig/session_context` update replaces those fields in place; and a turn that ends only through `_rig/session_context` with status `idle` stops being busy.
- A host page opens the Files pane: the tree appears after one request, leaving and returning shows it without a second request, and a failed request leaves an empty pane with no error surface, then a later open retries.
- A host page calls handle methods before and after mount (`setSession`, `setLayout`, `setTheme`, `setAutoscroll`, `finishTurn`, `addAttachment`): each applies exactly once at the right time, and the element exposes all 13 methods.
- The three layout shapes render the same panes, splitters, tab strips, composer, display popover, and message popover, with the same class names and the same `data-*` attributes on `.sk-chat`.
- A maintainer adds one handle method: the type and one implementation change, and the element exposes it without a bridge edit.
- The chat package's test suite and typecheck pass, and no dependency is added.

## Proof

- `cd packages/chat && npm test && npm run typecheck`, with the output showing every suite green.
- A prefs round-trip test at the element seam in `tests/v2-element.test.tsx`, alongside the existing merge (`:400`), queue flush (`:349`), and lazy files (`:452`) tests.
- `grep -rn "slopkit.chat.prefs" packages/chat/src` names only the prefs hook; `grep -c "fetch(" packages/chat/src/v2/ChatV2.tsx` prints `0`; the handle methods are defined once and the element bridge contains no per-method re-declaration.
- `node serve.js packages/components`, open the chat demo, and switch through all three layouts, the display popover, and the Files and Git panes.

## Open decisions

None that block the split.

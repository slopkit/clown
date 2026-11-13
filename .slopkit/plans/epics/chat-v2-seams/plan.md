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

**Delivery shape:** medium · epic + 5 tasks · each seam lands alone with the element suite green, but they share one root component, so they land in order rather than in parallel.

## Problem and evidence

One component holds everything. `packages/chat/src/v2/ChatV2.tsx` is 1483 lines and calls 21 `useState`, 21 `useEffect`, and 20 `useCallback` in a single body: layout state, the session object, turn state, the composer draft, two file trees, popover placement, and fullscreen. `useMemo` appears once, for the handle.

Two costs are visible in this repository.

Plans cannot cite a stable location. `.slopkit/plans/epics/chat-viewport-behaviour/plan.md` line 43 points at "the `useMemo` handle object near line 763"; that object is at line 1082 of `ChatV2.tsx` today. Every plan and review in this area opens with a re-orientation pass.

A handle capability costs coordinated edits. `ChatV2Handle` has 13 methods. The element hand-writes delegates for 11 of them, and those delegates are not one-line copies: `connect`, `disconnect`, `setTheme`, `setLayout`, and `addAttachment` also hold element state until React mounts. Adding a capability means touching the handle type, the implementation inside the monolith, and the bridge, then checking the pre-mount path by hand.

## What the epic delivers

**Prefs.** One hook owns `side`, both pane widths, `theme`, both tab selections, and their `localStorage` record under `slopkit.chat.prefs`. It exposes the values, the setters, and the host notifications. A remount restores what the user had, with the same storage key, the same six keys, and the same behaviour when storage cannot be parsed. An explicit `side` or `theme` prop still wins over the stored value, and still records itself to storage as it does today.

**Session feed.** One hook owns the session object: the seed from the `session` prop, which still replaces the whole object on a new prop identity, hydration from the context, git-status, and git-diff endpoints, `_rig/*` routing, and the handle mutators that write session fields. Wire translation (`_rig/session_context`, git status, unified diffs, structured diff files) is a set of pure functions in the session module, next to the turn transitions, asserted directly. `getSession` keeps returning the newest session synchronously.

**File access.** One request helper carries the base URL, session id, bearer header, and the silent-failure policy. Both trees and the single-file read go through it. Each tree still fetches once per session, only when a pane that shows it opens; a failed fetch leaves the pane empty with no error shown and retries on a later open; a session change clears both trees.

**View.** Each layout shape (`none`, `left`, `right`) is a view component fed by props and callbacks, and the chat column, display popover, and message popover are their own components. The root keeps `.sk-chat`, its `data-*` attributes, popover anchoring, the fullscreen effects, and the phone-width observer.

**Handle.** The 13 `ChatV2Handle` methods have one implementation. The element generates its 11 delegates from one type-checked list of handle method names, through one runner that keeps the pre-mount call queue. A list entry is a name, plus the element-state hook for the five methods that need one, never a delegate body. Adding a handle method needs no bridge edit; exposing it on the element is one name in that list. Two of the thirteen are not element methods today: `getSession` is reachable only through `el.handle`, and `getAutoscroll` through `handle` or the `autoscroll` accessor. That stays true.

## Out of scope

- Any change to what the chat window does: no new pane, tab, control, styling, or handle method. The work moves code and pins it.
- Widening the element API. The element does not gain `getSession` or any other method it lacks today; that is an API change, not a move.
- The transcript, composer, minimap, and tool renderers. They are already separate components with their own tests.
- The ACP transport and the model layer.
- The unused v2 barrel exports `endTurn`, `enqueuePrompt`, and `flushQueue`. Removing or wiring them is a separate change with a behaviour question (the two flush paths differ on whether running turns are marked done first).
- Splitting the layout stylesheet.
- Any new dependency or state library.

## Tasks and order

| # | Task | Blocked by | Delivers |
| --- | --- | --- | --- |
| 1 | Layout prefs live in one hook | — | side, both widths, theme, and both tabs are read, written, persisted, and notified from one place; a remount restores them and storage keeps its six keys |
| 2 | Session feed lives in one hook | — | one place owns the session object, its REST hydration, `_rig/*` routing, and the handle mutators; wire payloads translate through pure functions in the session module |
| 3 | File access goes through one request helper | — | both trees and the single-file read share one authenticated call, still lazy per pane and still silent on failure with a retry on the next open |
| 4 | The view renders from props | 1, 2, 3 | the three layout shapes and the chat column, display popover, and message popover are separate components; the root only picks one and keeps the element-level effects |
| 5 | One handle implementation | 1, 2 | the 13 methods are implemented once, the element generates its delegates from one list, and a new handle capability needs no bridge edit |

The blockers say what must exist, not which branches can run at once. Every task edits the same root component, so the landings are serial in the order shown.

## Risks that shape the split

- **One root component, so one seam at a time.** Every task edits `ChatV2.tsx`. Parallel branches would conflict inside a move. Run them in the listed order on one branch at a time, and do not start any of them while another chat change is open against the same component.
- **The translations are not in `session.ts` yet.** The spec's Further Notes describe a companion janitor MR that moved the session-context merge and the end-of-prompt transition into the session module. On this tree only `finishPromptTurn` is there; `mergeSessionContext`, `mergeRigUpdate`, and `mergeRemote` still sit in `ChatV2.tsx` (lines 404, 422, 449), with `asRecord`, `contextPairs`, `gitEntriesFrom`, and `parseUnifiedDiff` behind them. Task 2 owns moving them and starts its plan from the code, not from that note.
- **The bridge runs before React mounts.** `defineReactElement` installs the element's methods in the constructor and queues calls in `pendingActions`. Five of the eleven delegates also carry element state on the way: `connect` stores `pendingSource`, `setTheme` and `setLayout` write the element attribute that the `theme` and `layout` accessors read until mount, `addAttachment` appends to `attachments`, `disconnect` clears the pending source. Task 5 keeps that behaviour; a runner that only serves mounted calls breaks the documented pre-mount path.
- **The handle the element holds is the first one, and it is not stable.** `mapProps` builds `onLayout`, `onAttachment`, and `onReady` fresh on each render, and the handle memo depends on them, so React re-creates the handle while `onReady` fires once. It works today because the first handle's closures only touch the same element and refs. A prefs or feed hook that gives the handle closures over hook state would leave the element calling a stale handle. Task 5 makes the handle stable (refs behind stable callbacks) or proves the staleness harmless.
- **Today's notification timing is not symmetrical.** `theme` notifies the host from an effect, so it fires on mount; `layout` and `tab` notify only from their setters, so they do not. Hosts never saw a mount-time `layout` or `tab` event, and collapsing all three into one effect adds one. Preserve each call site's timing. The same applies to the `session` prop: a new prop identity replaces the whole session object today, hydration included, and the hook must not quietly turn that into a merge.
- **The suite shares one jsdom `localStorage`, and nothing resets it.** The mount effect writes prefs on every mount, so tests already inherit the previous test's `pane`, `tab`, and `theme`; the current tests survive by calling `setLayout("none")` explicitly. A prefs round-trip test that stores `tab: "git"` or `theme: "dark"` breaks the tests after it, including the lazy-files test that clicks the Files tab. Task 1 adds a storage reset to the suite setup before it adds the round-trip test.
- **The contract is fixed.** The `slopkit-chat` tag, its attributes and properties, the 13 handle methods and which of them the element exposes, the `data-theme` / `data-side` / `data-status` / `data-fill` / `data-vk-phone` attributes, every CSS class name used by the layout stylesheet, and the prefs storage key and shape.

## Acceptance criteria

- A host page switches to the left layout, drags the pane to 300px, picks the dark theme and the Git tab, then reloads: the window opens left at 300px, dark, on the Git tab, and `localStorage["slopkit.chat.prefs"]` holds the same six keys, with the same value types, as before the change. A host page that pins `side="right"` keeps the right pane across a reload even when storage says left.
- A host page supplies `baseUrl`, `sessionId`, and `token`: the context, git, and diff panes fill from the three REST reads, each request carrying the bearer header; a `_rig/session_context` update replaces those fields in place; a `_rig/git_status` update changes the changed-file list without touching the file tree; and a turn that ends only through `_rig/session_context` with status `idle` stops being busy.
- A host page opens the Files pane and then the Git pane: each tree appears after one request, leaving and returning shows it without a second request, a failed request leaves an empty pane with no error shown and a later open retries, and switching to another session clears both.
- A host page calls element methods before and after mount (`connect` with a source, `setSession`, `setLayout`, `setTheme`, `setAutoscroll`, `finishTurn`, `addAttachment`): each applies exactly once, in call order, after mount; `theme`, `layout`, and `autoscroll` read back what was set before mount; and the element still exposes its 11 methods plus those accessors, with `getSession` and `getAutoscroll` reachable only through `handle`.
- The three layout shapes render the same panes, splitters, tab strips, composer, display popover, and message popover as today, with the same class names and the same `data-theme` / `data-side` / `data-status` / `data-fill` / `data-vk-phone` values on `.sk-chat`.
- A maintainer adds one handle method: the handle type and its one implementation change, the element compiles untouched, and the method is callable through `handle`. Exposing it on the element is one name in one list.
- The chat package's test suite and typecheck pass, no dependency is added, and no existing test assertion is relaxed to make the move pass.

## Proof

- `cd packages/chat && npm test && npm run typecheck`, with every suite and the typecheck green in the output.
- Element-seam tests, all in `tests/v2-element.test.tsx`: the new prefs round trip across unmount and remount, alongside the existing merge (`:400`), queue append and flush (`:349`), and lazy file fetch (`:452`) tests. `git diff` on that file shows an added test and a storage reset, no changed expectation.
- Pre-mount element calls: a test that sets `layout`, `theme`, `autoscroll`, an attachment, and a session before `onReady`, then asserts each landed once and the element attributes and accessors agree.
- Pure-function tests in `tests/v2-session.test.ts` for the payload translations task 2 moves out: session context as pair array and as object map, `_rig/git_status`, unified diff, and structured diff files.
- `grep -rn "slopkit.chat.prefs\|localStorage" packages/chat/src` names the prefs module only; `grep -n "fetch(" packages/chat/src/v2/ChatV2.tsx` prints nothing once task 3 lands; the element bridge has one runner and one list, no per-method delegate body.
- `git diff --stat` on `packages/chat/package.json` is empty.
- Manual check: `node serve.js packages/components`, open the chat demo, switch through all three layouts, both popovers, and the Files and Git panes, at desktop and phone widths. They render as before.

## Open decisions

None blocking the split. One question is settled here rather than deferred: the element keeps exactly the methods it exposes today, and the generated delegates cover those names. Handing the element the two methods it never had would be an API addition, and it belongs in its own change.

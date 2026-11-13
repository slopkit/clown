---
title: The session object is owned by one feed hook
status: "status::draft"
kind: task
parent: chat-v2-seams
spec: janitor-chat-v2-decomposition
source_mr_iid: 21
split_from_mr_iid: 21
mr_iid: 26
---
# The session object is owned by one feed hook

**Outcome:** one module owns the session object — the prop seed, the three REST reads, `_rig/*` routing, and the handle mutators that write fields — and its wire translations are pure functions tested directly.
**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md`, Implementation Decisions ("Session feed").

## Problem and evidence

`ChatV2.tsx` merges session payloads in three functions that sit in the component file: `mergeSessionContext` at 404, `mergeRigUpdate` at 422, and `mergeRemote` at 449, with `asRecord`, `contextPairs`, `gitEntriesFrom`, and `parseUnifiedDiff` behind them. `session.ts` holds the turn transitions only; `finishPromptTurn` is there, the session merge is not. Hydration runs from an effect at 641-676 that builds the bearer header inline and calls all three endpoints, and `handleUpdate` at 781 routes `_rig/*` updates and, on a `_rig/session_context` with status `idle`, finishes the running turn. A maintainer changing one session field touches the component, and the translation has no direct test.

The spec's Further Notes describe a companion janitor MR that moved the merge into the session module. On this tree only `finishPromptTurn` is there, so this task starts from the code above.

## In scope

- One hook owns the session object and returns it with the mutators the handle needs (`setSession`, `getSession`).
- The seed from the `session` prop, which still replaces the whole object when its identity changes, hydration included.
- Hydration from `/context`, `/git/status`, and `/git/diff`, each carrying the bearer header when a token is set, and no request when the base URL or session id is missing.
- `_rig/session_context`, `_rig/git_status`, and `_rig/file_diff` routing, including the idle-status turn settle.
- The wire translations move into the session module as pure functions with direct tests: session context as pair array and as object map, git status, unified diff, structured diff files.

## Out of scope

- The file trees and the single-file read (task 3).
- Prompt dispatch, the queue, and the composer.
- Any new session field or endpoint.

## Risks and unknowns

A new `session` prop identity must keep replacing the object, not merging into it. Check: set a prop with fewer fields and assert the absent ones are gone. Fallback: record today's behaviour before the move and compare.

A hydration response that arrives after a session switch must not land. The current effect guards with an `alive` flag; the hook needs the same guard. Check: resolve a stubbed fetch after `setSession` with a new id.

`getSession` must return the newest session synchronously. A hook that returns a closure over render state goes stale for the element. Check: call `setSession`, then `handle.getSession()` in the same tick.

The idle settle writes turn state as well as session state. If the hook owns only the session, the settle reaches the turn reducer through a callback. Check: a `_rig/session_context` with `status: "idle"` still stops a running prompt and lets a queued one flush.

## Dependencies

No code prerequisite. `ChatV2.tsx` is a shared surface, so the branch lands after task 1 (prefs) and before task 3.

## Approach

`src/v2/session.ts` gains the pure translators beside the turn functions. A new feed module owns the hook: the state, the hydration effect, the update router, and the two mutators. The root passes in the turn-settle action, because the feed does not own turns. Rejected: leaving the translators in the component and moving only the state.

## Acceptance criteria

- A host supplies a base URL, session id, and token: the context, git, and diff panes fill from the three reads, and each request carries `Authorization: Bearer <token>`.
- A `_rig/session_context` update replaces the fields it carries in place and leaves the rest.
- A `_rig/git_status` update changes the changed-file list and leaves the file tree alone.
- A `_rig/session_context` with status `idle` ends the running turn, and a queued prompt then sends.
- A new `session` prop identity replaces the object: fields the new prop omits are gone.
- `handle.getSession()` returns the session written by the last `setSession`, read immediately after it.
- No request is made when the base URL or session id is empty.

## Proof

- `cd packages/chat && npm test && npm run typecheck`.
- `tests/v2-session.test.ts` asserts the moved translations directly: context pairs and object map, git status, unified diff, structured files.
- `tests/v2-element.test.tsx:400` (REST merge and rig update) and `:349` (queue flush) pass unchanged; an element test covers the idle settle through `_rig/session_context`.
- `grep -n "mergeSessionContext\|mergeRigUpdate\|mergeRemote" packages/chat/src/v2/ChatV2.tsx` prints nothing.

## Open decisions

None.

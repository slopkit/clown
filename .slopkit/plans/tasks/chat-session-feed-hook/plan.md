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

**Outcome:** one module owns the session object (the prop seed, the three REST reads, `_rig/*` routing, and the handle mutators that write fields), and its wire translations are pure functions tested without mounting the component.
**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md`, Implementation Decisions ("Session feed").

## Problem and evidence

The session payload code lives in `packages/chat/src/v2/ChatV2.tsx` and nowhere else: `asRecord` (264), `contextPairs` (271), `normalizeGitStatus` (298), `gitEntriesFrom` (314), `parseUnifiedDiff` (340), `mergeSessionContext` (404), `mergeRigUpdate` (422), `mergeRemote` (449). All eight are module-private, so no test can call one. The element test at `tests/v2-element.test.tsx:400` is the only coverage of the merge, and it can only observe it through rendered pane text.

The state and the effects that feed it sit far apart. The session state is created at 527, the prop replacement effect at 647-649 writes the whole object, hydration at 651-673 fires when `baseUrl`, `sessionId`, or `token` changes, builds its bearer header inline, and merges with an `alive` guard, the update router at 781-804 swallows every `sessionUpdate` starting with `_rig/` and settles a running turn on an idle context, and the handle mutators are at 1105 (`setSession` merges a patch) and 1108 (`getSession` reads `sessionRef.current`, written during render at 563). `session.ts` (772 lines) holds the turn transitions only; `finishPromptTurn`, `finishRunning`, and `applyUpdates` are there.

The cost is the one this epic names. Changing one session field means finding eight helpers in a 1483-line component, and the only way to check the translation is to mount the element and read the shadow DOM. `grep -rn "getSession" packages/chat/tests` prints nothing today, so the one mutator whose freshness matters has no test at all.

## In scope

- One feed hook owns the session object: the seed from the `session` prop, the three reads, the `_rig/*` routes, and the `setSession` / `getSession` mutators.
- A new `session` prop identity still replaces the whole object, not a merge into it, and the three reads run again when the new object changes `baseUrl`, `sessionId`, or `token`.
- Hydration: one GET each to `/v1/sessions/{id}/context`, `/git/status`, and `/git/diff` under one `Promise.all`; a non-ok response and a thrown error both yield nothing; a response that lands after the session or prop changed is ignored; no request when the base URL or session id is empty or when `fetch` is unavailable.
- The bearer header on those three reads when a token is set, and no authorization header when it is not.
- The merge rules stay as they are: context accepts a pair array or an object map, plus `paths`, `usage`, and the string fields in `CONTEXT_STRINGS`; git status writes only `session.git`, because the changed-file list must never overwrite the file tree; file diff replaces `diffs`; hydration accepts both a unified diff string and a structured `{files}` / `{diffs}` array, while the `_rig/file_diff` route accepts the unified string plus `untracked` names that become empty old/new entries.
- `_rig/*` routing keeps its two properties: every kind starting with `_rig/` stays out of the transcript, and an idle `_rig/session_context` settles a running turn even when the payload carries no session field.
- The translators become pure functions in the session module beside the turn functions, with no React import, tested directly.
- `setSession` keeps merging a patch into the current object. `getSession` keeps returning the newest session the last `setSession` or merge left, not a snapshot from an earlier render.

## Out of scope

- The file trees and the single-file read, and the shared request helper that will carry the base URL, session id, and header for them. That is task 3; this task keeps its own three requests.
- Prompt dispatch, the queue, the composer, and turn rendering. The hook reports a settled turn; the root still owns turn state.
- Unifying the two diff shapes (hydration accepts structured files, the rig route does not) or adding an abort signal. Both are behaviour changes with their own questions.
- Any new session field, endpoint, or handle method, and any change to what the element exposes.
- Removing the unused `endTurn`, `enqueuePrompt`, and `flushQueue` barrel exports.

## Risks and unknowns

A new prop identity must replace, not merge. Check: mount with a two-field prop, then pass a prop with one field and assert the other is gone from the pane. Fallback: record today's replacement behaviour in an element test before the move and compare.

Hydration can loop. The effect depends on the three scalar keys today, so a merge does not re-trigger it. A hook that depends on the session object, or that returns a new object from every merge, fetches forever. Check: count `fetch` calls after a hydration settles (three), then fire a `_rig/session_context` merge and assert the count is still three. Fallback: depend on the three keys and return the previous object when a merge changes nothing, as `mergeSessionContext` and the empty-diff branch already do.

A stale hydration can land on a new session. The effect's cleanup sets `alive = false`; the hook needs the same guard, including for a prop replacement that changes the session id. Check: stub `fetch` to resolve after `setSession` with a new id, then assert the old agent is absent. Fallback: key the guard to the session id at request time.

A stale merge base loses a field. `setSession` and the router both use functional updates today. A hook that closes over the rendered session and spreads it will drop a field written by an update that landed first. Check: two `_rig/session_context` updates fired in one `act`, each carrying a different field, then assert both are present. Fallback: a ref the setters read.

The idle settle crosses the seam. The hook owns the session; the root owns turns. If the settle becomes an effect on a status the hook reports, it also fires on unrelated renders. Check: an idle `_rig/session_context` ends a running turn and the queued prompt then sends; a non-idle context update leaves the turn running. Fallback: the root passes the settle action in and the hook calls it in the same handler as the merge.

`getSession` can freeze. The handle is memoized, so a `getSession` that closes over rendered state returns whatever the handle was built with forever. It must read a ref. Check: `setSession({agent:"x"})` inside `act`, then `el.handle.getSession().agent` is `"x"`, and after a `_rig/session_context` merge the merged field is visible. Note that reading in the same tick before React re-renders returns the previous value today; that is the current contract and this task does not change it.

The session module must stay React-free. `tests/v2-session.test.ts` imports it directly with no render, and the element and React layers import it too. Check: the new pure cases run with a direct import and no `act`. Fallback: put the hook in its own module rather than in `session.ts`.

Security: the session mutators carry a bearer token, and the host chooses the origin. The token must reach only `baseUrl` plus the three session paths, must not appear in a URL, and must not surface in an error message, a console call, or the silent-failure path. Check: with a token set, every `fetch` call's URL is the expected session URL and its headers are exactly `{authorization: "Bearer t"}`; with no token there is no authorization key; with no base URL or id there is no call; a rejected fetch produces no console output and no token in the DOM. Task 3 replaces this header code with the shared helper, so the duplication is deliberate for one task.

## Dependencies

No code prerequisite. `ChatV2.tsx` is the shared surface, so this branch lands after task 1 (prefs) and before task 3, which replaces the three requests with the shared helper.

`src/v2/session.ts` is re-exported by the v2 barrel with an explicit name list. The translators need module exports for direct tests, not new barrel entries, so the public surface does not grow. The barrel list stays as it is.

## Approach

The wire translations become pure functions in `session.ts` next to the turn transitions, taking a `SessionInfo` and a payload and returning a `SessionInfo`, with the same short-circuits as today. Nothing there imports React, so the payload rules can be read and tested without a component.

A separate feed module owns the hook: the session state, its ref, the hydration effect, the `_rig/*` router, and the two mutators. The root passes in the turn-settle action and keeps turn state, which is why the hook does not import the turn reducer directly. The hook returns the session value plus the stable router and mutators the handle exposes.

Rejected: moving only the translators and leaving the state in the root. That leaves the ownership problem, which is what the epic task names. Rejected: moving turn state into the hook too. Turns have their own lifecycle and their own task order, and the idle settle is the only place the two meet.

The hydration header stays inline for this task. Task 3 is where one request helper takes it over, and building that helper here would put task 3's design in task 2's diff.

## Acceptance criteria

- A host supplies `baseUrl`, `sessionId`, and `token`: the context, git, and diff panes show the values from the three reads, and each read carries `Authorization: Bearer <token>`.
- A host supplies the base URL and session id without a token: the three reads still happen and carry no authorization header.
- A host supplies an empty base URL or an empty session id: no request is made and the panes keep what the host put there.
- A read fails with an HTTP error or a network error: the session keeps its previous values and the user sees no error.
- A `_rig/session_context` update carrying some fields replaces those fields and leaves the others; the same context sent as a pair array and as an object map produces the same key/value list.
- A `_rig/git_status` update replaces the changed-file list and leaves the context, usage, and diffs as they were.
- A `_rig/file_diff` update replaces the diff list, untracked names appear as files with empty old and new text, and a payload with nothing parseable leaves the list as it was.
- A `_rig/*` update of an unknown kind changes neither the session nor the transcript.
- A `_rig/session_context` with status `idle` ends the running turn, and a prompt queued behind it then sends.
- A host passes a new `session` object: the object is replaced, fields the new object omits are gone, and the three reads run again when its base URL, session id, or token differs from the previous one.
- `setSession({agent: "x"})` leaves the other fields in place; `getSession()` afterwards returns the session with `x`, and it also returns a field written by a `_rig` merge.
- A maintainer calls the translators from a plain test with no component mounted and gets the pair list, the git entries, and the per-file diffs back.
- The element still exposes the same methods, with `getSession` reachable only through `handle`.

## Proof

- `cd packages/chat && npm test && npm run typecheck`, both green.
- `tests/v2-session.test.ts` gains direct cases for the moved translations, imported from `../src/v2/session.js` with no render: a context pair array, an object map including a non-string value, a malformed context, porcelain codes `A C D R M ? !` and an unknown code, an `{entries}` / `{git}` / bare-array git payload with a pathless entry skipped, a multi-file unified diff with `\ No newline` and a rename, a structured `{files:[{path,oldText,newText}]}` payload, and an empty payload through each entry point.
- `tests/v2-element.test.tsx:400` and `:349` pass unchanged, and `git diff` on that file shows only added tests and imports, no relaxed expectation.
- New element tests: an idle `_rig/session_context` ends a running turn and the queued prompt sends; a new `session` prop drops an omitted field and re-runs the three reads only when a key changed; an empty base URL or id makes no `fetch` call; the header is `Bearer t` with a token and absent without one; a late hydration does not land; `setSession` then `getSession` reads the newest session.
- `grep -n "mergeSessionContext\|mergeRigUpdate\|mergeRemote\|parseUnifiedDiff\|contextPairs\|gitEntriesFrom\|normalizeGitStatus" packages/chat/src/v2/ChatV2.tsx` prints nothing.
- `grep -n "fetch(" packages/chat/src/v2/ChatV2.tsx` names the file-access calls only; the three session reads are in the feed module.
- `git diff --stat packages/chat/package.json` is empty, and `git diff packages/chat/src/v2/index.ts` is empty.

## Open decisions

None.

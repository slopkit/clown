---
title: File access goes through one authenticated request
status: "status::draft"
kind: task
parent: chat-v2-seams
spec: janitor-chat-v2-decomposition
source_mr_iid: 21
split_from_mr_iid: 21
mr_iid: 24
---
# File access goes through one authenticated request

**Outcome:** both file trees and the single-file read reach the runtime through one request path that carries the base URL, session id, bearer header, and silent-failure rule; each tree still fetches once per session, only when its pane opens, retries after a failure, and never paints a response that belongs to a session the pane has left.
**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md`, Implementation Decisions ("File access").

## Problem and evidence

`packages/chat/src/v2/ChatV2.tsx` makes four authenticated reads across three places: the session hydration batch (`/context`, `/git/status`, `/git/diff`), the Git pane's tree (`/files`), the Files pane's tree (`/files?root=1`), and the single-file read (`/file?path=`). The two file trees and the read each rebuild the same pieces by hand: the `if (!base || !id || typeof fetch !== "function")` guard, the `{ authorization: "Bearer …" }` header, the `${base}${path}` join, and the collapse of a non-ok status, a thrown fetch, and an unparsable body into "nothing".

Because no function states that rule, the README argues it in prose: "while the read is in flight the pane shows `Loading files…` … and a failed request retries the next time the pane is shown." A fifth endpoint has nowhere to get the rule from except by copying one of the three call sites.

The same block also has no session guard of its own. The tree read resolves into `setFiles` / `setRootFiles` with no check that the session it was started for is still the one on screen, so a slow response can paint the previous session's tree after a switch. The session-change effect at `:676` clears the values but cannot retract a request already in flight.

## In scope

- One request function, exported from the v2 module, that owns the guard, the base URL and session id, the bearer header, and the collapse of non-ok, thrown, and unparsable to null. Both trees and the file read call it.
- The caller keeps the decision about whether the returned body is usable, because the two callers differ: a tree treats a body without a `files` array as a failure and clears its retry flag, the file read returns whatever parsed.
- Each tree still makes one request per session, only when a pane showing it opens. Leaving and returning in the same session does not refetch.
- A failed tree read shows no error text and retries on the next open. `{files: []}` is a success: the pane says it has no files, and returning does not refetch.
- A session change empties both trees, and a response belonging to the previous session never paints.
- The file read uses the session current at call time, so a read after a switch goes to the new id, and returns null on any failure.
- Nothing is sent when the base URL or session id is missing, or when `fetch` is not a function.

## Out of scope

- The hydration reads for context, git status, and git diff. The session feed task owns them; this task does not move them into the shared function.
- Pane rendering: the tree and diff components, sorting, selection, the preview effect, and the loading and empty copy.
- Any new endpoint, query parameter, or response shape. `/files`, `/files?root=1`, and `/file?path=` keep their paths and their `encodeURIComponent` path encoding.
- Backoff, caching beyond the per-session flags, abort signals, and surfacing errors to the host.

## Risks and unknowns

**The preview re-read follows the read function's identity.** `FilesPane` re-runs its read effect whenever its `readFile` prop changes identity. Today that callback has empty deps and reads the session through a ref, so a `_rig` session update does not re-read the open file. A version memoised on the session object would re-read on every update. Check: read a file, append a session update, assert one `/file?path=` request. Fallback: keep reading the session through the ref.

**A stale tree response paints over a new session.** The request resolves after the session changed and writes the old paths. Check: start a tree read for `s1` whose promise is held, switch to `s2`, resolve the `s1` promise, assert the `s1` paths never render. Fallback: if the guard cannot live in the shared function without a new state layer, put it at the two tree call sites; the criterion stands either way.

**The tree's success rule is finer than HTTP.** A 200 whose body lacks a `files` array counts as a failure and retries; `{files: []}` counts as success and does not. Collapsing both into "parsed something" would turn a broken server into a permanently empty pane. Check: one case per body.

**The current tests pin the request shape.** `tests/v2-element.test.tsx:488` asserts `toHaveBeenCalledWith("http://runtime.test/v1/sessions/s1/files?root=1", expect.anything())`. The move must keep one `fetch` call per path, the same URL string, and an options object, or that assertion changes for a reason unrelated to the seam. Check: the case at `:452` passes without an edit.

**Failure is the loading text, not an empty pane.** On failure `rootFiles` stays null, so the Files pane keeps `Loading files…`; the Git pane falls back to the changed-file subset from the session. The epic's "empty pane" is no error and nothing stale, not new copy. This task keeps the rendering and the tests assert no error text rather than new text.

**Security: the bearer token and a caller-shaped path.** The token is the only credential and must reach the runtime only as the request header, never in a URL or a message. The file path goes into a query string, so a path containing `&`, `#`, or a space must stay encoded, or it can rewrite the request (`?path=a&root=1`). Check: a read of `a b&c#d.txt` sends `%20`, `%26`, `%23` and the same authorization header; grep shows the token only on the header line.

## Dependencies

- The session feed task (task 2) lands first. It moves the session state and the hydration reads out of the same effect block, and this task must not touch those reads. The epic table lists no blocker for task 3; the serial order is what keeps the two changes off one region.
- The view task (task 4) waits for this one, because it passes the read function down through its new components.

## Approach

A module-level function in the v2 area takes the session-shaped input (base URL, id, token) and a path, and returns the parsed body or null. It owns the guard, the header, the file path's `encodeURIComponent`, and the null collapsing. It returns null rather than throwing, so the caller's silence is visible where the call is made, which is what the spec asks for.

The two tree effects keep their refs and their visibility conditions, and the session-change effect keeps clearing both values. The read function keeps reading the session through the ref so its identity stays stable across session updates. The shared function is exported so a unit test can call it without mounting the element.

Rejected: a client object or a configurable fetch wrapper, which would invent options nobody sets. Also rejected: a `useSessionFiles` hook holding both trees now. The spec says "one hook owns the two lazily fetched trees and the single-file read", but the view task is about to lift that state into props, so moving it twice buys nothing; the shared request path is the durable part, and the hook lands with the view if it still earns its keep.

## Acceptance criteria

- A host with a base URL and session id opens the Files pane: exactly one request goes to `/files?root=1` with the bearer header, and the tree renders.
- The same host opens the Git pane: one request goes to `/files`, and the tree renders. The request fires only when that pane opens, in either layout shape.
- The host leaves a pane and returns in the same session: the tree is still there and no second request goes out.
- A tree request fails through a network error, a non-ok status, or a body without a `files` array: no error text appears, and reopening the pane sends a new request. A `{files: []}` body is a success: the pane reports no files, and reopening sends nothing.
- The host switches to another session: both trees empty, opening each pane requests the new id, and a response for the previous session that arrives after the switch never renders.
- The host opens a file: the preview comes from `/file?path=<encoded>` with the bearer header; a path with a space, `&`, or `#` reaches the runtime as the same path; a non-ok or unparsable response leaves no preview and no error. After a session switch, the read goes to the new id.
- A session without a base URL or id, or an environment without `fetch`, sends nothing and shows no error.

## Proof

- `cd packages/chat && npm test && npm run typecheck` green, with no existing assertion edited; the lazy case at `tests/v2-element.test.tsx:452` keeps its URL-and-options assertion.
- A unit test for the new function, in the style of `tests/v2-session.test.ts`: header present with a token and absent without one, missing base or id sends nothing, `!ok`, a rejected `fetch`, and a `json()` that throws all return null without throwing.
- Element tests for what the suite cannot see today: leave-and-return counts one request; failure then reopen counts two; `{}` retries while `{files: []}` does not; a session switch clears and refetches with the new id; a held `s1` response resolved after the switch never renders.
- A read test: success body rendered as a preview, `!ok` leaves none, the URL carries the encoded path and the bearer header, the id follows a switch, and one session update after a read does not re-read.
- `grep -n "fetch(" packages/chat/src/v2/ChatV2.tsx` names only the hydration reads the session feed task still owns, and prints nothing once that task has landed.

## Open decisions

None. The failure rendering and the scope of the spec's "one hook" are settled above.

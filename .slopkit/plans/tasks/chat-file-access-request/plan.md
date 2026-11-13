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

**Outcome:** both trees and the single-file read share one request path that carries the base URL, session id, bearer header, and silent-failure policy; the trees stay lazy per pane and retry after a failure.
**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md`, Implementation Decisions ("File access").

## Problem and evidence

`ChatV2.tsx` builds the same header three times and calls `fetch` at 659 (hydration), 701 (tree), and 738 (single file). `requestFiles` at 688 and `readFile` at 730 each repeat the base/id/token guard and the `response.ok ? json : null` swallow. A failure leaves a pane empty, which is intended, but nothing in the code says so, and a fourth call site would copy the policy again.

## In scope

- One request helper takes the session's base URL, id, and token, and returns the parsed body or null.
- Both trees (`/files`, `/files?root=1`) and the single-file read (`/file?path=`) go through it.
- Each tree still fetches once per session, only when a pane that shows it opens.
- A failed fetch leaves the pane empty, shows no error, and retries on a later open.
- A session change clears both trees.
- `readFile` still returns null on a failed or unparsable response.

## Out of scope

- The tree and diff components' rendering, sorting, and selection.
- Any new endpoint or query parameter.
- Restyling the empty or loading pane.

## Risks and unknowns

The lazy `requested` flag is set before the request and cleared only on failure, so leaving and returning does not refetch. The helper must keep that. Check: the existing lazy test at `:452` plus a leave-and-return step.

A body that is not `{files: string[]}` currently clears the flag and retries, while a body with an empty list is a success. Keep the distinction. Check: stub a 200 with `{}` and with `{files: []}`.

Tests stub `globalThis.fetch` and assert call counts and headers. The helper must keep one `fetch` call per path and the same header shape, or those assertions change for reasons unrelated to the move.

## Dependencies

Task 2 moves the session state this helper reads, so this lands after it. `ChatV2.tsx` is shared, so it lands before task 4.

## Approach

A small v2 module exports the request function: it takes the session-shaped input and a path with its expected JSON type, and returns the body or null. The three call sites use it. The trees keep their own lazy flags and effects. Rejected: a client class or a generic fetch wrapper; one function is the whole surface.

## Acceptance criteria

- A host opens the Files pane: one request goes out with the bearer header, and the tree appears.
- Leaving and returning to that pane shows the tree with no second request in the same session.
- A failed request leaves the pane empty with no error text, and the next open retries.
- A session change empties both trees; opening each fetches for the new id.
- Opening a single file returns its content, and a failure returns null without an error.
- No request is made when the base URL or session id is missing.

## Proof

- `cd packages/chat && npm test && npm run typecheck`.
- `tests/v2-element.test.tsx:452` passes with the fetch count it already asserts; a new case covers leave-return and failure-retry.
- `grep -n "fetch(" packages/chat/src/v2/ChatV2.tsx` prints nothing.

## Open decisions

None.

---
title: "Task: Keep streaming live per chunk and show a busy running turn"
status: "status::draft"
kind: task
parent: chat-transcript-fidelity
spec: chat-window-improvements
source_mr_iid: 6
split_from_mr_iid: 6
---
Epic: `chat-transcript-fidelity` (`.slopkit/plans/epics/chat-transcript-fidelity/plan.md`), item 3 of 3.
Scope: `packages/chat/src/v2/ChatV2.tsx`, `Transcript.tsx`, `styles.css`.

## Problem

The streaming pipeline is already live end to end. `handleUpdate` (ChatV2.tsx:576)
calls `setState` per update, `applyUpdate` (session.ts:435) appends and merges
adjacent chunks, and the transport dispatches `session/update` immediately. Keep
all of that.

The actual gap is an empty running turn. A turn with `state === "running"` and no
entries renders nothing (Transcript.tsx maps `groupEntries` only), so a slow
producer looks like a dead window.

## What to build

No batching, no deferring entries until `finish()`, and no second path that
appends entries. The update handler stays the only writer of `turn.entries`.

Add a busy element inside `.turn`, produced by the component itself, not by
`applyUpdate`. It renders when the turn is running and has no entries, and
disappears on its own as soon as the first entry arrives. Text is never held back
to wait for it.

Add the busy styles in `src/v2/styles.css`, near the existing transcript rules
(`.turn` at line 231, `.msg` block, `.agent-msg` at 271) so the tokens and
selectors match.

### Files

- `packages/chat/src/v2/Transcript.tsx` — the busy element. Edit `Transcript`,
  not `EntryView` (that renders entries from `groupEntries`). Clear the running
  turn's entries in the loop, show a `.turn-busy` row when
  `turn.state === "running" && turn.entries.length === 0`. `TurnState` is
  already imported here.
- `packages/chat/src/v2/styles.css` — `.turn-busy` and its animation. Mirror
  `.agent-msg` grid/spacing so the row reads as part of the transcript. Respect
  `prefers-reduced-motion`.
- `packages/chat/src/v2/ChatV2.tsx` — only if `Turn.state` needs new plumbing.
  It should not: the state already exists.
- an interaction test under `packages/chat/tests/`.

## Acceptance

- A thought or message chunk renders with its text while the turn is still
  running, and no prompt result has been set.
- The only path that appends entries is the update handler (`handleUpdate`).
- A running turn with no entries shows a busy affordance; the first arriving
  entry replaces it.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

An interaction test under `packages/chat/tests/`:

- A running turn, one thought chunk via the update path: the text is in the DOM
  with the turn still running.
- An empty running turn: the busy affordance shows.
- After the first chunk applies, the busy affordance is gone.

Prefer driving `applyUpdate` / the transcript element so the test pins the live
path, not a mock. The suite already has this shape in
`tests/transcript.test.tsx` (the `slopkit-chat-transcript` element with
`appendUpdate`) and `tests/v2-session.test.ts`.

## Out of scope

- Replayed prompts and error entries: the sibling tasks.
- The viewport work (`chat-viewport-behaviour`).
- A producer that emits a whole thought at the end: outside this repo. Do not
  chase it.

## Risks

- The busy row must key off `turn.state`, not a timer or a sentinel entry. A
  sentinel entry appended by the update handler would break the "only path"
  rule.
- Do not gate the busy affordance on `turn.text`: an empty prompt plus a
  streaming agent chunk is still a live turn.

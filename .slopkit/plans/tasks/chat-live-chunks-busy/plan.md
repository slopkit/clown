---
title: "Task: Keep streaming live per chunk and show a busy running turn"
status: "status::draft"
kind: task
parent: chat-transcript-fidelity
spec: chat-window-improvements
source_mr_iid: 6
split_from_mr_iid: 6
---
Epic: `chat-transcript-fidelity` (`.slopkit/plans/epics/chat-transcript-fidelity/plan.md`), item 3.
Scope: `packages/chat/src/v2/ChatV2.tsx`, `Transcript.tsx`, `styles.css`.

## Problem

The pipeline is already live end to end: `handleUpdate` calls `setState` per
update, `applyUpdate` appends and merges adjacent chunks, and the transport
dispatches `session/update` immediately. **Keep it that way.** The real gap is
an empty running turn: a turn with `state === "running"` and no entries yet
renders nothing, so a slow producer looks like a dead window.

## What to build

- Do not batch updates, do not defer entries until `finish()`, and do not add any
  path that appends entries except the update handler.
- Add a small busy element inside `.turn` for a running turn with no entries
  yet. This is an element state, not a reason to hold text back.
- Add the busy styles in `src/v2/styles.css`.

## Acceptance

- A thought or message chunk renders as soon as it is applied, while the turn is
  still running.
- The only path that appends entries is the update handler.
- A running turn that has produced nothing yet shows a busy affordance.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

An interaction test: a thought chunk applied to a running turn renders its text
with no prompt result; the busy affordance shows for an empty running turn.

A producer that emits a whole thought at the end is outside this repo, so do not
chase it.

## Out of scope

- Replayed prompts and error entries: the sibling tasks.
- The viewport work (`chat-viewport-behaviour`).

## Files

- `packages/chat/src/v2/ChatV2.tsx` — only if a turn state needs plumbing
- `packages/chat/src/v2/Transcript.tsx`
- `packages/chat/src/v2/styles.css`
- an interaction test under `packages/chat/tests/`

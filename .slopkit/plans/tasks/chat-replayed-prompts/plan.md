---
title: "Task: Render replayed user prompts in the chat transcript"
status: "status::draft"
kind: task
parent: chat-transcript-fidelity
spec: chat-window-improvements
source_mr_iid: 6
split_from_mr_iid: 6
---
Epic: `chat-transcript-fidelity` (`.slopkit/plans/epics/chat-transcript-fidelity/plan.md`), item 1.
Scope: `packages/chat/src/v2/session.ts` — `applyUpdate`.

## Problem

`applyUpdate` returns early on `user_message_chunk`:

```ts
the early return: if (kind === "user_message_chunk") return state;
```

That keeps a live chunk from doubling the local echo, but replayed history
arrives as exactly those chunks, so after a reload `turn.text` is never set and
no prompt renders.

## What to build

- Drop the early return. Take `ensureTurn(state, turnIdOf(rec))` and fill
  `turn.text` from `textOf(rec)` **only when `turn.text` is empty**; ignore the
  chunk otherwise.
- `targetIndex` already reuses the running turn when the id is unknown, so a
  live chunk finds a turn that already has text and is ignored, while a replayed
  chunk (no running turn) creates the turn and gets its prompt.

## Acceptance

- A history replayed as one `user_message_chunk` per prompt renders each prompt
  as its user bubble, in order, before that turn's agent entries.
- A live prompt still shows exactly once: the local echo and the arriving live
  chunk do not double.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

`tests/v2-session.test.ts` "ignores user echoes and rig extension notifications"
(line 148) pins the current drop — invert it:

- a replayed chunk fills `turn.text`
- a live chunk after a local echo does not duplicate it

## Out of scope

- Error entries and the busy affordance: the sibling tasks.
- The viewport work (`chat-viewport-behaviour`).

## Files

- `packages/chat/src/v2/session.ts`
- `packages/chat/tests/v2-session.test.ts`

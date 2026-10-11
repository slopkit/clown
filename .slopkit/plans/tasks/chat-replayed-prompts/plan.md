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
Scope: `packages/chat/src/v2/session.ts` — `applyUpdate`, plus the test that pins it.
Size: tiny — one function, one test.

## Problem

`applyUpdate` returns early on `user_message_chunk` (line 440):

```ts
if (kind === "user_message_chunk") return state;
```

That rule exists so a live chunk cannot double the local echo. Replayed history
arrives as exactly those chunks, so after a reload `turn.text` is never set and
no prompt renders.

## Why the fix is safe (verified)

I ran the proposed change against both paths before writing this plan; the
mechanism holds and the claim in the description hides a subtlety worth naming.

`turnIdOf(rec)` reads `_meta.turnId` (Rig stamps it on replayed chunks). But a
live local echo does **not** use that id: `startPrompt` mints the turn with the
internal prompt id (`p1`), while the arriving live chunk carries the Rig turn id.
`targetIndex` therefore finds no id match for the live chunk and falls back to
the running-turn scan. So:

- **Replay:** no turn is running → `ensureTurn` creates a fresh turn (id =
  `_meta.turnId`), which has empty text → the chunk fills `turn.text`. The
  following `agent_message_chunk` with the same `_meta.turnId` now matches that
  turn by id and appends its assistant entry to it. Prompts render in order,
  before that turn's entries.
- **Live:** a turn is running with `text` already set by the local echo → the
  fallback scan finds it, `turn.text` is non-empty, and the chunk is ignored. No
  duplicate.

The "only when `turn.text` is empty" guard is what separates the two, and it
matters because the live chunk's id never equals the echoed turn's id.

## What to build

Replace the early return with a fill-if-empty branch, before the `ensureTurn`
call that builds an entry:

```ts
if (kind === "user_message_chunk") {
  const ensured = ensureTurn(state, turnIdOf(rec));
  if (ensured.state.turns[ensured.index].text) return ensured.state;
  return updateTurn(ensured.state, ensured.index, (turn) => ({
    ...turn,
    text: textOf(rec) ?? "",
  }));
}
```

Keep it in this branch rather than letting a user chunk fall through to
`entryFrom` (which has no `user_message_chunk` case and would create an empty
turn via `ensureTurn`). No type or `Transcript.tsx` change is needed — the user
bubble already renders `turn.text`.

## Acceptance

- A history replayed as one `user_message_chunk` per prompt renders each prompt
  as its user bubble, in order, before that turn's agent entries.
- A live prompt still shows exactly once: the local echo and the arriving live
  chunk do not double.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

`tests/v2-session.test.ts` "ignores user echoes and rig extension notifications"
(line 148) pins the drop. Split it instead of inverting it wholesale — the rig
`_rig/*` half still holds.

- Keep the `_rig/git_status` assertion (still drops, still asserts zero entries).
- Replace the user half: a `user_message_chunk` **carrying `_meta.turnId`** now
  fills `turns[0].text` and adds **no** entry.
- Add the anti-double case: `startPrompt` a turn (text `"hi"`), then apply a
  `user_message_chunk`; still one turn, `text === "hi"`, no second turn.
- Add the ordering case: replay a user chunk then an `agent_message_chunk`, both
  with the same `_meta.turnId`; assert one turn, its `text`, and its assistant
  entry, in that order.

The test helper `add(state, text)` (line 27) already wraps `startPrompt`, so the
live case needs no new fixture. Replayed chunks **must** carry `_meta.turnId` in
the test: a bare `user_message_chunk` with no id and no running turn still fills
text, but the ordering case needs the id to bind the follow-up entry to the same
turn.

## Out of scope

- Error entries and the busy affordance: the sibling tasks.
- The viewport work (`chat-viewport-behaviour`).

## Files

- `packages/chat/src/v2/session.ts` — `applyUpdate` only.
- `packages/chat/tests/v2-session.test.ts` — replay / anti-double / ordering.

---
title: "Chat transcript fidelity: replayed prompts, error entries, live per-chunk rendering"
status: "status::draft"
kind: epic
spec: chat-window-improvements
source_mr_iid: 4
---
# Chat transcript fidelity

Epic for `.slopkit/specs/chat-window-improvements/SPEC.md` (MR !4), first of two
tasks. Scope: `packages/chat` — the `<slopkit-chat>` v2 tree.

Four of the six complaints are one ship: what the transcript renders. Replayed
prompts vanish, error chunks look like answers, and a running turn gives no sign
of life. All three read the same update stream, so they land together in
`session.ts` + `Transcript.tsx` rather than as three MRs.

Write the code as one change. The bullets below are the reviewer's checklist,
not a sequence of separate MRs.

## What to build

### 1. Replayed user prompts (`src/v2/session.ts`)

`applyUpdate` returns early on `user_message_chunk` (line 440):

```ts
if (kind === "user_message_chunk") return state;
```

That rule exists so a live chunk cannot double the local echo, but a replayed
history arrives as exactly those chunks, so after a reload no prompt renders at
all (only the newest, because the composer sets `turn.text` locally).

Replace the early return: take `ensureTurn(state, turnIdOf(rec))` and fill
`turn.text` from the chunk **only when it is empty**. Ignore the chunk otherwise.
`targetIndex` already reuses the running turn when the id is unknown, so a live
chunk finds a turn that already has text and is ignored, while a replayed chunk
(no running turn) creates the turn and gets its prompt. `textOf(rec)` gives the
chunk text.

### 2. Error entries (`src/v2/types.ts`, `src/v2/session.ts`, `src/v2/Transcript.tsx`, `src/v2/styles.css`)

Rig sets `_meta.error` on a failed turn's `agent_message_chunk`; nothing in
`src/v2` reads it. `entryFrom` maps only `agent_message_chunk`,
`agent_thought_chunk`, `tool_call(_update)`, and `plan`.

- Add an `error` kind to `ChatEntry` (`{ kind: "error"; id: string; text: string }`).
- In `entryFrom`, check `_meta.error` first (the `meta()` helper exists) and
  return the error kind, falling back to the assistant branch as today.
- Render it in `Transcript.tsx` as a distinct block — not a bubble — with its own
  `.msg.error` / `.error-msg` styles in `src/v2/styles.css`, and an accessible
  label so assistive tech announces it as an error.
- Leave the turn-level `error` state from `stopReason` alone.

### 3. Live chunks and the busy affordance (`src/v2/ChatV2.tsx`, `src/v2/styles.css`)

The pipeline is already live end to end: `handleUpdate` calls `setState` per
update, `applyUpdate` appends and merges adjacent chunks, and the transport
dispatches `session/update` immediately. **Keep it that way.** Do not batch
updates, do not defer entries until `finish()`, and do not add any path that
appends entries except the update handler.

The real gap is an empty running turn: a turn with `state === "running"` and no
entries yet renders nothing, so a slow producer looks like a dead window. Add a
small busy element inside `.turn` for that state only. This is an element state,
not a reason to hold text back.

## Decisions already made

- Busy affordance: **kept** (human, MR !4).
- Backwards compatibility is **not required** per repo policy (`AGENTS.md`):
  change the `ChatEntry` union, `applyUpdate`, and their tests directly instead
  of adding a parallel path.

## Acceptance

- A history replayed as one `user_message_chunk` per prompt renders each prompt
  as its user bubble, in order, before that turn's agent entries.
- A live prompt still shows exactly once: the local echo and the arriving live
  chunk do not double.
- A thought or message chunk renders as soon as it is applied, while the turn is
  still running. A test drives one chunk into a running turn and asserts the text
  is in the DOM before any prompt result.
- The only path that appends entries is the update handler.
- A chunk carrying `_meta.error` renders as an error block, distinct from a
  bubble, with its text and an accessible label.
- A normal assistant chunk is unchanged, and the turn-level `error` state from
  `stopReason` stays as it is.
- A running turn that has produced nothing yet shows a busy affordance.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

`tests/v2-session.test.ts` already has "ignores user echoes and rig extension
notifications" (line 148) pinning the current drop — invert it:

- a replayed chunk fills `turn.text`
- a live chunk after a local echo does not duplicate it
- `_meta.error` yields an error entry

Add an interaction test: a thought chunk applied to a running turn renders its
text with no prompt result; the error entry renders with its label; the busy
affordance shows for an empty running turn.

## Out of scope

- The viewport work: minimap scrubbing, autoscroll lock, phone layout. That is
  `chat-viewport-behaviour`, the sibling task.
- The Rig runtime, the session page, and its chrome (Rig replays the transcript
  and relays each streamed chunk correctly).
- Making the producer stream: if `opencode acp` or a model provider emits a
  thought as one block, that is theirs.
- The Context / Files / Git / Diff tabs and `src/transport`.

## Files

- `packages/chat/src/v2/session.ts` — `applyUpdate`, `entryFrom`
- `packages/chat/src/v2/types.ts` — `ChatEntry`
- `packages/chat/src/v2/Transcript.tsx` — error block, busy state
- `packages/chat/src/v2/ChatV2.tsx` — only if a turn state needs plumbing
- `packages/chat/src/v2/styles.css` — `.msg.error` / busy styles
- `packages/chat/tests/v2-session.test.ts` — inverted echo test, error entry
- an interaction test under `packages/chat/tests/`

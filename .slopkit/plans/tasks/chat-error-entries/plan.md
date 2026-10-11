---
title: "Task: Render error chunks as distinct entries"
status: "status::draft"
kind: task
parent: chat-transcript-fidelity
spec: chat-window-improvements
source_mr_iid: 6
split_from_mr_iid: 6
---
Epic: `chat-transcript-fidelity` (`.slopkit/plans/epics/chat-transcript-fidelity/plan.md`), item 2.
Scope: `packages/chat/src/v2/types.ts`, `session.ts`, `Transcript.tsx`, `styles.css`.

## Problem

Rig sets `_meta.error` on a failed turn's `agent_message_chunk`; nothing in
`src/v2` reads it. `entryFrom` maps only `agent_message_chunk`,
`agent_thought_chunk`, `tool_call(_update)`, and `plan`, so a failed turn renders
as an ordinary agent bubble.

## What to build

- Add an `error` kind to `ChatEntry` (`{ kind: "error"; id: string; text: string }`).
- In `entryFrom`, check `_meta.error` first (the `meta()` helper exists) and
  return the error kind, falling back to the assistant branch as today.
- Render it in `Transcript.tsx` as a distinct block — not a bubble — with its own
  `.msg.error` / `.error-msg` styles in `src/v2/styles.css`, and an accessible
  label so assistive tech announces it as an error.
- Leave the turn-level `error` state from `stopReason` alone.

Backwards compatibility is not required (`AGENTS.md`): change the `ChatEntry`
union and tests directly instead of adding a parallel path.

## Acceptance

- A chunk carrying `_meta.error` renders as an error block, distinct from a
  bubble, with its text and an accessible label.
- A normal assistant chunk is unchanged, and the turn-level `error` state from
  `stopReason` stays as it is.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

- `tests/v2-session.test.ts`: `_meta.error` yields an error entry.
- Interaction test: the error entry renders with its label.

## Out of scope

- Replayed prompts and the busy affordance: the sibling tasks.
- The viewport work (`chat-viewport-behaviour`).

## Files

- `packages/chat/src/v2/types.ts`
- `packages/chat/src/v2/session.ts`
- `packages/chat/src/v2/Transcript.tsx`
- `packages/chat/src/v2/styles.css`
- `packages/chat/tests/v2-session.test.ts`
- an interaction test under `packages/chat/tests/`

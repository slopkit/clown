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

## Goal

A turn that failed at the runtime level — the producer marks the turn's
`agent_message_chunk` with `_meta.error` — renders in the v2 transcript as a
distinct error block, not as an ordinary agent bubble. Today `src/v2` reads no
`_meta` at all, so such a turn is indistinguishable from a successful answer.

## Problem

Rig sets `_meta.error` on a failed turn's `agent_message_chunk`; nothing in
`src/v2` reads it. `entryFrom` maps only `agent_message_chunk`,
`agent_thought_chunk`, `tool_call(_update)`, and `plan`, so a failed turn renders
as an ordinary agent bubble.

The v1 react path already does this correctly — `src/model/session-part.ts:90`
maps `_meta.error` to a `{ kind: "error" }` part and `src/react/ChatError.tsx`
renders a collapsible `role="alert"` block. v2 is a separate tree (the one the
`<slopkit-chat>` element and the Rig session page use), so it needs its own
handling; reuse the *pattern* (semantics + look), not the code.

## What to build

### 1. Types (`src/v2/types.ts`)

Add a member to the `ChatEntry` union:

```ts
| { kind: "error"; id: string; text: string }
```

Place it next to `assistant`/`thought` so the shape reads with its siblings.
No other change: `plan`/`tool`/`user` are untouched. Because `RenderGroup` in
`src/v2/registry.ts` is `Exclude<ChatEntry, { kind: "tool" }>`, the new kind
flows into `RenderGroup` automatically — no registry edit needed.

### 2. `entryFrom` (`src/v2/session.ts`, ~line 399)

Before the `agent_message_chunk` branch, short-circuit on the error marker:

```ts
if (kind === "agent_message_chunk" && meta(rec)?.error) {
  return { kind: "error", id: fallbackId, text: textOf(rec) ?? "" };
}
```

Notes:
- Use the existing `meta()` helper (line 150) so the check is `_meta.error`
  truthy, matching the v1 rule in `session-part.ts:90`. Any truthy value counts
  (the runtime may send `true` or a detail string); the answer text comes from
  the chunk, not from `_meta.error`.
- Keep the normal `agent_message_chunk` → assistant branch as the fallback.
- Insertion point matters: the check must precede the plain assistant branch.

### 3. Merge safety in `appendEntry` (`src/v2/session.ts`, ~line 352)

`appendEntry` coalesces adjacent chunks, but only via an explicit allow-list:

```ts
if ((entry.kind === "assistant" || entry.kind === "thought") &&
    last?.kind === entry.kind) { /* merge */ }
```

`error` is not in that list, so it always appends as its own entry and never
folds into a preceding assistant bubble — no change needed. Verify while editing
that the new kind is not accidentally added to the merge condition. This is why
the plan does not need an `error`-specific branch: kind-keyed append is already
safe.

### 4. Render (`src/v2/Transcript.tsx`, `EntryView` ~line 30)

Add a branch, before the assistant branch, rendering a non-bubble block:

```tsx
if (entry.kind === "error") {
  return (
    <div className="error-msg" role="alert">
      <span className="error-mark" aria-hidden="true">!</span>
      <p className="msg error">{entry.text}</p>
    </div>
  );
}
```

Notes:
- `role="alert"` gives assistive tech the error announcement the acceptance
  requires; this mirrors `ChatError.tsx` (v1). A visible label ("failed" /
  the `!` mark) plus the alert role satisfies "distinct block with an accessible
  label". Do not use the `.agent-msg` bubble wrapper.
- Plain text, not `<Markdown>`: a failure notice is not model-authored markdown,
  and rendering it as markdown risks surprise formatting. If reviewers prefer
  markdown, that is a one-line swap — call it out but default to plain text.
- Keep it a static block (no toggle). The v1 `ChatError` is collapsible; the v2
  acceptance only asks for text + label, so a static block is the smaller,
  sufficient change. (Open question below.)

### 5. Styles (`src/v2/styles.css`, near the `.msg.*` rules ~line 237–305)

Add `.error-msg`, `.error-mark`, `.msg.error` using the same token vocabulary as
`.agent-msg` / `.msg.thought`:

- `.error-msg`: block layout (not a bubble), a left accent bar or border in the
  danger tone, danger-tinted background via `color-mix(...)` like `.user-msg`,
  and the same 11px/4px vertical rhythm as `.agent-msg`.
- `.error-mark`: the `!` glyph, danger color, `aria-hidden` in markup.
- `.msg.error`: `color: var(--ink)` (or danger), inherits `.msg`
  (`font-size`, `line-height`, `overflow-wrap`).

Use existing tokens (`--vk-color-danger` if present in this tree, else the
existing `--ink`/`--muted`/`--rule`/`--raised` set already used by `.agent-msg`).
No new global tokens.

## Acceptance

- A chunk carrying `_meta.error` renders as an error block, distinct from a
  bubble, with its text and an accessible label (`role="alert"` + visible mark).
- A normal assistant chunk is unchanged, and the turn-level `error` state from
  `stopReason` (`endTurn`, session.ts:127–134) stays as it is.
- Error and assistant entries never visually merge in the transcript.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

- `tests/v2-session.test.ts`: drive `applyUpdate`/`applyUpdates` with an
  `agent_message_chunk` carrying `_meta: { error: true }` and assert the turn's
  last entry is `{ kind: "error" }` with the chunk text; assert a plain
  `agent_message_chunk` still yields `{ kind: "assistant" }` (regression guard);
  assert an error chunk after an assistant chunk does not merge into it. Follow
  the file's existing `add(...)`/`startPrompt` helper style.
- Interaction test (`tests/v2-element.test.tsx` or `tests/transcript.test.tsx`):
  mount with an item whose entry is the error kind and assert the block renders
  with the text and is queryable by role `alert` (e.g. `getByRole("alert")`).
  `tests/transcript.test.tsx` already has a `mergeParts` + `ChatTranscript`
  pattern (see its "failed turn" case) that exercises the v1 react path — do NOT
  change that test; add a v2 assertion either in `v2-element.test.tsx` (mounts
  the real element) or a v2 Transcript mount. Prefer `v2-element.test.tsx` since
  the acceptance is about the element's transcript.

## Out of scope

- The replayed-prompt and busy-affordance changes (the sibling tasks under the
  same epic).
- The viewport work (`chat-viewport-behaviour`).
- The v1 react path (`src/react/`, `src/model/`) — already correct.
- The Rig runtime, transport, and session chrome.

## Risks / decisions to confirm

- **Static vs collapsible error block.** v1 `ChatError` is a toggle. This plan
  ships a static block as the minimum for the acceptance. If the human wants
  parity with v1 (toggle + "Show/Hide details"), that is a small addition to
  `Transcript.tsx` — confirm.
- **Text source.** `_meta.error` may be `true` or a detail string; this plan
  renders the chunk's `content.text` and treats `error` as a marker only. If the
  runtime puts the detail in `_meta.error` itself with an empty chunk text, that
  is a follow-up (not observed in the spec).
- **Markdown.** Plain-text by default (see §4).

## Files

- `packages/chat/src/v2/types.ts` — add `error` to `ChatEntry`
- `packages/chat/src/v2/session.ts` — `entryFrom` error branch; `appendEntry`
  merge check
- `packages/chat/src/v2/Transcript.tsx` — `EntryView` error block
- `packages/chat/src/v2/styles.css` — `.error-msg` / `.error-mark` / `.msg.error`
- `packages/chat/tests/v2-session.test.ts` — entry-level assertions
- `packages/chat/tests/v2-element.test.tsx` — rendering assertion

## How to verify

```
cd packages/chat && npm test && npm run typecheck
```

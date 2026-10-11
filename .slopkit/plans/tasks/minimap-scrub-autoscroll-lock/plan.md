---
title: Minimap scrubbing + autoscroll lock
status: "status::draft"
kind: task
parent: chat-viewport-behaviour
spec: chat-viewport-behaviour
source_mr_iid: 7
split_from_mr_iid: 7
---
Parent epic: `chat-viewport-behaviour` (MR !7). Spec: `.slopkit/specs/chat-window-improvements/SPEC.md`.
Scope: `packages/chat/src/v2` — `<slopkit-chat>` v2 tree.

Two behaviours that share `Minimap.tsx` and `ChatV2.tsx`, so they ship as one change.

## 1. Minimap scrubbing

- `src/v2/Minimap.tsx`: add pointer handling to the `.minimap` track — `pointerdown` / `pointermove` with pointer capture, plus `click` — mapping pointer y to a scroll fraction through the same percentage the marks use.
- Keep the per-mark buttons jumping to their message (`onJump`).
- Put the math in `src/v2/minimap.ts` (next to `percent` / `clamp`) as a pure helper, e.g. `scrollTopFromPointer(clientY, rect, scrollHeight)` or a fraction helper, so `tests/v2-minimap.test.ts` covers it.
- The `.mm-window` indicator must track the transcript while dragging (it already re-measures on `scroll`).
- The track maps a fraction to `streamEl.scrollTop = fraction * (scrollHeight - clientHeight)`; the window indicator keeps using `scrollTop / scrollHeight`.

## 2. Autoscroll lock

- `src/v2/ChatV2.tsx`: hold the lock in state, **default on**, and expose it on `ChatV2Handle` (getter + setter, near the `useMemo` handle at ~line 763).
- While engaged, scroll the transcript to the bottom after new content (turns or entries append); while disengaged, leave the viewport alone.
- Do **not** auto-disengage on user scroll — the spec asks for an explicit lock.
- The toggle control belongs to the element: a button at the **bottom of the minimap** row (`Minimap.tsx`), with `aria-pressed` reflecting the lock state.
- Drop the per-message mark rendering if it falls out of the lock-button rail work; otherwise keep it.

## Acceptance

- Clicking the minimap track scrolls the transcript to the matching position; dragging scrubs it; mark buttons still jump to their message; the window indicator tracks the transcript while dragging.
- With the lock engaged (default), appending a turn or an entry keeps the transcript at the bottom; unlocking leaves the viewport alone; the button sits at the bottom of the minimap and exposes its state via `aria-pressed`.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

- `tests/v2-minimap.test.ts`: pointer y → scroll fraction, clamped at both ends.
- An interaction test: click and drag move the transcript; the lock scrolls on append and stops when unlocked (drive through the element/handle).

## Out of scope

- Phone layout (sibling task).
- The transcript model: replayed prompts, error entries, live per-chunk rendering. That is `chat-transcript-fidelity`.
- Host-page CSS, shadow-DOM piercing, the Context / Files / Git / Diff tabs and `src/transport`.

## Files

- `packages/chat/src/v2/Minimap.tsx` — track pointer handling, lock button
- `packages/chat/src/v2/minimap.ts` — pointer y → scroll fraction math
- `packages/chat/src/v2/ChatV2.tsx` — lock state, `ChatV2Handle`
- `packages/chat/tests/v2-minimap.test.ts` — pointer math
- a v2 interaction test under `packages/chat/tests/`

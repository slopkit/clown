---
title: Chat phone layout
status: "status::draft"
kind: task
parent: chat-viewport-behaviour
spec: chat-viewport-behaviour
source_mr_iid: 7
split_from_mr_iid: 7
---
Parent epic: `chat-viewport-behaviour` (MR !7). Spec: `.slopkit/specs/chat-window-improvements/SPEC.md`.
Scope: `packages/chat/src/v2/styles.css` (+ the width observation on `ChatV2.tsx`).

Independent of the scrubbing / lock work: a CSS layout pass, demonstrable on its own.

## What to build

- The element fills a fixed-height stage (host gives it `height: 100%`). Use `100%` heights and internal scrolling, **not viewport units**.
- Add **one** phone breakpoint (640px = `--vk-breakpoint-sm`) and use it consistently for this pass.
- Below it, hide or shrink the minimap to a rail — the lock stays reachable — rather than letting it squeeze the transcript. Message marks may be omitted on the rail.
- Keep the composer pinned to the bottom of the host, visible and reachable.
- Phone controls (the lock, toolbar buttons) keep at least a 44px short side: a touch target, not a 44px layout box.
- No horizontal overflow at a 390px-wide stage.

## Breakpoint approach (decided)

An element cannot respond to its own `@container` query — container queries only style descendants — and jsdom resolves neither container queries nor `getComputedStyle` custom properties. Mirror the repo pattern:

- `ChatV2` observes its **own** width (it already uses `ResizeObserver` in `useMinimap`) and sets a `data-*` attribute on the root element (e.g. `data-vk-phone` / `data-vk-bp-*`).
- The phone rules key off that attribute; keep the 640px value token-driven (`--vk-breakpoint-sm` / `vk-bp-sm`) rather than hardcoding a new number, per `AGENTS.md`.
- Do not convert the existing `@container dock` rules in this pass; only add the phone rules.

## Acceptance

- At a 390px-wide stage the element fits without horizontal scrolling, the composer stays visible and reachable, the minimap shrinks to a rail or hides below the phone breakpoint (with the lock still reachable), and phone controls keep at least a 44px short side.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

- A v2 viewport test, a sibling of `tests/responsive.test.tsx` (which covers the React components): at a 390px stage the v2 element renders without horizontal overflow, the composer is visible, and the minimap is hidden or a rail. Assert the `data-*` phone attribute, since jsdom cannot evaluate container queries.

## Out of scope

- Minimap scrubbing and the autoscroll lock (sibling task).
- The transcript model (`chat-transcript-fidelity`).
- Host-page CSS, shadow-DOM piercing, the Context / Files / Git / Diff tabs and `src/transport`.

## Files

- `packages/chat/src/v2/styles.css` — phone rules, rail, touch sizing
- `packages/chat/src/v2/ChatV2.tsx` — self-width observation → phone attribute
- a v2 viewport test under `packages/chat/tests/`

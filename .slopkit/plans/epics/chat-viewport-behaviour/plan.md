---
title: "Chat viewport behaviour: minimap scrubbing, autoscroll lock, phone layout"
status: "status::draft"
kind: epic
spec: chat-window-improvements
source_mr_iid: 4
---
# Chat viewport behaviour

Epic for `.slopkit/specs/chat-window-improvements/SPEC.md` (MR !4), second of two
tasks. Scope: `packages/chat` — the `<slopkit-chat>` v2 tree.

Three complaints that share one surface: how the transcript scrolls and how the
element fits a phone. They touch the same minimap and the same container rules,
so they ship together.

Write the code as one change. The bullets below are the reviewer's checklist,
not a sequence of separate MRs.

## What to build

### 1. Minimap scrubbing (`src/v2/Minimap.tsx`, `src/v2/minimap.ts`, `src/v2/styles.css`)

Today `Minimap.tsx` renders one button per message with `onJump`, the track has
no pointer handling, and `.mm-window` is a passive indicator — the minimap is not
a scrollbar.

- Add pointer handling to the track: `pointerdown` / `pointermove` with pointer
  capture, plus `click`, mapping pointer y to `scrollTop` through the same
  percentage the marks use.
- Keep the per-mark buttons jumping to their message.
- Put the math in `src/v2/minimap.ts` (`percent` / `clamp` already live there) so
  `tests/v2-minimap.test.ts` covers it.
- Drop the mark per-message rendering if it falls out of the rail work below.

### 2. Autoscroll lock (`src/v2/ChatV2.tsx`, `src/v2/Minimap.tsx`)

`ChatV2.tsx` scrolls to the bottom once, on first open (`didInitialScroll`, line
477). Nothing follows new content, and there is no lock state, control, or handle
API.

- Hold the lock in `ChatV2` state, **default on**, and expose it on
  `ChatV2Handle` (the `useMemo` handle object near line 763).
- While engaged, scroll to the bottom after new content; while not, leave the
  viewport alone.
- The control belongs to the element, not the host page.
- **Do not auto-disengage on scroll** — the brief asks for an explicit lock.
- The button sits at the bottom of the minimap and exposes its state to
  assistive technology via `aria-pressed`.

### 3. Phone layout (`src/v2/styles.css`)

The element fills a fixed-height stage (the host gives it `height: 100%`), so it
owns the minimap, transcript, and composer. The v2 styles are desktop-first with
three narrow `@container dock` rules (520 / 380 / 340px, lines 1830–1861) that
only shed toolbar labels, nav labels, and shrink the minimap. There is no phone
layout, no touch sizing, and no overflow containment.

- Use `100%` heights and internal scrolling, **not viewport units**.
- Add **one** phone breakpoint and use it consistently for this pass.
- Below it, hide or shrink the minimap to a rail — the lock stays reachable —
rather than letting it squeeze the transcript. Message marks may be omitted on
  the rail.
- Keep the composer pinned to the bottom of the host, visible and reachable.
- Phone controls (the lock, toolbar buttons) keep at least a 44px short side:
  a touch target, not a 44px layout box.

## Decisions already made

- Breakpoint: **use `--vk-breakpoint-sm`** (640px), per the human on MR !4.
- The repo already solved the "`@container` cannot read custom properties"
  problem, and the answer is not a hardcoded width. `core/vk-breakpoints-init.js`
  syncs `--vk-breakpoint-*` onto `html[data-vk-bp-*]`, and `vk-table` /
  `vk-utils.js` consume those attributes. `AGENTS.md` states the policy:
  "Breakpoints must be configurable via CSS variables; do not hardcode breakpoint
  values in components." The existing hardcoded `@container dock` rules are the
  older, pre-policy style.
- The caveat that makes this work: an element **cannot** respond to its own
  `@container` (container queries only style descendants). `styles.css` line 49
  puts `container-type: inline-size` on the `dock` container, and the rules target
  descendants. So the query is about the **host's** viewport, while the phone
  rules must respond to the **element's own width** — at 390px-wide stage.
- Mirror the pattern the repo already uses: `ChatV2` observes its own width and
  sets a `data-*` attribute on the element, and the phone rules key off that
  attribute. This keeps the 640px value token-driven and makes the rules
  testable in jsdom, where container queries and `getComputedStyle` custom
  properties do not resolve.

## Acceptance

- Clicking the minimap track scrolls the transcript to the matching position;
  dragging scrubs it; mark buttons still jump to their message; the window
  indicator tracks the transcript while dragging.
- With the lock engaged (default), appending a turn or an entry keeps the
  transcript at the bottom; unlocking leaves the viewport alone; the button sits
  at the bottom of the minimap and exposes its state via `aria-pressed`.
- At a 390px-wide stage the element fits without horizontal scrolling, the
  composer stays visible and reachable, the minimap shrinks to a rail or hides
  below the phone breakpoint (with the lock still reachable), and the phone
  controls keep at least a 44px short side. Message marks may be omitted on the
  rail.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

- `tests/v2-minimap.test.ts`: pointer y to scroll fraction, clamped at both ends.
- An interaction test: click and drag move the transcript; the lock scrolls on
  append and stops when unlocked.
- A v2 viewport test, a sibling of `tests/responsive.test.tsx` (which covers the
  React components): at a 390px stage the v2 element renders without horizontal
  overflow, the composer is visible, and the minimap is hidden or a rail. Assert
  the `data-*` phone attribute, since jsdom cannot evaluate container queries.

## Out of scope

- The transcript model: replayed prompts, error entries, live per-chunk
  rendering, busy affordance. That is `chat-transcript-fidelity`, the sibling
  task.
- Host-page CSS and shadow-DOM piercing; the element owns its look.
- The Context / Files / Git / Diff tabs and `src/transport`.

## Files

- `packages/chat/src/v2/Minimap.tsx` — track pointer handling, lock button
- `packages/chat/src/v2/minimap.ts` — pointer y → scroll fraction math
- `packages/chat/src/v2/ChatV2.tsx` — lock state, `ChatV2Handle`, phone attribute
- `packages/chat/src/v2/styles.css` — phone rules, rail, touch sizing
- `packages/chat/tests/v2-minimap.test.ts` — pointer math
- a v2 viewport test under `packages/chat/tests/`

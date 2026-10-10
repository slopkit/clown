# Chat window interactions and replay fidelity

Status: draft (kit::spec). Scope: `packages/chat` — `<slopkit-chat>` (the v2
`ChatV2` tree), as embedded by the SlopKit Rig session page.

Origin: the Rig plan MR `slopkit/rig!31` filed the runtime half in the Rig repo
and handed this half over as a companion spec. Rig replays transcripts and
relays every streamed chunk correctly; the six defects below all sit in this
package.

## Problem

Six complaints from the Rig session page:

1. Every prompt disappears after reload — not just the last one.
2. The minimap is not a scrollbar; clicking the track should scroll the window.
3. The window does not follow new messages, and there is no way to lock/unlock
   that behaviour from the bottom of the minimap.
4. Error messages render as ordinary agent bubbles instead of being marked.
5. A thinking block looks dead until the round ends, and it is unclear whether
   message text behaves the same.
6. The chat window is cramped on phones.

## Verified causes (read in this repo)

- **Reload.** `src/v2/session.ts` `applyUpdate` returns early on
  `user_message_chunk`, a rule that keeps the live local echo from duplicating;
  `tests/v2-session.test.ts` pins the drop. A live prompt still shows because
  the composer sets `turn.text` locally and `src/v2/Transcript.tsx` renders
  `turn.text` as the user bubble. Replayed history arrives as
  `user_message_chunk` chunks (each carrying `_meta.turnId` from Rig), so after
  a reload `turn.text` is never set and no prompt renders.
- **Minimap.** `src/v2/Minimap.tsx` renders one button per message with
  `onJump`; the track has no pointer handling and `.mm-window` is a passive
  indicator. `src/v2/minimap.ts` already holds `percent` / `clamp` helpers.
- **Autoscroll.** `src/v2/ChatV2.tsx` scrolls to the bottom once, on first open
  (`didInitialScroll`). Nothing follows new content, and there is no lock state,
  control, or handle API.
- **Errors.** `_meta.error` (which Rig sets on a failed turn's
  `agent_message_chunk`) is never read in `src/v2`; `ChatEntry` in
  `src/v2/types.ts` has no error kind, and `entryFrom` only maps
  `agent_message_chunk` / `agent_thought_chunk` / `tool_call(_update)` / `plan`.
- **Streaming.** The pipeline is live end to end: `ChatV2.tsx` `handleUpdate`
  calls `setState` per update, `session.ts` `applyUpdate` appends and merges
  adjacent thought/assistant chunks via `appendEntry`, and the transport
  dispatches `session/update` immediately. Nothing here holds text back, so the
  fix is to keep it that way under test and to make an empty running turn
  visibly busy. A producer that emits a whole thought at the end is outside this
  repo.
- **Mobile.** The element fills a fixed-height stage (the host gives it
  `height: 100%`), so it owns the minimap, transcript, and composer. The v2
  styles are desktop-first with three narrow `@container dock` rules (520 / 380
  / 340px) that only shed toolbar labels, nav labels, and shrink the minimap;
  the minimap stays a 24px rail column, and no phone layout, touch sizing, or
  overflow containment is defined.

## Delivery shape

- Size: medium
- Shape: epic+tasks
- Rationale: the transcript model (replayed user text, error entries, live
  chunks while a turn runs) and the viewport behaviour (minimap scrubbing,
  autoscroll lock, phone layout) are two independent ships, each demonstrable on
  its own. Split into two tasks when the epic merges.

## Acceptance

- A history replayed as one `user_message_chunk` per prompt renders each prompt
  as its user bubble, in order, before that turn's agent entries. A live prompt
  still shows exactly once: the local echo and the arriving live chunk do not
  double.
- A thought or message chunk renders as soon as it is applied, while the turn is
  still running: a test drives one chunk into a running turn and asserts the
  text is in the DOM before any prompt result, and that the only path appending
  entries is the update handler.
- A running turn that has produced nothing yet shows a busy affordance, so a
  slow producer does not look like a dead window.
- Clicking the minimap track scrolls the transcript to the matching position;
  dragging scrubs it; mark buttons still jump to their message; the window
  indicator tracks the transcript while dragging.
- With the lock engaged (default), appending a turn or an entry keeps the
  transcript at the bottom; unlocking leaves the viewport alone; the button sits
  at the bottom of the minimap and exposes its state to assistive technology
  (`aria-pressed`).
- A chunk carrying `_meta.error` renders as an error block, distinct from a
  bubble, with its text and an accessible label. A normal assistant chunk is
  unchanged, and the turn-level `error` state from `stopReason` stays as it is.
- At a 390px-wide stage the element fits without horizontal scrolling, the
  composer stays visible and reachable, the minimap shrinks to a rail or hides
  below the phone breakpoint (with the lock still reachable), and the phone
  controls (the lock, toolbar buttons) keep at least a 44px short side.
  Message marks may be omitted on the rail.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Implementation notes

- **User echo.** In `applyUpdate`, take `ensureTurn` for `turnIdOf(rec)` and fill
  `turn.text` from the chunk only when it is empty, ignoring it otherwise.
  `targetIndex` already reuses the running turn when the id is unknown, so a live
  chunk fills a turn that already has text and is ignored, while a replayed chunk
  (no running turn) creates the turn and gets its prompt. Update the existing
  test to assert both halves.
- **Minimap.** Add pointer handling to the track (pointerdown / pointermove with
  pointer capture, plus click) mapping pointer y to `scrollTop` through the same
  percentage the marks use. Keep per-mark buttons jumping to their message. Put
  the math in `src/v2/minimap.ts` so `tests/v2-minimap.test.ts` covers it.
- **Autoscroll.** Hold the lock in `ChatV2` state, default on, and expose it on
  `ChatV2Handle`. While engaged, scroll to the bottom after new content; while
  not, leave the viewport alone. The control belongs to the element, not the host
  page. Do not auto-disengage on scroll: the brief asks for an explicit lock.
- **Errors.** Extend `ChatEntry` with an `error` kind, set it from `_meta.error`
  in `entryFrom` (the `meta()` helper already exists), and render it as a
  distinct block with its own styles in `src/v2/styles.css`.
- **Live chunks.** Keep applying updates per chunk. Do not batch updates and do
  not defer entries until `finish()`; the busy affordance for an empty running
  turn is a separate small element state, not a reason to hold text back.
- **Phone layout.** The element fills a fixed-height stage, so use `100%` heights
  and internal scrolling, not viewport units. Below the phone breakpoint, hide or
  shrink the minimap to a rail (lock still reachable) rather than letting it
  squeeze the transcript, and keep the composer pinned to the bottom of the host.
- **Breakpoints.** This package's container queries are hardcoded widths
  (`@container dock`) because `@container` cannot read custom properties. Add one
  phone breakpoint for this pass and use it consistently; if the repo's
  token-driven breakpoint policy applies here, mirror the computed
  `--vk-breakpoint-*` value onto a host data attribute rather than duplicating
  numbers. (Open question below.)
- **Backwards compatibility is not required** per repo policy: change the entry
  union, `applyUpdate`, and their tests rather than adding a parallel path.

## Testing

- `tests/v2-session.test.ts`: a replayed chunk fills `turn.text`; a live chunk
  after a local echo does not duplicate it; `_meta.error` yields an error entry.
- `tests/v2-minimap.test.ts`: pointer y to scroll fraction, clamped at both ends.
- An interaction test: a thought chunk applied to a running turn renders its text
  with no prompt result; click and drag move the transcript; the lock scrolls on
  append and stops when unlocked; the error entry renders with its label.
- A v2 viewport test (a sibling of `tests/responsive.test.tsx`, which covers the
  React components): at a 390px stage the v2 element renders without horizontal
  overflow, the composer is visible, and the minimap is hidden or a rail.
- `npm test` and `npm run typecheck` stay green.

## Out of scope

- The Rig runtime, the session page, and its chrome: Rig replays the transcript
  and relays each streamed chunk correctly, and passes `sessionId`, `agent`, and
  `baseUrl`.
- Making the producer stream: if `opencode acp` or a model provider emits a
  thought as one block, that is theirs.
- Host-page CSS and shadow-DOM piercing; the element owns its look.
- The Context / Files / Git / Diff tabs and `src/transport`.

## Open questions

1. Delivery shape confirms medium → one epic, split into the two tasks above
   (transcript fidelity; viewport behaviour) after the epic merges — OK?
2. Breakpoints: add a plain `@container dock` phone width (as the package does
   today), or mirror `--vk-breakpoint-sm` onto the host so the value stays
   token-driven?
3. Is the "busy affordance" for an empty running turn wanted as part of the
   transcript task, or dropped?

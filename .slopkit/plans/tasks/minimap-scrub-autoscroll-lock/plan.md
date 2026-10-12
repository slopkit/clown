---
title: Minimap scrubbing + autoscroll lock
status: "status::draft"
kind: task
parent: chat-viewport-behaviour
spec: chat-window-improvements
source_mr_iid: 7
split_from_mr_iid: 7
---
Parent epic: `chat-viewport-behaviour` (MR !7). Spec: `.slopkit/specs/chat-window-improvements/SPEC.md`.
Scope: `packages/chat/src/v2` — the `<slopkit-chat>` v2 tree.

Two behaviours that share `Minimap.tsx`, `ChatV2.tsx`, and their styles, so they
ship as one change. Task 2 of the epic handles the phone layout and the
`data-*` width attribute; **this task does not touch the container rules or add
phone layout.**

## 1. Minimap scrubbing

Today `Minimap.tsx` renders one button per mark with `onJump`; the track has no
pointer handling and `.mm-window` is a passive indicator. Make the track a
scrollbar without losing the marks.

- `src/v2/minimap.ts` — add a pure helper beside `percent` / `clamp`:

  ```ts
  /** Scroll fraction (0–1) for a pointer y inside a track rect. */
  export function scrubFraction(clientY: number, rect: { top: number; height: number }): number
  ```

  Return `0` when `rect.height <= 0` so a degenerate rect can't divide by zero.
  The caller maps the fraction to pixels with `fraction * (scrollHeight - clientHeight)`
  — the drag twin of `computeWindow`, which keeps using `scrollTop / scrollHeight`.

- `src/v2/Minimap.tsx` — new props `onScrub: (fraction: number) => void` and
  `onScrubEnd: () => void`; the host owns the DOM math because it owns
  `streamRef` (see §3). On the `.minimap` track:
  - `onPointerDown`: `event.currentTarget.setPointerCapture(event.pointerId)`,
    then `onScrub(scrubFraction(event.clientY, event.currentTarget.getBoundingClientRect()))`.
  - `onPointerMove`: only while `event.currentTarget.hasPointerCapture(event.pointerId)`
    — scrub without a separate dragging flag.
  - `onPointerUp`: `releasePointerCapture` (guarded by `hasPointerCapture` so a
    lost pointer doesn't throw), **and** `onScrubEnd()`.
  - `onPointerCancel` / `onLostPointerCapture`: `onScrubEnd()` only.
  - `onClick` on the track: scrub to the clicked position (covers keyboard/AT
    activation and a click that synthesizes without a pointerdown).
  - Marks stay: each `.mm-dot` button keeps `onJump`, moved inside the track
    div, and its `onClick` calls `event.stopPropagation()` so a jump doesn't
    also fire the track's click scrub.
  - Keep `touch-action: none` on `.minimap` (styles) so a drag doesn't scroll the
    page.
- `src/v2/styles.css` — add `touch-action: none` and `cursor: pointer` to
  `.minimap`. `.mm-window` already re-measures on `scroll` (the `useMinimap`
  `scroll` listener), so dragging updates the indicator with no extra work;
  don't add a second position source.

## 2. Autoscroll lock

`ChatV2.tsx` scrolls to the bottom once, on first open (`didInitialScroll`,
~line 477). Nothing follows new content, and there is no lock state, control, or
handle API.

- `ChatV2.tsx`: `const [autoscroll, setAutoscroll] = useState(true);` — **default
  on**.
- Expose it on `ChatV2Handle` (the `useMemo` handle near line 763, inside the
  existing `useMemo` deps) as a getter/setter pair: `getAutoscroll(): boolean`
  and `setAutoscroll(on: boolean): void`. `setAutoscroll` calls
  `setAutoscroll(on)` **and** scrolls to the bottom when turning the lock on, so
  engaging it re-pins the viewport. `getAutoscroll` reads a ref-backed current
  value (an effect keeps `autoscrollRef` in sync) so the stable handle never
  returns a stale flag.
- The element bridge (`src/elements/chat.tsx`) exposes `setAutoscroll` and an
  `autoscroll` getter through the existing `el.handle` / `run(...)` pattern, so
  the host can toggle the lock without reaching into the shadow root. (`ChatV2Handle`
  is already the element's transport to the component; adding two members needs
  no new plumbing.)
- Effective rule: `const follow = autoscroll && !dragging`. An effect keyed on
  `state.turns.length` (the append signal) scrolls `streamRef.current` to the
  bottom — resolve a `scrollTarget` through `onReady` or accept the parent's
  `streamRef` — with `behavior: "auto"` (instant, to match the initial scroll)
  and a guarded `requestAnimationFrame` repeat after settle, as the initial
  scroll does. It must not fire while `dragging` is true, or the first scrub
  tick would fight the append that triggered it.
- Do **not** auto-disengage on user scroll: the spec asks for an explicit lock.

## 3. Wiring (`ChatV2.tsx`)

This is the only place the two behaviours meet, and the plan calls out the split
explicitly:

- `const [dragging, setDragging] = useState(false);`
- `const scrubTo = useCallback<((fraction: number) => void)>((fraction) => {`
  - `const el = streamRef.current; if (!el) return;`
  - `const max = el.scrollHeight - el.clientHeight;`
  - `el.scrollTop = clamp(fraction, 0, 1) * max;`
  - `}, []);`
- Pass `onScrub={(f) => { setDragging(true); scrubTo(f); }}`,
  `onScrubEnd={() => setDragging(false)}`, and
  `autoscroll` / `onToggleAutoscroll={() => toggleAutoscroll()}` into `<Minimap />`.
- The lock toggle lives at the **bottom of the minimap**: put the control in a
  bottom-aligned rail footer inside `.minimap`, absolutely positioned at the
  bottom so it never collides with a mark. Add a small lock/unlock glyph to
  `src/v2/icons.tsx` next to the existing icons (e.g. `IconLock` /
  `IconUnlock`) rather than reusing an unrelated one.
- `aria`: the bare minimap div is not a widget. Build the track as
  `<div className="mm-track" aria-hidden="true">` (window indicator + marks) and
  a **sibling pointer surface** `<div className="mm-hit" role="scrollbar"
  aria-controls="<stream id>" aria-valuemin={0} aria-valuemax={100}
  aria-valuenow={scrolled}>` that carries the pointer handlers, so marks (real
  buttons) are never inside an `aria-hidden` subtree. `scrolled` derives from
  the live `win.top` (`useMinimap`'s window percentage) — no new measurement.
  The lock button sits in the same `.minimap` container, pinned to the bottom,
  with `aria-pressed={autoscroll}` and
  `aria-label="Lock scroll to latest message"`.
- `aria-controls` needs a DOM id on the transcript element; `useId()` gives a
  stable one. If that turns out to be a hassle in the shadow tree, fall back to
  spreading `role="scrollbar"` and the value attributes only and drop
  `aria-controls` — but keep it if it works, since it makes the relationship
  explicit.

## Acceptance

- Clicking the minimap track scrolls the transcript to the matching position;
  dragging scrubs it; scrubbing clamps at both ends; mark buttons still jump to
  their message (and do not also scrub); the window indicator tracks the
  transcript while dragging.
- With the lock engaged (default), appending a turn or an entry keeps the
  transcript at the bottom; unlocking leaves the viewport alone; a scrub while
  the lock is on is not yanked back by a concurrent append; the button sits at
  the bottom of the minimap and exposes its state via `aria-pressed`.
- `getAutoscroll` / `setAutoscroll` on `ChatV2Handle`, and `setAutoscroll` /
  `autoscroll` on `<slopkit-chat>`, reflect and drive the same state.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

- `tests/v2-minimap.test.ts`: `scrubFraction` maps pointer y to a fraction,
  clamped at `0` and `1`, and returns `0` for a zero-height rect (plus the
  existing `percent` / `clamp` cases).
- A new `tests/v2-scroll.test.tsx` (element-level, modelled on
  `tests/v2-element.test.tsx`'s `mount()` + `el.shadowRoot!` + `act`/`waitFor`,
  and on `tests/transcript.test.tsx`'s technique of stubbing `scrollTo` /
  reading `scrollTop`):
  - Stub `getBoundingClientRect` and define `scrollHeight` / `clientHeight` /
    `scrollTop` on the transcript node so the pixel math is deterministic in
    jsdom (which does no layout). Then `fireEvent.pointerDown` / `pointerMove`
    with a client y and assert `scrollTop`; a second case for the clamp at both
    ends.
  - With the lock on (default), `el.appendUpdate({sessionUpdate:"agent_message_chunk", ...})`
    and assert the stream scrolled to the bottom; set `autoscroll` false
    (`el.setAutoscroll(false)` or the `autoscroll` setter) and assert a further
    append leaves `scrollTop` alone.
  - Assert the toggle button's `aria-pressed` flips and that
    `el.autoscroll` / `handle.getAutoscroll()` agree.
  - Assert marks still jump: click a `.mm-dot` and check `scrollTo` was called
    with the mark's target and that the track scrub did not also run (the
    `stopPropagation` guard).

## Out of scope

- Phone layout / container rules and the `data-*` width attribute (sibling task,
  epic §3).
- The transcript model: replayed prompts, error entries, live per-chunk
  rendering, busy affordance (`chat-transcript-fidelity`).
- Host-page CSS, shadow-DOM piercing, the Context / Files / Git / Diff tabs and
  `src/transport`.
- The React (non-v2) transcript's own follow/jump behaviour
  (`src/react/ChatTranscript.tsx`) — it already detaches on its sentinel.

## Risks / decisions

- **jsdom has no layout.** Every scroll assertion needs stubbed rects and
  scroll metrics; keep all pixel math in `minimap.ts` + `scrubTo` so the unit
  tests stay pure and the interaction tests only prove wiring.
- **Scroll vs append race.** The `dragging` flag is the whole fix; without it
  the first `pointermove` and the append effect fight for `scrollTop`.
- **Accessibility.** Marks are buttons, the lock is a button with
  `aria-pressed`; the track is `role="scrollbar"` on a wrapper that is **not**
  `aria-hidden` and **not** an ancestor of the marks. Keep the three roles on
  separate elements.
- **No new state owner for the scroll container.** Resolving the stream node via
  the parent (`onReady` / prop) keeps `ChatV2`'s signature unchanged apart from
  the two handle members and the two minimap props.

## Files

- `packages/chat/src/v2/minimap.ts` — `scrubFraction`
- `packages/chat/src/v2/Minimap.tsx` — track pointer handling, scrub props, lock button
- `packages/chat/src/v2/ChatV2.tsx` — lock + dragging state, `scrubTo`,
  `ChatV2Handle` members
- `packages/chat/src/elements/chat.tsx` — `setAutoscroll` / `autoscroll` on the element
- `packages/chat/src/v2/icons.tsx` — lock glyph
- `packages/chat/src/v2/styles.css` — `touch-action`, cursor, lock rail
- `packages/chat/tests/v2-minimap.test.ts` — pointer math
- `packages/chat/tests/v2-scroll.test.tsx` — scrub + lock interaction

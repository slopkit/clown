---
title: Chat phone layout
status: "status::draft"
kind: task
parent: chat-viewport-behaviour
spec: chat-window-improvements
source_mr_iid: 8
split_from_mr_iid: 7
---
Parent epic: `chat-viewport-behaviour` (MR !7). Spec:
`.slopkit/specs/chat-window-improvements/SPEC.md`. Task 2 of 2.

Scope: `packages/chat/src/v2` — the `<slopkit-chat>` v2 tree, plus the host-width
observation in `src/v2/ChatV2.tsx`.

Independent of task 1 (`minimap-scrub-autoscroll-lock`, MR !7): a CSS layout pass
with one JS measurement, demonstrable on its own.

## What to build

The element fills a fixed-height stage (the host gives it `height: 100%`) and
owns the minimap, transcript, and composer. Every box in `styles.css` is already
`height: 100%` / `min-height: 0` — the `.sk-chat` root (line 44), `.chat-grid`
(1254), `.stream` (213) with `overflow-y: auto`, `.pane`, and the composer. So
the phone work is not "make it fill the stage"; it is:

1. teach the element its own width, and
2. below `--vk-breakpoint-sm` (640px), shrink the minimap to a rail and give the
   controls a touch-sized hit area, without horizontal overflow at 390px.

### 1. Host width → attribute (`src/v2/ChatV2.tsx`)

The element cannot answer its own `@container` query (container queries style
descendants only; `container-type: inline-size` is on `.sk-chat` itself, line 49),
and the existing `@container dock` rules are keyed to the **host** viewport, not
the element's width. Mirror the repo's `data-*` breakpoint pattern instead.

- Read the token, don't hardcode it: `getComputedStyle(document.documentElement)
  .getPropertyValue("--vk-breakpoint-sm").trim()` via a module-level
  `readPhoneBreakpoint()` helper that falls back to `640px` when the token or
  `document` is missing and parses the leading number. In the shadow tree a bare
  `px` value is not a valid media query, so parse it — never feed the raw string
  to `matchMedia`.
- Observe the `.sk-chat` root with a `ResizeObserver`, painting **before** the
  observer fires (jsdom has none): measure on mount in a `useLayoutEffect`, keep
  `.sk-chat` at `width: 100%` so no layout effect is lost, and let the observer
  handle later resizes.
- Toggle **`data-vk-phone` on the `.sk-chat` root** — not on `:host`. The
  attribute only needs to be read by descendant selectors, and jsdom cannot
  compute styles inside a shadow root, so a root attribute is what makes the
  rule set assertable (see Tests). Expose the boolean as the state value itself
  (`setPhone(next)` is a no-op when unchanged, so a resize storm doesn't render).
- Teardown: `observer.disconnect()`. Guard `typeof ResizeObserver !== "undefined"`
  the way `useMinimap` does (`Transcript.tsx` line 165).

### 2. Phone rail + touch sizing (`src/v2/styles.css`)

Add **one** phone rule block at the end of the file, next to the existing
`@container dock` rules (1830+), keyed on the attribute:

```css
.sk-chat[data-vk-phone] { … }
```

- **No horizontal overflow at 390px.** No new fixed widths; the grid stays
  `minmax(0, 1fr) 24px` (or narrows the rail). Keep `min-width: 0` on the
  transcript so long tokens wrap rather than push the box wide — the current
  `overflow-wrap: anywhere` on `.msg` (line 241) already covers text.
- **Minimap → rail.** Keep the existing `24px` column; do not introduce a second
  width number. The rail is "24px + no marks": hide `.mm-dot` inside the phone
  block and keep the `.mm-window` indicator, so the transcript gets the width the
  marks used to steal. Message marks may be omitted on the rail (epic §3).
- **Composer pinned.** It already is — `.composer-wrap` is a flex child after
  the `flex: 1` grid. The phone block must not let the transcript push it out:
  keep `min-height: 0` on `.chat-grid` and the row, and reduce `--pad` only if
  the 390px measurement needs it.
- **44px touch targets.** `min-height: 44px; min-width: 44px` on the visible
  phone controls: `.composer-tools button` (existing rule, line 738), the
  `.send` button, and `.pane-toolbar .tb-group button`. A 44px *hit area*, not a
  44px layout box: the visible glyph may stay smaller — grow the padding/hit
  box, not the icon. The hidden `.mm-dot` is deliberately excluded: a
  marks-free rail has nothing to tap, so a 44px box there would be dead width
  in the rail. The lock button itself belongs to task 1 (MR !7); this task only
  guarantees the rail leaves room for it at the bottom.
- **Width containment, not just wrapping.** `overflow-wrap: anywhere` does not
  zero the min-content of a `<pre>` or of an `.md ul`/`.md ol`, and a `1fr`
  track floors at min-content. So the phone block also sets `overflow-x: hidden`
  on `.stream` (nothing should scroll sideways at 390px), `min-width: 0` on the
  code/scroll boxes (`.md pre`, `.out`, `.tool-code`, `.md ul`, `.md ol`), and
  `grid-template-columns: 22px minmax(0, 1fr)` on `.user-msg` so a wide fenced
  block scrolls inside its own box instead of widening the grid column.

Do **not** convert the existing `@container dock` rules in this pass.

## Acceptance

- At a 390px-wide stage the render reports `data-vk-phone` on `.sk-chat`, and
  the shipped CSS phone block sets a rail-only minimap (`display: none` on
  `.mm-dot`) with 44px minimum hit sizes on the phone controls.
- No horizontal overflow at 390px: nothing in the phone block declares a fixed
  width beyond the existing 24px rail, and the transcript keeps `min-width: 0`
  plus its wrap rules.
- The composer stays a `flex: none` child of the column with the transcript
  `flex: 1`, so the composer stays visible and reachable.
- A 900px stage does **not** set `data-vk-phone` and keeps the desktop rules.
- `npm test` (vitest) and `npm run typecheck` pass in `packages/chat`.

## Tests

`packages/chat/tests/v2-phone.test.tsx`, element-level — modelled on
`tests/v2-element.test.tsx` (`mount()` + `el.shadowRoot!` + `act`) and
`tests/responsive.test.tsx`. Two jsdom facts drive the shape of these tests and
are worth stating up front, because the epic's wording ("renders without
horizontal overflow") promises more than jsdom can prove:

- **The CSS does attach in jsdom**, as a `<style>` in the shadow root (a copy in
  `document.head` resolves through `getComputedStyle`: `.chat-grid` →
  `display: grid`, `grid-template-columns: minmax(0, 1fr) 24px`; `.stream` →
  `overflow-y: auto`). But **inside a shadow root it does not resolve**, and
  **there is no layout** — every `getBoundingClientRect`/`clientWidth`/
  `scrollWidth` is `0`. Real-chromium assertions are out of scope: the package
  has only `jsdom` + `vitest`, no browser runner.

So the test asserts three things that are meaningful in jsdom:

1. **The attribute.** Every element rect is `0` in jsdom, so stub the width on
   the instance (`Object.defineProperty(el, "getBoundingClientRect", …)`) and
   assert `shadowRoot.querySelector(".sk-chat")` carries `data-vk-phone` at
   `390` and not at `900`. Stub `ResizeObserver` (the `MockResizeObserver` in
   `tests/responsive.test.tsx` is the template) and keep a live observer on the
   element so a resize path can be covered as well as the mount paint.
2. **The shipped CSS.** Pull the injected shadow `<style>` text (identical to
   the `src/v2/styles.css?inline` module, including the Tailwind preamble — or
   import the module directly, as `tests/responsive.test.tsx` does) and assert
   the phone rules per block, not with one loose regex: parse the
   `[data-vk-phone]` rule blocks (comments stripped), then assert a standalone
   `.mm-dot { display: none }` rail rule, a 44px hit-box rule that names the
   composer controls and *not* `.mm-dot`, and `overflow-x: hidden` on `.stream`.
3. **No fixed widths in the phone block.** Every phone rule block's declarations
   are scanned for a bare `width:` (anchored `/width:\s*([^;\s}]+)\s*;/`) and
   only `100%`/`auto`/`0` pass. Anchor the value and count the extracted rules
   (`>= 4`) so the test fails when a rule is deleted or reworded — the previous
   unanchored `match[1].trim()` could not fail on a `width: 44px;` regression.

Each guard is checked by mutation: inject `width: 44px;`, delete the rail rule,
or move the 44px box onto `.mm-dot`, and the suite must go red.

## Out of scope

- Minimap scrubbing, the autoscroll lock, its button, and the `handle` /
  `autoscroll` element API (`minimap-scrub-autoscroll-lock`, MR !7). The lock
  button only needs room at the bottom of the rail; task 1 builds it.
- The transcript model: replayed prompts, error entries, live per-chunk
  rendering, busy affordance (`chat-transcript-fidelity`).
- Host-page CSS, shadow-DOM piercing, the Context / Files / Git / Diff tabs and
  `src/transport`.
- Converting the existing `@container dock` rules to the token policy.
- The React (non-v2) components' own layout (`src/react`).

## Risks / decisions

- **`data-vk-phone` on the root, not `:host`.** `:host` attributes are the more
  natural styling hook, but nothing in jsdom can read a shadow-root style, so a
  root attribute is the only version the test can assert. The rules style
  descendants either way.
- **Token read is JS, not CSS.** `--vk-breakpoint-sm` lives on `:root` and is not
  in the shadow tree, so the component reads it in JS with a `640px` fallback and
  parses it to a number before comparing widths. This keeps `AGENTS.md`'s "no
  hardcoded breakpoint values in components" true while staying testable.
- **Missed first paint.** Observing `.sk-chat` misses the initial size, hence the
  `useLayoutEffect` measure. The fallback when `--vk-breakpoint-sm` is unreadable
  is `640px`, matching `vk-breakpoints-init.js`.
- **`@container dock` stays viewport-keyed.** Both containers coincide at the
  shell's default size, so this is a documentation note, not a fix in this pass.

## Files

- `packages/chat/src/v2/ChatV2.tsx` — `readPhoneBreakpoint()`, root ref,
  `.sk-chat` observer, `data-vk-phone` state
- `packages/chat/src/v2/styles.css` — phone block: rail (`display: none` on
  `.mm-dot`), 44px minimum hit sizes, overflow guards
- `packages/chat/tests/v2-phone.test.tsx` — attribute at 390 vs 900, phone CSS
  block, no fixed widths

## Verification

```sh
cd packages/chat
npm test        # vitest run
npm run typecheck
```

Manual check (the jsdom suite cannot see layout): serve the package
(`node serve.js packages/components` from the repo root) and shrink the session
page to 390px — minimap rail with a reachable lock, composer visible at the
bottom, no horizontal scrollbar.

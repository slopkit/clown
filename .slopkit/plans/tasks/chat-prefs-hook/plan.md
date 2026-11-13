---
title: Layout prefs live in one hook
status: "status::draft"
kind: task
parent: chat-v2-seams
spec: janitor-chat-v2-decomposition
source_mr_iid: 21
split_from_mr_iid: 21
mr_iid: 23
---
# Layout prefs live in one hook

**Outcome:** one v2 module reads the stored window from `localStorage` once per mount, holds `side`, `paneW`, `inspW`, `theme`, `tab`, and `inspect`, writes them back, and reports layout, tab, and theme to the host with today's timing, so a remount restores the same window and the record keeps its key and its six fields.
**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md`, Implementation Decisions ("Layout preferences").
**Epic:** `.slopkit/plans/epics/chat-v2-seams/plan.md`, task 1 of 5.

## Problem and evidence

`packages/chat/src/v2/ChatV2.tsx` keeps the prefs record inline, in five places that only agree by inspection: `PREFS_KEY` at line 146, `loadPrefs`/`savePrefs` at 157-170, the six state seeds at 518-526, the write-back effect at 751-760, and the host notifications at 763 and 766-779. A reader asking "which values persist, and which report to the host" has to join those five ranges inside a 1483-line component.

The notification paths differ and the difference is invisible from any one of them. `theme` reports from an effect, so the host hears it on mount and on every change, including a change that came from the `theme` prop. `layout` reports only from the two setters that wrap `setSide` (the display menu and the handle), and never from the `side` prop, which applies through the bare setter at 645. `tab` reports only from the main strip's setter, in both the top and the side strip; the inspector tab persists through `setInspect` at 1353 with no report at all.

For the element, a theme report lands in `onTheme`, which only records the value for the `theme` accessor (`src/elements/chat.tsx:108`). There is no `theme` DOM event, and no test listens for one. No test counts `layout` or `tab` events at mount either, so the timing above is pinned by nothing.

Nothing tests the round trip, and the suite never resets jsdom `localStorage`; `vitest.config.ts` declares no setup file. The write-back effect runs on every mount, so each test after the first inherits the previous test's record. The display-settings test at `tests/v2-element.test.tsx:103` leaves `theme: "dark"` and `pane: "right"` behind, which is why tests that need a known layout call `setLayout("none")` before they read the strip. A round-trip test that stores a Git tab would add one more inherited value to that pile.

One stored payload does more than skew a test. `loadPrefs` returns whatever `JSON.parse` produced, so a record of literal `null` comes back as `null`, and the mount then throws on `saved.pane` at 519.

## In scope

- One v2 module owns the six values, the setters, the storage read and write, and the three report paths. The root calls it and passes the values on as before.
- The storage key `slopkit.chat.prefs` and its six fields (`pane`, `sidew`, `inspw`, `theme`, `tab`, `insp`) keep their names and value types: a side string, two numbers, the theme string, and two tab strings.
- The record is read once per mount, during the first render, so the first paint already shows the stored layout, theme, and tab. Reading in an effect would paint defaults first.
- The write-back still runs on mount and on every change of the six values, with the same shape.
- An explicit `side` or `theme` prop still wins over the stored value and still records itself, and each keeps today's report behaviour: the `side` prop reports nothing, the `theme` prop reports once at mount through the theme effect.
- Report timing stays per call site: the display menu and the handle report `layout`; the top and side tab strips report `tab`; the inspector tab reports nothing; `theme` reports from the value, on mount and on change.
- A stored payload whose JSON is not an object counts as no record, so a stored `null` opens the default window instead of throwing.
- The element suite starts every test that mounts `slopkit-chat` with no prefs record, before the round-trip test is added.
- Unreadable storage stays swallowed on read and on write: a `getItem` or `setItem` that throws leaves a working window.

## Out of scope

- Pane resize behaviour, the clamp ranges (56-420 and 240-620), the double-click resets, and the 240/380 defaults.
- Session, file access, the view, and the handle. Tasks 2 to 5 own those.
- Any change to the storage shape, and any migration for older records.
- Validating stored field types. A stored `sidew` of `"abc"` yields a NaN width today, and a stored `pane` of `"bogus"` opens a layout that matches no branch. Both stay as they are: adding field validation changes behaviour, and this task moves code and pins it.
- A `storage` event listener or any sync between open tabs.
- A `theme` or `tab` DOM event on the element. Neither exists today, and the element API does not widen here.

## Risks and unknowns

The report timing is asymmetric, so a single persist-and-report effect would add a mount-time `layout` and `tab` event that no host ever saw, and the report from the props would move too. Check: mount with an empty record and no `side` attribute, collect `layout` and `tab` events, expect none; mount with a stored `theme: "dark"` and no `theme` attribute, then read `el.theme`, which is `"dark"` only because the mount report fired. Fallback: keep the theme report as an effect inside the module keyed on the value, and the other two inside their setters.

A hook that seeds its state in an effect instead of in the first render flashes the default window. Check: a stored `pane: "left"` and `theme: "dark"` render `.layout.left` and `data-theme="dark"` with no interaction in between. Fallback: read the record synchronously when the hook first runs.

Routing the `side` prop through the reporting setter adds a mount-time `layout` event and moves `el.side`. Check: `slopkit-chat` mounted with `side="right"` over a stored left record emits zero `layout` events. Fallback: the prop override uses the plain setter, inside the module or as the root's existing effect.

The suite's storage is shared inside a file, not between files, since vitest gives each file its own jsdom. A reset that covers only the new test would still let the round-trip record reach the tests after it. Check: run the element file with the round-trip test placed before the lazy-files test, and once with `--sequence.shuffle`. Fallback: reset before every test in the files that mount the element, whether through a shared setup file or a per-file hook.

The non-object guard is the one behaviour change here, and it is deliberate: today a mount with `"null"` in storage throws. Check: seed `"null"`, mount, expect the default window and no throw. Fallback: none needed. Anything that is not a plain object is no record.

The prefs module must not import from the root component, or the hook and the component import each other. `Side`, `Tab`, and `Theme` already live in `src/v2/types.ts`. Check: `tsc --noEmit`, which a cycle plus a value import survives, so also read the module's imports.

## Dependencies

None blocks the start. The epic lands tasks 1 to 5 in order because each edits the root component, so this one goes first and tasks 4 and 5 consume what it exposes. If task 2 lands on the same file first, rebase rather than restructure.

## Approach

A new v2 module owns the record: the load, the save, a hook that holds the six values with their setters, and the three report paths. Its interface is the six values, the plain setters, and the two reporting setter paths. Storage never leaks past it, and the root does not see the key.

The prop overrides stay where the props enter, because the module should not know about React props. That also keeps the difference between "a prop set this" and "a user set this", which is the difference between a report and silence.

Rejected: a context or a store, since the state has one consumer. Rejected: moving the prop overrides into the module, which would need a second, silent entry for the same value and would add the mount-time `layout` event described above.

## Acceptance criteria

- A host switches to the left layout, drags the pane to 300px, picks dark, and selects the Git tab, then unmounts and remounts: the window opens left at 300px, dark, on Git.
- After that, `localStorage["slopkit.chat.prefs"]` holds exactly `pane`, `sidew`, `inspw`, `theme`, `tab`, and `insp`, with `pane`, `theme`, `tab`, and `insp` as strings and the two widths as numbers.
- A host that pins `side="right"` over a stored left record opens right across a remount, storage records right, and the host sees no `layout` report at mount.
- A host that pins `theme="dark"` over a stored light record opens dark, storage records dark, and the host sees one theme report at mount.
- A host that opens a window with no stored record sees no `layout` and no `tab` report; the first layout or tab change reports once, and the inspector tab selection reports nothing.
- A record holding invalid JSON, or JSON that is not an object, opens the default window and throws nothing.
- A browser whose `localStorage` throws on read and on write still opens the window, and changing layout, theme, and tab still updates it.
- A test that leaves a non-default record (dark theme, Git tab, left pane) does not change the starting state of any test after it.

## Proof

- `cd packages/chat && npm test && npm run typecheck`, green, with the suite count recorded.
- Round trip in `tests/v2-element.test.tsx`: layout left, a 60px drag on `.splitter-v` from 240 to 300, dark from the display menu, Git from the nav, unmount, remount; assert `.layout.left`, `--panew: 300px`, `data-theme="dark"`, the active nav item, and the parsed record's six keys and types. The drag needs the pointer helper shape already used in `tests/v2-scroll.test.tsx`, because jsdom drops `clientX` through `fireEvent`.
- Report counting in the same file: an empty-record mount collecting `layout` and `tab` events sees none; one layout change and one tab change each see one; an inspector tab click sees a `tab` change persisted with no event; a stored `theme: "dark"` with no `theme` attribute leaves `el.theme === "dark"` after mount.
- Prop overrides: `side="right"` set before mount over a stored left record gives `.layout.right`, zero `layout` events, and `pane: "right"` in storage; `theme="dark"` over a stored light record gives `data-theme="dark"` and `el.theme === "dark"`.
- Storage robustness: records of `"{oops"` and `"null"`, plus a `getItem` and a `setItem` that throw, each mount the default window without a throw, and a change after a throwing `setItem` still moves the window.
- Reset: `git diff tests/v2-element.test.tsx` shows added tests and a reset, with no changed expectation; `npx vitest run tests/v2-element.test.tsx --sequence.shuffle` passes.
- `grep -rn "slopkit.chat.prefs\|localStorage" packages/chat/src` names the prefs module only.
- Manual: `node serve.js packages/components`, open the chat demo, switch layout, resize both panes, pick dark, reload. The window returns as left, at the same widths, dark, on the same tab.

## Open decisions

None. Two calls are settled rather than deferred: field-type validation stays out, because it is a behaviour change this task does not own, and a stored payload that is not an object counts as no record, because it throws on mount today and the guard costs one line inside the existing `try`.

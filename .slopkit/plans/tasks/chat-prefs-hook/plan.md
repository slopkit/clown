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

**Outcome:** `side`, both pane widths, `theme`, and both tab selections are read from `localStorage`, written back, and reported to the host from one module, so a remount restores the same window and the storage record keeps its six keys.
**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md`, Implementation Decisions ("Layout preferences").

## Problem and evidence

`packages/chat/src/v2/ChatV2.tsx` keeps the prefs record inline: `PREFS_KEY` at line 146, `loadPrefs`/`savePrefs` at 152-170, six `useState` calls seeded from the record at 519-526, and a write-back effect at 751-762. The host notifications sit apart from those: `theme` fires from an effect at 764, while `layout` and `tab` fire only from the setters at 766 and 773. One concern is spread across thirty lines of a 1483-line component, so a reader cannot tell from one place which values persist, which notify, and when.

Nothing tests the round trip. The suite also shares one jsdom `localStorage` and never resets it, so a test that stores `tab: "git"` would change the tests after it; the lazy-files test at `tests/v2-element.test.tsx:452` clicks the Files tab and depends on that state.

## In scope

- `side`, `paneW`, `inspW`, `theme`, `tab`, and `inspect` are owned by one module, with the setters, the storage read and write, and the host callbacks.
- The storage key `slopkit.chat.prefs` and its six keys (`pane`, `sidew`, `inspw`, `theme`, `tab`, `insp`) keep their names and value types.
- An explicit `side` or `theme` prop still wins over the stored value, and still records itself.
- Host timing stays per call site: `theme` notifies on mount and on change; `layout` and `tab` notify only when they change.
- A remount restores what the user had.
- The suite resets `localStorage` between tests before the round-trip test is added.

## Out of scope

- Pane resize behaviour, clamp ranges, and the double-click reset.
- Session, file access, the view, and the handle.
- Any change to the storage shape, or a migration for older records.

## Risks and unknowns

Notification timing is not symmetrical today. A single persist-and-notify effect would add a mount-time `layout` and `tab` event that hosts never saw. Check: count the emitted events in the display-settings test (`tests/v2-element.test.tsx:103`). Fallback: keep notification in the setters and let the effect only persist.

The prop effects run after the first render, so a stored value paints once before the prop wins. That is today's behaviour; an assertion on the first frame would be wrong. Fallback: assert the settled value.

Unreadable storage is swallowed today. Keep the guard around both read and write, so a storage throw in a locked-down browser does not break the window.

## Dependencies

None. Can start immediately.

## Approach

A new v2 module owns the record: the load, the save, the hook that holds the six values, and the three notify paths. The root calls the hook and passes the results on as before. The prop overrides stay where the props enter, since the hook should not know about React props. Rejected: a context or a store; the state has one consumer.

## Acceptance criteria

- A host switches to the left layout, drags the pane to 300px, picks dark and the Git tab, then remounts: the window opens left at 300px, dark, on Git.
- That same reload leaves `localStorage["slopkit.chat.prefs"]` with the same six keys and value types it had before the change.
- A host that pins `side="right"` opens right across a remount even when storage says left, and storage records right.
- A record with an unknown key, a wrong value type, or invalid JSON is ignored: the window opens with its defaults and does not throw.
- `theme` still reports on mount; `layout` and `tab` still report only when they change.
- A test that stores a non-default tab no longer changes the tests after it.

## Proof

- `cd packages/chat && npm test && npm run typecheck` green.
- `tests/v2-element.test.tsx`: a prefs round-trip test across unmount and remount, plus the storage reset; `git diff` on that file shows added lines and no changed expectation.
- `grep -rn "slopkit.chat.prefs\|localStorage" packages/chat/src` names the prefs module only.

## Open decisions

None.

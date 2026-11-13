---
title: One handle implementation with generated element delegates
status: "status::draft"
kind: task
parent: chat-v2-seams
spec: janitor-chat-v2-decomposition
source_mr_iid: 21
split_from_mr_iid: 21
mr_iid: 25
---
# One handle implementation with generated element delegates

**Outcome:** the 13 `ChatV2Handle` methods have one implementation, and the element generates its 11 delegates from one type-checked list through one runner that keeps the pre-mount queue; adding a handle capability needs no element edit.
**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md`, Implementation Decisions ("Contracts that stay fixed") and the handle decision in the epic plan.

## Problem and evidence

`ChatV2.tsx:1082` builds the handle in a `useMemo` with 13 methods. `src/elements/chat.tsx:120-190` re-declares 11 of them by hand, and five of those are not one-line copies: `connect` stores `pendingSource`, `setTheme` and `setLayout` write the element attribute their accessors read before mount, `addAttachment` appends to `_attachments`, and `disconnect` clears the pending source. Adding a method means editing the type, the implementation inside the root component, and the bridge, then checking the pre-mount path by hand.

## In scope

- One implementation for all 13 methods, reachable by the root and by the element through the handle.
- One type-checked list of the handle method names the element exposes, and one runner that queues calls made before mount and keeps the element state for the five methods that need it.
- The element keeps exactly its current surface: 11 methods plus the `toolRenderers`, `attachments`, `theme`, `layout`, and `autoscroll` accessors.
- `getSession` stays reachable only through `handle`; `getAutoscroll` through `handle` or the `autoscroll` accessor.
- A method added to the handle type and implementation compiles with the element untouched and is callable through `handle`; exposing it on the element is one list entry.
- The handle the element holds stays usable after `onReady` has fired: refs behind stable callbacks, or evidence that the stale closure is harmless.

## Out of scope

- Adding `getSession` or any other method to the element. That is an API change, not a move.
- New handle methods, or behaviour changes in the existing ones.
- Prefs, session, and file logic, which live in their own modules by now.

## Risks and unknowns

The runner must serve calls made before React mounts. A runner that only forwards to a mounted handle breaks `pendingSource`, the pre-mount attributes, and the attachment list. Check: set layout, theme, autoscroll, an attachment, and a session before `onReady`, then assert each landed once, in order.

`mapProps` builds `onLayout`, `onAttachment`, and `onReady` fresh on each render, so the handle is re-created while `onReady` fires once and the element keeps the first handle. A closure over hook state would then go stale. Check: after a state change, call a handle method whose effect depends on that state from the element and assert it landed.

Generated delegates must keep the `_theme` and `_side` attribute writes, or the `theme` and `layout` accessors read defaults before mount. Check: the attribute value after a pre-mount call.

## Dependencies

Tasks 1 and 2 provide the handle's closures and task 4 moves the code around the handle, so this lands last. The branches are serial because every task edits the same root component.

## Approach

The element keeps one name list typed against `ChatV2Handle`, and one runner instantiates each delegate. The five state-carrying methods declare their pre-mount hook in their list entry, never a delegate body. Rejected: a code generator or a proxy over the handle, which hides the pre-mount behaviour instead of naming it.

## Acceptance criteria

- A host calls `connect` with a source, `setSession`, `setLayout`, `setTheme`, `setAutoscroll`, `finishTurn`, and `addAttachment` both before and after mount: each applies exactly once, in call order, once mounted.
- `theme`, `layout`, and `autoscroll` read back what was set before mount.
- The element exposes the same 11 methods and 5 accessors as today; `getSession` and `getAutoscroll` are reachable only through `handle`, and `getAutoscroll` also through the `autoscroll` accessor.
- A maintainer adds a 14th method to the type and its implementation: the element typechecks untouched, the method is callable through `handle`, and exposing it on the element is one list entry.
- A handle method whose effect depends on state written after `onReady` still acts on the current value when called from the element.

## Proof

- `cd packages/chat && npm test && npm run typecheck`.
- `tests/v2-element.test.tsx`: a pre-mount test covering the seven calls and the accessor read-backs; the existing merge (`:400`), queue append and flush (`:349`), and lazy fetch (`:452`) tests pass unchanged.
- `grep -n "el\.[a-zA-Z]* = " packages/chat/src/elements/chat.tsx` shows the generated assignment, not eleven delegate bodies.
- A throwaway local edit adding a 14th method to the type and implementation typechecks with the element untouched, then is reverted; the command output is quoted in the MR.
- `git diff --stat packages/chat/package.json` is empty.

## Open decisions

None.

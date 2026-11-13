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

**Outcome:** the 13 `ChatV2Handle` methods have one implementation, and the element generates its 11 delegates from one type-checked list through one runner that keeps the pre-mount queue, so a new handle capability needs no element edit.
**Spec:** `.slopkit/specs/janitor-chat-v2-decomposition/SPEC.md`, "Contracts that stay fixed", and the Handle bullet in the epic plan (`.slopkit/plans/epics/chat-v2-seams/plan.md`).

## Problem and evidence

`ChatV2.tsx:1082` builds the handle in a `useMemo` with 13 methods. The element's `extend` hook (`src/elements/chat.tsx:119`) re-declares 11 of them by hand, and five are not one-line copies:

- `connect` stores the source on `pendingSource` and resolves it again at call time when mounted, `disconnect` clears it.
- `setTheme` and `setLayout` write the element attribute that `themeAttr` / `sideAttr` feed into `mapProps`, so the pre-mount value also arrives as a prop.
- `addAttachment` appends to `_attachments`, which backs the `attachments` accessor.

The pre-mount path is then drained by hand inside `mapProps.onReady`, one `if` per piece of element state, plus the `pendingActions` queue. Adding a handle method means editing the type, the implementation inside the root component, and the bridge, then re-checking four separate places that hold element state before mount. The epic plan documents this cost and the four places; the queue and its timing live only in that one `onReady` body, so a delegate that merely forwards to `handle` is the obvious wrong answer and nothing in the code says so.

## In scope

- One implementation for all 13 methods, reachable by the root and by the element through the handle.
- One list of the handle method names the element exposes, typed so the entry's signature comes from `ChatV2Handle`, and one runner that installs the delegates and drains one queue per element.
- Each entry's pre-mount behaviour is a named hook on that entry, separate from the delegate body: the element state to keep (`pendingSource`, `_theme`, `_side`, `_attachments`) and the call to queue.
- The element keeps exactly the members it has today: 11 methods, plus the `toolRenderers`, `attachments`, `theme`, `layout`, and `autoscroll` accessors. `getSession` stays reachable only through `handle`, `getAutoscroll` through `handle` or the `autoscroll` accessor.
- The attribute writes for `theme` and `layout` stay on the pre-mount path only, as today.
- The handle the element holds after `onReady` still acts on current state.
- A method added to the handle type and its implementation compiles with the element untouched and is callable through `handle`; exposing it on the element is one list entry. Renaming or changing the signature of an exposed method fails typecheck at the list.

## Out of scope

- Adding `getSession` or any other method to the element. That is an API change, not a move.
- New handle methods, or behaviour changes in the existing ones.
- Making `onReady` fire again on each render. Hosts see one ready callback today.
- A build-time code generator, a `Proxy` over the handle, or a dependency for either.
- Prefs, session, and file logic, which live in their own modules by now.
- The README's element table: the public members do not move, so it stays true.

## Risks and unknowns

**A delegate that only forwards loses the pre-mount path.** Four pieces of element state and the queue exist only to serve calls made before React mounts. The check is the pre-mount test below: seven calls before mount, each landing once after it, with the accessors reading back.

**`connect` is not `(input) => handle.connect(input)`.** Today a pre-mount `connect(A)` only records `A`, and the mounted call resolves the stored source. A generated delegate that passes its argument through would start a source the host already disconnected: `connect(A)`, `disconnect()` before mount must start no source at all, and `connect(A)`, `disconnect()`, `connect(B)` must start exactly one, with `B`. Check both, plus a post-mount `disconnect` that still disposes.

**Pre-mount `theme` and `layout` reach React two ways.** The attribute feeds `mapProps`, and the queued handle call reaches `onReady`. Both exist today and settle on the same value: the pre-mount `layout` emits one `layout` event, not two, and `theme` notifies the host once. A runner that queues without dropping the attribute path, or the reverse, changes the host's event count. Check: pre-mount `setLayout("left")` emits exactly one `layout` event and `setTheme("dark")` one `onTheme`.

**A mounted call must not write the attribute.** `mapProps` turns the `theme` and `side` attributes into props, and those props beat the stored prefs. A generated `setTheme` or `setLayout` that writes the attribute on every call would pin the element to a value the host never pinned, and the pin would outlive the call. Check: after mount, `setTheme("dark")` and `setLayout("left")` leave both attributes as the host set them (unset when it set none), while `el.theme` and `el.layout` read the new values.

**The queue must be per element.** `extend` runs in each element's constructor, so the queue and the stored state belong to the instance. A module-scope queue would leak one element's pre-mount calls into the next. Check: two elements on one page, calls made on each before mount, each receives only its own, once.

**The handle the element holds is the first one.** `mapProps` builds `onLayout`, `onAttachment`, and `onReady` fresh on each render, the handle memo depends on two of them, so the handle identity changes every render while `onReady` fires once and the element keeps the first handle. It works today because the closures only touch `sessionRef`, `autoscrollRef`, and element-stable callbacks. Tasks 1 and 2 give the handle closures over hook state, which turns that into a real defect. Check: write state after `onReady` (a session patch, an autoscroll change), call the dependent method from the element, and assert it acted on the new value; a `theme` or `layout` call after a host prop change must also win over the prop. Fallback when a closure cannot be made stable: hand the element the current handle, and prove `onReady` still runs once per mount.

**The list must be typed, not a string array.** Names alone compile no matter what the handle type says, which re-opens the drift this task closes. Check: rename one exposed handle method, run the typecheck, read the error at the list, revert.

**This plan cites the tree before tasks 1, 2, and 4.** They move the handle's closures and the code around it. Re-read the handle and the prefs and session hooks on the branch this lands on, and treat the line numbers here as pointers that will have moved.

## Dependencies

Tasks 1 (prefs hook) and 2 (session feed) supply the handle's closures, which is what makes the stale-handle risk real. Task 4 (view split) moves the render tree around the handle. The epic lands the five tasks serially on one component, so this starts from the tree after all four: nothing here can merge earlier, and no branch runs in parallel with it. No new dependency, no `package.json` change.

## Approach

The element keeps one list of entries, each naming a handle method and, where one exists, its pre-mount hook. The entry type derives the delegate signature from `ChatV2Handle`, so an entry cannot drift from the handle. One runner installs the delegates into the element in the constructor and pushes pre-mount work onto a per-element queue drained when `onReady` hands over the handle. The hook that keeps element state and the delegate that calls the mounted handle stay separate names, so the fifth method that needs state is a list line, not a body.

On the component side, the handle's methods read what they need through refs rather than through captured state, the way `getSession` and `getAutoscroll` already do, so the handle handed over at mount stays current without re-firing `onReady`.

Rejected: a proxy over the handle, which hides the pre-mount behaviour inside a forwarding trap instead of naming it; a code generator, which adds a build step for eleven names; and re-firing `onReady` with each new handle, which gives hosts a second ready callback.

## Acceptance criteria

- A host calls `connect` with a source, `setSession`, `setLayout`, `setTheme`, `setAutoscroll`, `finishTurn`, and `addAttachment` before mount and again after mount: each effect lands once, after mount, and repeated calls settle in call order (two attachments appear in the order added, two layouts leave the last one applied).
- `theme`, `layout`, and `autoscroll` read back what was set before mount, and `attachments` lists the pre-mount attachment.
- A pre-mount `layout` and `theme` each notify the host once, and the `theme` and `layout` attributes hold the pre-mount values.
- `connect(A)` then `disconnect()` before mount starts no source; `connect(A)`, `disconnect()`, `connect(B)` starts one source, with `B`; a `disconnect` after mount disposes the running source.
- Two `slopkit-chat` elements in one page each receive only the calls made on themselves, once, after mount.
- The element exposes the same 11 methods and 5 accessors as today. `getSession` is not an element member; `getAutoscroll` is reachable through `handle` and the `autoscroll` accessor. A `theme` or `layout` set after mount reads back from `el.theme` / `el.layout` and leaves the `theme` and `layout` attributes as the host set them.
- A maintainer adds a 14th method to the type and its implementation: the element typechecks untouched, the method is callable through `handle`, and exposing it on the element is one list entry. Renaming one of the 11 exposed methods fails the typecheck at the list.
- A handle method whose effect depends on state written after `onReady` acts on the current value when called from the element.
- The element's public behaviour and every existing element assertion are unchanged, and no dependency is added.

## Proof

- `cd packages/chat && npm test && npm run typecheck`, both green. `tests/v2-element.test.tsx` still passes unchanged for the session-context merge (`:400`), the queue append and flush (`:349`), and the lazy file fetch (`:452`).
- New tests in `tests/v2-element.test.tsx`: the pre-mount seven calls with accessor read-backs and one-event assertions; the three `connect`/`disconnect` sequences above; two elements on one page; an enumeration of the 11 methods and 5 accessors with `getSession` absent; a call from the element after a state change hitting the new value.
- The 14th-method check: add a method to the type and the implementation, run `npm run typecheck`, quote the green output, then revert. The rename check: rename an exposed method, quote the typecheck error pointing at the list, then revert. Neither edit is in the final diff.
- The element file has no per-method delegate bodies: `grep -nE "el\.(connect|disconnect|setSession|setItems|appendUpdate|clear|addAttachment|finishTurn|setAutoscroll|setTheme|setLayout) =" packages/chat/src/elements/chat.tsx` prints nothing, and the file's diff shows one entry list, one runner, one queue.
- `git diff --stat packages/chat/package.json` is empty.

## Open decisions

None.

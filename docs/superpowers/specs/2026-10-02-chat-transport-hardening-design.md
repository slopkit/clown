# Design: Chat transport + composer hardening

**Status:** Draft
**Date:** 2026-10-02
**Related:** [`@slopkit/chat` component design](./2026-10-02-slopkit-chat-component-design.md), Rig chat transcript, Roast agent chat

## Problem

Two gaps surfaced while adopting `<slopkit-chat>`:

1. **`webSocketSource` cannot filter or survive drops.** It forwards every
   decoded message to `onUpdate` (no way to ignore non-update frames) and never
   reconnects. Consumers with multiplexed sockets (Roast's review WS carries
   events + status + comments) or long-lived streams (Rig's ACP WS) must write
   their own adapter.
2. **The composer cannot be disabled.** `ChatComposer` already accepts
   `disabled`/`readOnly`, but `Chat` never passes them and `<slopkit-chat>` has
   no attribute, so a page with no token renders an inert composer that flips
   into a stuck "running" state.

## Decision

### `webSocketSource` options

Extend `webSocketSource(options)` (additive, backward compatible):

- `decode(raw)` may return `undefined` to **skip** the update (no `onUpdate`).
- `reconnectMs?: number` — reconnect after an unexpected close (not after
  `dispose`). Resets on open.
- `heartbeatMs?: number` — send `pingFrame` (default `{type:"ping"}`) on an
  interval while open.
- `staleMs?: number` — reconnect if no inbound message arrives within the
  window; refreshed by any message. Opt-in and only sensible when the peer
  answers heartbeats.
- `pongTypes?: string[]` (default `["pong"]`) — inbound frames treated as
  heartbeat replies (refresh liveness, not passed to `decode`).

Reconnect is **off by default**; an idle ACP stream must not be torn down on
silence unless the caller opts in.

### Element `disabled` / `readonly`

- `Chat` gains a `disabled?: boolean` prop, forwarded to `ChatComposer`.
- `<slopkit-chat>` observes `disabled` and `readonly` (either disables the
  composer) and maps them to the prop.

## Non-goals

- `seq` dedupe (Roast keeps its local adapter; that is protocol-specific).
- Changing default `webSocketSource` behavior for existing callers.
- A composer "hide" mode.

## Tests

- `tests/transport.test.ts`: decode returning `undefined` skips; reconnect after
  close (fake socket + fake timers); heartbeat sends `pingFrame`; stale
  reconnects on silence; dispose stops all timers and does not reconnect.
- `tests/element-factory.test.tsx`: `disabled`/`readonly` attributes disable the
  composer.
- `tests/composer.test.tsx`: a disabled composer cannot submit.

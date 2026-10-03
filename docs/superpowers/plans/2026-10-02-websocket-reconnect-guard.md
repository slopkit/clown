# webSocketSource Reconnect Guard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `webSocketSource`'s opt-in reconnect safe by capping consecutive failed (never-opened) attempts and backing off, so a bad/expired token cannot hot-loop.

**Architecture:** Track an `opened` flag per attempt and a consecutive-failure counter. A close after a successful open reconnects after `reconnectMs`; a close before opening increments the counter, backs off (`reconnectMs * 2^(n-1)`, capped at `maxReconnectMs`), and stops after `maxRetries` with an `"error"` status. An open resets the counter. Defaults preserve today's behavior (no reconnect unless `reconnectMs` is set).

**Tech Stack:** TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-10-02-chat-transport-hardening-design.md` (extension).

## Global Constraints

- Additive and backward compatible: no `reconnectMs` → no reconnect, timers unchanged.
- Heartbeat/stale/reconnect still never fire after `dispose`.
- No new dependencies.
- Test: `cd packages/chat && npm test`; typecheck: `npm run typecheck`; build: `npm run build`.

## File Structure

- `packages/chat/src/transport/web-socket.ts` — guard + backoff.
- `packages/chat/tests/transport.test.ts` — coverage.
- `packages/chat/README.md` — document `maxRetries` / `maxReconnectMs`.

---

### Task 1: Guard and back off reconnects

**Files:**
- Modify: `packages/chat/src/transport/web-socket.ts`
- Test: `packages/chat/tests/transport.test.ts`

**Interfaces:**
- Produces: `webSocketSource({ ..., maxRetries?: number; maxReconnectMs?: number })` (defaults `5` and `30000`).

- [ ] **Step 1: Write the failing tests**

Add to `packages/chat/tests/transport.test.ts` (reuse the existing `FakeSocket`/`vi` fake timers):

```ts
it("stops reconnect after maxRetries failed handshakes", () => {
  vi.useFakeTimers();
  const statuses: string[] = [];
  const source = webSocketSource({
    url: "ws://x",
    WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
    reconnectMs: 1000,
    maxRetries: 2,
  });
  const dispose = source({ onUpdate: () => {}, onStatus: (s) => statuses.push(s) });
  // Never opens; close the first socket, run timers, close the next.
  FakeSocket.instances[0]!.onclose!();
  vi.advanceTimersByTime(1000);
  expect(FakeSocket.instances.length).toBe(2);
  FakeSocket.instances[1]!.onclose!();
  vi.advanceTimersByTime(60_000);
  expect(FakeSocket.instances.length).toBe(2);
  expect(statuses.at(-1)).toBe("error");
  dispose();
});

it("backs off between failed handshakes", () => {
  vi.useFakeTimers();
  const source = webSocketSource({
    url: "ws://x",
    WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
    reconnectMs: 1000,
    maxRetries: 5,
  });
  const dispose = source({ onUpdate: () => {}, onStatus: () => {} });
  FakeSocket.instances[0]!.onclose!();
  vi.advanceTimersByTime(1000);
  expect(FakeSocket.instances.length).toBe(2);
  FakeSocket.instances[1]!.onclose!();
  // Second delay is 2000ms, not 1000ms.
  vi.advanceTimersByTime(1000);
  expect(FakeSocket.instances.length).toBe(2);
  vi.advanceTimersByTime(1000);
  expect(FakeSocket.instances.length).toBe(3);
  dispose();
});

it("resets the failure counter after a successful open", () => {
  vi.useFakeTimers();
  const source = webSocketSource({
    url: "ws://x",
    WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
    reconnectMs: 1000,
    maxRetries: 1,
  });
  const dispose = source({ onUpdate: () => {}, onStatus: () => {} });
  FakeSocket.instances[0]!.open();
  FakeSocket.instances[0]!.onclose!();
  vi.advanceTimersByTime(1000);
  expect(FakeSocket.instances.length).toBe(2);
  FakeSocket.instances[1]!.open();
  FakeSocket.instances[1]!.onclose!();
  vi.advanceTimersByTime(1000);
  expect(FakeSocket.instances.length).toBe(3);
  dispose();
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `cd packages/chat && npx vitest run tests/transport.test.ts`
Expected: FAIL — reconnect does not cap or back off.

- [ ] **Step 3: Implement the guard + backoff**

In `web-socket.ts`:
- read `const maxRetries = options.maxRetries ?? 5;` and `const maxReconnectMs = options.maxReconnectMs ?? 30_000;`
- add `let failures = 0;`
- in `connect()`, set `let opened = false;` (per attempt) and in `onopen` set `opened = true; failures = 0;`
- in `onclose` (after the disposed/identity guard and timer clears), replace the unconditional reconnect with:

```ts
        if (reconnectMs !== undefined) {
          const delay = opened
            ? reconnectMs
            : Math.min(reconnectMs * 2 ** Math.max(failures, 0), maxReconnectMs);
          if (!opened) {
            failures += 1;
            if (failures > maxRetries) {
              handlers.onStatus("error");
              return;
            }
          }
          reconnectTimer = setTimeout(() => {
            reconnectTimer = null;
            connect();
          }, delay);
        }
```

- [ ] **Step 4: Run the tests**

Run: `cd packages/chat && npx vitest run tests/transport.test.ts`
Expected: PASS.

- [ ] **Step 5: Run the full suite, typecheck, build**

Run: `cd packages/chat && npm test && npm run typecheck && npm run build`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/chat/src/transport/web-socket.ts packages/chat/tests/transport.test.ts packages/chat/README.md
git commit -m "feat(chat): cap and back off webSocketSource reconnects"
```

---

### Task 2: Document the guard

**Files:**
- Modify: `packages/chat/README.md`

- [ ] **Step 1: Document `maxRetries` / `maxReconnectMs`**

Add rows/notes: a failed handshake backs off exponentially and stops after `maxRetries` (default 5) with an `"error"` status; a successful open resets the counter.

- [ ] **Step 2: Commit** (fold into Task 1's commit or a follow-up)

---

## Self-Review

**Spec coverage:** cap + backoff + reset (Task 1); docs (Task 2). Additive; no behavior change without `reconnectMs`.

**Known limit:** Rig adopts `reconnectMs` in a separate change; it will only take effect once `ui.slopkit.dev` serves the new bundle.

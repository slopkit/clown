# Chat Transport + Composer Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `webSocketSource` filterable and reconnecting, and let `<slopkit-chat>` disable its composer.

**Architecture:** Add optional behavior to `webSocketSource` (skip-on-undefined decode, `reconnectMs`, `heartbeatMs`, `staleMs`, `pongTypes`), all off by default. Add a `disabled` prop to `Chat` and map `disabled`/`readonly` attributes in the element factory. No existing caller changes behavior.

**Tech Stack:** TypeScript, React 19, Vite, Vitest.

**Spec:** `docs/superpowers/specs/2026-10-02-chat-transport-hardening-design.md`

## Global Constraints

- Backward compatible: default `webSocketSource` behavior is unchanged; existing tests must stay green.
- Heartbeat/reconnect are opt-in and must not fire after `dispose`.
- No new dependencies.
- Test: `cd packages/chat && npm test`; typecheck: `npm run typecheck`; build: `npm run build`.
- Do not change `@slopkit/chat`'s public export names.

## File Structure

- `packages/chat/src/transport/web-socket.ts` — options.
- `packages/chat/src/react/Chat.tsx` — `disabled` prop → composer.
- `packages/chat/src/elements/chat.tsx` — observe/map `disabled`/`readonly`.
- `packages/chat/tests/transport.test.ts`, `tests/element-factory.test.tsx`, `tests/composer.test.tsx` — coverage.

---

### Task 1: `webSocketSource` options

**Files:**
- Modify: `packages/chat/src/transport/web-socket.ts`
- Test: `packages/chat/tests/transport.test.ts`

**Interfaces:**
- Produces: `webSocketSource(options: { url; protocols?; decode?; WebSocketImpl?; reconnectMs?; heartbeatMs?; staleMs?; pingFrame?; pongTypes? })`.
- `decode` may return `undefined` to skip; skipped frames still refresh liveness.

- [ ] **Step 1: Write the failing tests**

Add to `packages/chat/tests/transport.test.ts` (import `webSocketSource`):

```ts
import { webSocketSource } from "../src/transport/index.js";
import { afterEach, vi } from "vitest";

class FakeSocket {
  static instances: FakeSocket[] = [];
  url: string;
  sent: string[] = [];
  onopen: (() => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onmessage: ((ev: { data: string }) => void) | null = null;
  closed = false;
  addEventListener(type: string, fn: () => void) {
    if (type === "open") this.onopen = fn;
    if (type === "close") this.onclose = fn;
    if (type === "error") this.onerror = fn;
  }
  constructor(url: string) { this.url = url; FakeSocket.instances.push(this); }
  send(data: string) { this.sent.push(data); }
  close() { this.closed = true; }
  open() { this.onopen?.(); }
  message(data: unknown) { this.onmessage?.({ data: JSON.stringify(data) }); }
}

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("webSocketSource options", () => {
  afterEach(() => { vi.useRealTimers(); FakeSocket.instances = []; });

  it("skips updates when decode returns undefined", async () => {
    const updates: unknown[] = [];
    const source = webSocketSource({
      url: "ws://x",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
      decode: (raw) => ((raw as { drop?: boolean }).drop ? undefined : raw),
    });
    const dispose = source({ onUpdate: (u) => updates.push(u), onStatus: () => {} });
    FakeSocket.instances[0]!.open();
    FakeSocket.instances[0]!.message({ drop: true });
    FakeSocket.instances[0]!.message({ keep: 1 });
    dispose();
    expect(updates).toEqual([{ keep: 1 }]);
  });

  it("reconnects after an unexpected close", () => {
    vi.useFakeTimers();
    const source = webSocketSource({
      url: "ws://x",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
      reconnectMs: 1000,
    });
    const dispose = source({ onUpdate: () => {}, onStatus: () => {} });
    FakeSocket.instances[0]!.open();
    FakeSocket.instances[0]!.onclose!();
    vi.advanceTimersByTime(1000);
    expect(FakeSocket.instances.length).toBe(2);
    dispose();
    FakeSocket.instances[1]!.onclose!();
    vi.advanceTimersByTime(1000);
    expect(FakeSocket.instances.length).toBe(2);
  });

  it("sends heartbeats while open", () => {
    vi.useFakeTimers();
    const source = webSocketSource({
      url: "ws://x",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
      heartbeatMs: 500,
    });
    const dispose = source({ onUpdate: () => {}, onStatus: () => {} });
    FakeSocket.instances[0]!.open();
    vi.advanceTimersByTime(1500);
    expect(FakeSocket.instances[0]!.sent).toEqual([
      '{"type":"ping"}',
      '{"type":"ping"}',
      '{"type":"ping"}',
    ]);
    dispose();
  });

  it("reconnects after silence when staleMs is set", () => {
    vi.useFakeTimers();
    const source = webSocketSource({
      url: "ws://x",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
      staleMs: 2000,
    });
    const dispose = source({ onUpdate: () => {}, onStatus: () => {} });
    FakeSocket.instances[0]!.open();
    vi.advanceTimersByTime(2000);
    expect(FakeSocket.instances.length).toBe(2);
    dispose();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `cd packages/chat && npx vitest run tests/transport.test.ts`
Expected: FAIL — options are ignored.

- [ ] **Step 3: Implement the options**

Rewrite `packages/chat/src/transport/web-socket.ts` to:
- accept the new options (defaults: no reconnect, no heartbeat, no stale, `pingFrame = {type:"ping"}`, `pongTypes = ["pong"]`);
- on `open`: `onStatus("open")`, start heartbeat if set, arm stale if set;
- on `message`: refresh stale; if the decoded JSON's `type` is in `pongTypes`, ignore; else `const next = decode(data); if (next !== undefined) onUpdate(next);`
- on `error`: `onStatus("error")`, `onError`;
- on `close`: `onStatus("closed")`; if not disposed and `reconnectMs` set, schedule `connect()` after the delay;
- `connect()` re-creates the socket and resets timers; `dispose` clears timers and closes without reconnecting.
- Keep the string/json decode path identical to today for non-JSON frames.

- [ ] **Step 4: Run the tests**

Run: `cd packages/chat && npx vitest run tests/transport.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/chat/src/transport/web-socket.ts packages/chat/tests/transport.test.ts
git commit -m "feat(chat): add filtering and reconnect options to webSocketSource"
```

---

### Task 2: Disable the composer

**Files:**
- Modify: `packages/chat/src/react/Chat.tsx`
- Modify: `packages/chat/src/elements/chat.tsx`
- Test: `packages/chat/tests/element-factory.test.tsx`, `packages/chat/tests/composer.test.tsx`

**Interfaces:**
- Produces: `ChatProps.disabled?: boolean`; `<slopkit-chat disabled>` / `<slopkit-chat readonly>` disable the composer.

- [ ] **Step 1: Write the failing tests**

In `tests/composer.test.tsx`, add: rendering `ChatComposer` with `disabled` and submitting does not call `onSubmit`. In `tests/element-factory.test.tsx`, add: an element with the `disabled` attribute has `chat.composerDisabled === true` (or the rendered `<textarea>` is disabled), and `readonly` behaves the same.

Use the existing test helpers in each file; the assertion is that the composer textarea (inside the element's shadow root) has the `disabled`/`readonly` attribute, or that `onSubmit` is not called.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `cd packages/chat && npx vitest run tests/composer.test.tsx tests/element-factory.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Thread the prop**

- `ChatProps`: add `disabled?: boolean;` and pass it through to `<ChatComposer disabled={disabled} …>` in `Chat.tsx`.
- `elements/chat.tsx`: add `"disabled"` and `"readonly"` to `observed`, and in `mapProps` return `disabled: element.hasAttribute("disabled") || element.hasAttribute("readonly") || undefined`.

- [ ] **Step 4: Run the tests**

Run: `cd packages/chat && npx vitest run tests/composer.test.tsx tests/element-factory.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/chat/src/react/Chat.tsx packages/chat/src/elements/chat.tsx packages/chat/tests/composer.test.tsx packages/chat/tests/element-factory.test.tsx
git commit -m "feat(chat): let slopkit-chat disable its composer"
```

---

### Task 3: Full verification and docs

**Files:**
- Modify: `packages/chat/README.md`

- [ ] **Step 1: Document the options and attribute**

Add to the README: the `webSocketSource` options (skip-on-undefined, `reconnectMs`, `heartbeatMs`, `staleMs`, `pongTypes`) and the `disabled`/`readonly` attribute.

- [ ] **Step 2: Run the suite, typecheck, and build**

Run: `cd packages/chat && npm test && npm run typecheck && npm run build`.
Expected: PASS; note the test count.

- [ ] **Step 3: Commit**

```bash
git add packages/chat/README.md
git commit -m "docs(chat): document transport options and the disabled attribute"
```

---

## Self-Review

**Spec coverage:** decode-skip, reconnect, heartbeat, stale, pongTypes (Task 1); `disabled`/`readonly` (Task 2); docs + verify (Task 3). `seq` dedupe and hide-mode are explicitly out of scope.

**Placeholder scan:** No TBD; the test helpers are the files' existing ones.

**Type consistency:** `ChatProps.disabled` is the single new prop; the element maps attributes to it; `ChatComposer` already accepts it.

**Known limit:** adopters (Rig/Roast) must redeploy `ui.slopkit.dev` for the new options to take effect; the `disabled` attribute degrades gracefully (ignored by older bundles).

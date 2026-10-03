import { afterEach, describe, expect, it, vi } from "vitest";
import { iterableSource, pollingSource, sseSource, webSocketSource } from "../src/transport/index.js";

describe("transport", () => {
  it("streams an async iterable and closes", async () => {
    async function* gen() {
      yield { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "a" } };
      yield { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "b" } };
    }
    const updates: unknown[] = [];
    const statuses: string[] = [];
    const dispose = iterableSource(gen())({
      onUpdate: (u) => updates.push(u),
      onStatus: (s) => statuses.push(s),
    });
    await new Promise((r) => setTimeout(r, 10));
    dispose();
    expect(updates).toHaveLength(2);
    expect(statuses).toEqual(["connecting", "open", "closed"]);
  });

  it("polls with a custom decode", async () => {
    let n = 0;
    const fetchImpl = (async () =>
      new Response(JSON.stringify({ item: { text: `t${n++}` } }), { status: 200 })) as unknown as typeof fetch;
    const updates: unknown[] = [];
    const dispose = pollingSource({
      fetch: fetchImpl,
      intervalMs: 5,
      decode: (raw) => ({ kind: "assistant", text: (raw as { item: { text: string } }).item.text }),
    })({ onUpdate: (u) => updates.push(u), onStatus: () => {} });
    await new Promise((r) => setTimeout(r, 30));
    dispose();
    expect(updates.length).toBeGreaterThanOrEqual(2);
  });

  it("dispatches crlf-delimited sse events", async () => {
    const payload = `data: ${JSON.stringify({
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "hi" },
    })}\r\n\r\n`;
    const encoded = new TextEncoder().encode(payload);
    let read = false;
    const body = {
      getReader: () => ({
        read: async () => {
          if (read) return { value: undefined, done: true };
          read = true;
          return { value: encoded, done: false };
        },
      }),
    };
    const fetchImpl = (async () => ({ ok: true, status: 200, body })) as unknown as typeof fetch;
    const updates: unknown[] = [];
    const dispose = sseSource({ url: "/events", fetch: fetchImpl })({
      onUpdate: (u) => updates.push(u),
      onStatus: () => {},
    });
    await new Promise((r) => setTimeout(r, 10));
    dispose();
    expect(updates).toHaveLength(1);
    expect(updates[0]).toEqual({
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "hi" },
    });
  });
});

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

describe("webSocketSource options", () => {
  afterEach(() => { vi.useRealTimers(); FakeSocket.instances = []; });

  it("skips updates when decode returns undefined", async () => {
    const updates: unknown[] = [];
    const source = webSocketSource({
      url: "ws://x",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
      decode: (raw) => {
        const value = typeof raw === "string" ? JSON.parse(raw) : raw;
        return value && typeof value === "object" && (value as { drop?: boolean }).drop
          ? undefined
          : value;
      },
    });
    const dispose = source({ onUpdate: (u) => updates.push(u), onStatus: () => {} });
    FakeSocket.instances[0]!.open();
    FakeSocket.instances[0]!.message({ drop: true });
    FakeSocket.instances[0]!.message({ keep: 1 });
    dispose();
    expect(updates).toEqual([{ keep: 1 }]);
  });

  it("passes the raw frame to a custom decode", () => {
    const seen: unknown[] = [];
    const source = webSocketSource({
      url: "ws://x",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
      decode: (raw) => {
        seen.push(raw);
        return undefined;
      },
    });
    const dispose = source({ onUpdate: () => {}, onStatus: () => {} });
    FakeSocket.instances[0]!.open();
    FakeSocket.instances[0]!.message({ keep: 1 });
    dispose();
    expect(seen).toEqual(['{"keep":1}']);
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

  it("re-arms staleMs on every incoming frame", () => {
    vi.useFakeTimers();
    const source = webSocketSource({
      url: "ws://x",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
      staleMs: 2000,
    });
    const dispose = source({ onUpdate: () => {}, onStatus: () => {} });
    FakeSocket.instances[0]!.open();
    vi.advanceTimersByTime(1999);
    FakeSocket.instances[0]!.message({ keep: 1 });
    vi.advanceTimersByTime(1999);
    expect(FakeSocket.instances.length).toBe(1);
    vi.advanceTimersByTime(2);
    expect(FakeSocket.instances.length).toBe(2);
    dispose();
  });

  it("only drops pong frames when pongTypes opts in", () => {
    const decodeSeen: unknown[] = [];
    const optedIn = webSocketSource({
      url: "ws://x",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
      pongTypes: ["pong"],
      decode: (raw) => {
        decodeSeen.push(raw);
        return undefined;
      },
    });
    const optedInDispose = optedIn({ onUpdate: () => {}, onStatus: () => {} });
    FakeSocket.instances[0]!.open();
    FakeSocket.instances[0]!.message({ type: "pong" });
    optedInDispose();
    expect(decodeSeen).toEqual([]);

    const defaults = webSocketSource({
      url: "ws://x",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
      decode: (raw) => {
        decodeSeen.push(raw);
        return undefined;
      },
    });
    const defaultsDispose = defaults({ onUpdate: () => {}, onStatus: () => {} });
    FakeSocket.instances[1]!.open();
    FakeSocket.instances[1]!.message({ type: "pong" });
    defaultsDispose();
    expect(decodeSeen).toEqual(['{"type":"pong"}']);
  });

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
});

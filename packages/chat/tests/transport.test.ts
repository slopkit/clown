import { describe, expect, it } from "vitest";
import { iterableSource, pollingSource, sseSource } from "../src/transport/index.js";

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

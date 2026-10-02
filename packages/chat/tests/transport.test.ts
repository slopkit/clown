import { describe, expect, it } from "vitest";
import { iterableSource, pollingSource } from "../src/transport/index.js";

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
});

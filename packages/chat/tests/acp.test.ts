import { describe, expect, it } from "vitest";
import { acpChat } from "../src/transport/acp.js";

class FakeSocket {
  static instances: FakeSocket[] = [];
  url: string;
  sent: string[] = [];
  onopen: (() => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onmessage: ((ev: { data: string }) => void) | null = null;
  closed = false;
  constructor(url: string) {
    this.url = url;
    FakeSocket.instances.push(this);
  }
  send(data: string) {
    this.sent.push(data);
  }
  close() {
    this.closed = true;
  }
  open() {
    this.onopen?.();
  }
  message(data: unknown) {
    this.onmessage?.({ data: JSON.stringify(data) });
  }
}

const tick = () => new Promise((r) => setTimeout(r, 0));
const sent = (socket: FakeSocket) => socket.sent.map((s) => JSON.parse(s) as Record<string, unknown>);

describe("acpChat", () => {
  it("initializes, loads the session, and forwards updates", async () => {
    FakeSocket.instances = [];
    const chat = acpChat({
      url: "ws://runtime/v1/acp",
      sessionId: "s1",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
    });
    const updates: unknown[] = [];
    const statuses: string[] = [];
    chat.source({ onUpdate: (u) => updates.push(u), onStatus: (s) => statuses.push(s) });

    const socket = FakeSocket.instances[0]!;
    socket.open();
    await tick();

    const messages = sent(socket);
    expect(messages[0]!.method).toBe("initialize");
    expect(messages[0]!.params).toMatchObject({ protocolVersion: 1 });

    socket.message({ jsonrpc: "2.0", id: 1, result: { protocolVersion: 1 } });
    await tick();
    expect(sent(socket)[1]!.method).toBe("session/load");
    expect(sent(socket)[1]!.params).toMatchObject({ sessionId: "s1" });

    socket.message({ jsonrpc: "2.0", id: 2, result: {} });
    await tick();
    expect(statuses).toContain("open");

    socket.message({
      jsonrpc: "2.0",
      method: "session/update",
      params: { update: { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "hi" } } },
    });
    expect(updates).toHaveLength(1);
    expect(updates[0]).toMatchObject({ sessionUpdate: "agent_message_chunk" });
  });

  it("sends prompts and cancels", async () => {
    FakeSocket.instances = [];
    const chat = acpChat({
      url: "ws://runtime/v1/acp",
      sessionId: "s1",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
    });
    chat.source({ onUpdate: () => {}, onStatus: () => {} });
    const socket = FakeSocket.instances[0]!;
    socket.open();
    await tick();
    socket.message({ jsonrpc: "2.0", id: 1, result: { protocolVersion: 1 } });
    await tick();
    socket.message({ jsonrpc: "2.0", id: 2, result: {} });
    await tick();

    const promptPromise = chat.prompt("hello");
    await tick();
    const prompt = sent(socket).find((m) => m.method === "session/prompt")!;
    expect(prompt.params).toMatchObject({ sessionId: "s1", prompt: [{ type: "text", text: "hello" }] });
    const promptId = prompt.id as number;
    socket.message({ jsonrpc: "2.0", id: promptId, result: { stopReason: "end_turn" } });
    await expect(promptPromise).resolves.toEqual({ stopReason: "end_turn" });

    await chat.cancel();
    expect(sent(socket).some((m) => m.method === "session/cancel")).toBe(true);
  });

  it("surfaces the turn id from the prompt response", async () => {
    FakeSocket.instances = [];
    const chat = acpChat({
      url: "ws://runtime/v1/acp",
      sessionId: "s1",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
    });
    chat.source({ onUpdate: () => {}, onStatus: () => {} });
    const socket = FakeSocket.instances[0]!;
    socket.open();
    await tick();
    socket.message({ jsonrpc: "2.0", id: 1, result: { protocolVersion: 1 } });
    await tick();
    socket.message({ jsonrpc: "2.0", id: 2, result: {} });
    await tick();

    const promptPromise = chat.prompt("hello");
    await tick();
    const prompt = sent(socket).find((m) => m.method === "session/prompt")!;
    socket.message({
      jsonrpc: "2.0",
      id: prompt.id as number,
      result: { stopReason: "end_turn", _meta: { turnId: "t1" } },
    });
    await expect(promptPromise).resolves.toEqual({
      stopReason: "end_turn",
      turnId: "t1",
    });
  });

  it("auto-answers permission requests", async () => {
    FakeSocket.instances = [];
    const chat = acpChat({
      url: "ws://runtime/v1/acp",
      sessionId: "s1",
      WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
    });
    chat.source({ onUpdate: () => {}, onStatus: () => {} });
    const socket = FakeSocket.instances[0]!;
    socket.message({
      jsonrpc: "2.0",
      id: 99,
      method: "session/request_permission",
      params: { options: [{ optionId: "yes", kind: "allow_once" }] },
    });
    const reply = sent(socket).find((m) => m.id === 99)!;
    expect(reply.result).toMatchObject({ outcome: { outcome: "selected", optionId: "yes" } });
  });
});

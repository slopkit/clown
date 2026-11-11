import { describe, expect, it } from "vitest";
import type { Attachment } from "../src/v2/types.js";
import {
  applyUpdate,
  applyUpdates,
  createSessionState,
  enqueuePrompt,
  flushQueue,
  makePrompt,
  parseToolCall,
  removeQueued,
  startPrompt,
  type SessionState,
} from "../src/v2/session.js";

const attachment: Attachment = {
  id: "a1",
  kind: "element",
  label: "button",
  selector: "main > button",
  html: "<button>Go</button>",
  w: 80,
  h: 32,
};

function add(
  state: SessionState,
  text: string,
): { state: SessionState; id: string } {
  const base = makePrompt(state, text, []);
  return { state: startPrompt(base.state, base.prompt), id: base.prompt.id };
}

describe("session queue", () => {
  it("starts a running turn from a prompt", () => {
    const { state } = add(createSessionState(), "hello");
    expect(state.turns).toHaveLength(1);
    expect(state.turns[0].text).toBe("hello");
    expect(state.turns[0].state).toBe("running");
  });

  it("queues prompts and restores text plus attachments on removal", () => {
    let { state } = add(createSessionState(), "first");
    const queued = makePrompt(state, "second", [attachment]);
    state = enqueuePrompt(queued.state, queued.prompt);
    expect(state.queue).toHaveLength(1);

    const removed = removeQueued(state, 0);
    expect(removed.state.queue).toHaveLength(0);
    expect(removed.restored?.text).toBe("second");
    expect(removed.restored?.attachments).toHaveLength(1);
  });

  it("flushes the queue into a single joined prompt", () => {
    let state = createSessionState();
    const first = makePrompt(state, "one", []);
    state = enqueuePrompt(first.state, first.prompt);
    const second = makePrompt(state, "two", [attachment]);
    state = enqueuePrompt(second.state, second.prompt);

    const flushed = flushQueue(state);
    expect(flushed.prompt?.text).toBe("one\ntwo");
    expect(flushed.prompt?.attachments).toHaveLength(1);
    expect(flushed.state.queue).toHaveLength(0);
    expect(flushed.state.turns).toHaveLength(1);
    expect(flushed.state.turns[0].state).toBe("running");
  });
});

describe("acp update mapping", () => {
  it("merges consecutive assistant chunks into one entry", () => {
    let { state } = add(createSessionState(), "hi");
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "one " },
    });
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "two" },
    });
    expect(state.turns[0].entries).toHaveLength(1);
    expect(state.turns[0].entries[0]).toMatchObject({
      kind: "assistant",
      text: "one two",
    });
  });

  it("routes updates to a turn by _meta.turnId", () => {
    let { state } = add(createSessionState(), "first");
    const second = add(state, "second");
    state = second.state;
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "second answer" },
      _meta: { turnId: second.id },
    });
    expect(state.turns[1].entries[0]).toMatchObject({
      kind: "assistant",
      text: "second answer",
    });
    expect(state.turns[0].entries).toHaveLength(0);
  });

  it("patches a tool call across tool_call and tool_call_update", () => {
    let { state } = add(createSessionState(), "run");
    state = applyUpdate(state, {
      sessionUpdate: "tool_call",
      toolCallId: "t1",
      name: "bash",
      title: "bun test",
      status: "in_progress",
    });
    state = applyUpdate(state, {
      sessionUpdate: "tool_call_update",
      toolCallId: "t1",
      status: "completed",
      content: [{ type: "text", text: "5 pass" }],
    });
    const entry = state.turns[0].entries[0];
    expect(entry.kind).toBe("tool");
    if (entry.kind === "tool") {
      expect(entry.tool.status).toBe("done");
      expect(entry.tool.output).toBe("5 pass");
    }
  });

  it("maps a plan update to a checklist", () => {
    let { state } = add(createSessionState(), "plan");
    state = applyUpdate(state, {
      sessionUpdate: "plan",
      entries: [
        { content: "step one", status: "completed" },
        { content: "step two", status: "in_progress" },
        { content: "step three", status: "pending" },
      ],
    });
    const entry = state.turns[0].entries[0];
    expect(entry.kind).toBe("plan");
    if (entry.kind === "plan") {
      expect(entry.steps.map((step) => step.s)).toEqual([
        "done",
        "active",
        "todo",
      ]);
    }
  });

  it("ignores user echoes and rig extension notifications", () => {
    const { state } = add(createSessionState(), "hi");
    const afterUser = applyUpdate(state, {
      sessionUpdate: "user_message_chunk",
      content: { type: "text", text: "hi" },
    });
    expect(afterUser.turns[0].entries).toHaveLength(0);
    const afterRig = applyUpdate(afterUser, {
      sessionUpdate: "_rig/git_status",
      git: [{ path: "a.ts", status: "modified" }],
    });
    expect(afterRig.turns[0].entries).toHaveLength(0);
  });

  it("applies an array of updates in order", () => {
    const { state } = add(createSessionState(), "hi");
    const next = applyUpdates(state, [
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "a" } },
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "b" } },
    ]);
    expect(next.turns[0].entries[0]).toMatchObject({ text: "ab" });
  });

  it("maps an error chunk to an error entry with the chunk text", () => {
    let { state } = add(createSessionState(), "run");
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "provider exploded" },
      _meta: { error: true },
    });
    expect(state.turns[0].entries).toHaveLength(1);
    expect(state.turns[0].entries[0]).toMatchObject({
      kind: "error",
      text: "provider exploded",
    });
  });

  it("treats a string error marker as the marker, not the message", () => {
    let { state } = add(createSessionState(), "run");
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "rate limited" },
      _meta: { error: "429" },
    });
    expect(state.turns[0].entries[0]).toMatchObject({
      kind: "error",
      text: "rate limited",
    });
  });

  it("keeps a plain agent_message_chunk as an assistant entry", () => {
    let { state } = add(createSessionState(), "run");
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "all good" },
      _meta: { turnId: "t1" },
    });
    expect(state.turns[0].entries[0]).toMatchObject({
      kind: "assistant",
      text: "all good",
    });
  });

  it("does not merge an error entry into a preceding assistant entry", () => {
    let { state } = add(createSessionState(), "run");
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "partial answer" },
    });
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "provider exploded" },
      _meta: { error: true },
    });
    expect(state.turns[0].entries.map((entry) => entry.kind)).toEqual([
      "assistant",
      "error",
    ]);
  });
});

describe("tool call parsing", () => {
  it("reads an ACP diff content block", () => {
    const call = parseToolCall(
      {
        toolCallId: "t9",
        name: "edit",
        status: "completed",
        content: [
          { type: "diff", path: "src/a.ts", oldText: "old", newText: "new" },
        ],
      },
      "fallback",
    );
    expect(call.diff).toEqual({ path: "src/a.ts", oldText: "old", newText: "new" });
    expect(call.status).toBe("done");
  });

  it("falls back to kind when no name is present", () => {
    const call = parseToolCall({ kind: "read", status: "in_progress" }, "x");
    expect(call.name).toBe("read");
    expect(call.kind).toBe("read");
  });

  it("synthesizes a diff from an edit tool's raw input", () => {
    const call = parseToolCall(
      {
        toolCallId: "t1",
        name: "Edit",
        kind: "edit",
        status: "completed",
        rawInput: { file_path: "src/a.ts", old_string: "old", new_string: "new" },
      },
      "fallback",
    );
    expect(call.diff).toEqual({
      path: "src/a.ts",
      oldText: "old",
      newText: "new",
    });
  });

  it("synthesizes an add-only diff from a write tool's content", () => {
    const call = parseToolCall(
      { name: "write", rawInput: { filePath: "src/new.ts", content: "hello" } },
      "fallback",
    );
    expect(call.diff).toEqual({
      path: "src/new.ts",
      oldText: "",
      newText: "hello",
    });
  });

  it("does not synthesize a diff for unrelated tools", () => {
    const call = parseToolCall(
      { name: "bash", rawInput: { path: "src/a.ts", content: "echo" } },
      "fallback",
    );
    expect(call.diff).toBeUndefined();
  });
});

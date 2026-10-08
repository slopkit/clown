import { describe, expect, it } from "vitest";
import { appendPart, sessionPartFromAcp, mergeParts, userPromptNav } from "../src/model/index.js";

describe("model", () => {
  it("maps text chunks and merges consecutive assistant text", () => {
    const parts = [
      sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "hi" } }),
      sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "he" } }),
      sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "llo" } }),
    ];
    const items = mergeParts(parts);
    expect(items.map((i) => i.kind)).toEqual(["user", "assistant"]);
    expect(items[1].text).toBe("hello");
  });

  it("merges tool call and update by id", () => {
    const parts = [
      sessionPartFromAcp({ sessionUpdate: "tool_call", toolCallId: "t1", title: "Read", status: "in_progress" }),
      sessionPartFromAcp({ sessionUpdate: "tool_call_update", toolCallId: "t1", status: "completed", content: "done" }),
    ];
    const items = mergeParts(parts);
    expect(items).toHaveLength(1);
    expect(items[0].tool?.name).toBe("Read");
    expect(items[0].tool?.state).toBe("output-available");
    expect(items[0].tool?.output).toBe("done");
  });

  it("appends incrementally, collapsing text and patching a tool by id", () => {
    let items = mergeParts([
      sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "hi" } }),
    ]);
    items = appendPart(items, sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "he" } }));
    items = appendPart(items, sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "llo" } }));
    expect(items.map((i) => i.kind)).toEqual(["user", "assistant"]);
    expect(items[1].text).toBe("hello");

    items = appendPart(items, sessionPartFromAcp({ sessionUpdate: "tool_call", toolCallId: "t1", title: "Read", status: "in_progress" }));
    items = appendPart(items, sessionPartFromAcp({ sessionUpdate: "tool_call_update", toolCallId: "t1", status: "completed", content: "done" }));
    const tool = items.find((i) => i.kind === "tool");
    expect(items).toHaveLength(3);
    expect(tool?.tool?.name).toBe("Read");
    expect(tool?.tool?.state).toBe("output-available");
    expect(tool?.tool?.output).toBe("done");
  });

  it("maps an error-marked chunk to an error part, not assistant text", () => {
    const part = sessionPartFromAcp({
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "The agent requires a model." },
      _meta: { error: true },
    });
    expect(part).toEqual({ kind: "error", text: "The agent requires a model." });

    // An error part never collapses into adjacent assistant text.
    let items = appendPart([], sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "hi" } }));
    items = appendPart(items, part);
    expect(items.map((i) => i.kind)).toEqual(["assistant", "error"]);
    expect(items[1].text).toBe("The agent requires a model.");
  });

  it("builds prompt navigation from user items", () => {
    const items = mergeParts([sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "fix the header" } })]);
    expect(userPromptNav(items)).toEqual([{ id: "prompt-0", preview: "fix the header" }]);
  });
});

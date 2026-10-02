import { describe, expect, it } from "vitest";
import { sessionPartFromAcp, mergeParts, userPromptNav } from "../src/model/index.js";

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

  it("builds prompt navigation from user items", () => {
    const items = mergeParts([sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "fix the header" } })]);
    expect(userPromptNav(items)).toEqual([{ id: "prompt-0", preview: "fix the header" }]);
  });
});

import { describe, expect, it } from "vitest";
import "../src/v2/builtins.tsx";
import {
  groupEntries,
  registerTool,
  resolveRenderer,
  toolRenderers,
  unregisterTool,
} from "../src/v2/registry.ts";
import type { ChatEntry, ToolCall } from "../src/v2/types.ts";

function tool(name: string, id = name): ChatEntry {
  const call: ToolCall = { id, name, status: "done" };
  return { kind: "tool", id: `tool-${id}`, tool: call };
}

describe("tool registry", () => {
  it("registers the built-in renderers", () => {
    const names = toolRenderers().map((entry) => entry.name);
    expect(names).toContain("edit");
    expect(names).toContain("read");
    expect(names).toContain("bash");
    expect(names).toContain("plan");
  });

  it("resolves by tool name then falls back to kind", () => {
    const byName = resolveRenderer({ id: "x", name: "edit", status: "done" });
    expect(byName?.name).toBe("edit");
    const byKind = resolveRenderer({
      id: "y",
      name: "unknown-thing",
      kind: "bash",
      status: "running",
    });
    expect(byKind?.name).toBe("bash");
  });

  it("supports custom renderers through registerTool", () => {
    const Single = () => null;
    registerTool("custom-tool", { single: Single });
    expect(
      resolveRenderer({ id: "z", name: "custom-tool", status: "done" })?.name,
    ).toBe("custom-tool");
    unregisterTool("custom-tool");
    expect(
      resolveRenderer({ id: "z", name: "custom-tool", status: "done" }),
    ).toBeUndefined();
  });
});

describe("entry grouping", () => {
  it("collapses consecutive same-name tool calls", () => {
    const groups = groupEntries([
      tool("read", "1"),
      tool("read", "2"),
      tool("read", "3"),
      { kind: "assistant", id: "a", text: "done" },
    ]);
    expect(groups).toHaveLength(2);
    expect(groups[0]).toMatchObject({ type: "tools", name: "read" });
    if (groups[0].type === "tools") {
      expect(groups[0].tools).toHaveLength(3);
    }
    expect(groups[1].type).toBe("entry");
  });

  it("keeps different tool names in separate groups", () => {
    const groups = groupEntries([tool("read", "1"), tool("bash", "2")]);
    expect(groups).toHaveLength(2);
    expect(groups.map((group) => (group.type === "tools" ? group.name : ""))).toEqual([
      "read",
      "bash",
    ]);
  });
});

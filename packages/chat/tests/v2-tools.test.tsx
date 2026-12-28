import { act } from "react";
import { describe, expect, it } from "vitest";
import "../src/elements/chat.tsx";

type ChatElement = HTMLElement & {
  appendUpdate: (update: unknown) => void;
};

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

function mount(): ChatElement {
  const el = document.createElement("slopkit-chat") as ChatElement;
  act(() => {
    document.body.appendChild(el);
  });
  return el;
}

function output(text: string) {
  return {
    sessionUpdate: "tool_call_update",
    status: "completed",
    content: [{ type: "content", content: { type: "text", text } }],
  };
}

function text(root: ParentNode, selector: string): string[] {
  return Array.from(root.querySelectorAll(selector)).map(
    (node) => node.textContent?.trim() ?? "",
  );
}

function click(node: Element | null) {
  expect(node).toBeTruthy();
  act(() => {
    (node as HTMLElement).click();
  });
}

describe("tool rows", () => {
  it("shows the skill name for an activate_skill call", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "s1",
        title: "Activate Skill",
        status: "completed",
        rawInput: { name: "unslop" },
      });
    });
    const root = el.shadowRoot!;
    expect(text(root, ".tool-name")).toEqual(["skill"]);
    expect(text(root, ".tool-target")).toEqual(["unslop"]);
    act(() => el.remove());
  });

  it("shows a colored +/- summary on an edit", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "e1",
        title: "edit",
        status: "completed",
        rawInput: {
          file_path: "src/a.ts",
          old_string: "one\ntwo",
          new_string: "one\nthree",
        },
      });
    });
    const root = el.shadowRoot!;
    expect(text(root, ".tool-stat")).toEqual(["+1 −1"]);
    act(() => el.remove());
  });

  it("shows a Flue bash title once and keeps the command", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "f1",
        title: "bash",
        status: "in_progress",
        rawInput: { command: "ls -la /home" },
      });
      el.appendUpdate({ ...output("drwxr-xr-x"), toolCallId: "f1" });
    });
    const root = el.shadowRoot!;
    expect(text(root, ".tool-name")).toEqual(["bash"]);
    expect(text(root, ".tool-target")).toEqual(["ls -la /home"]);
    click(root.querySelector(".tool-head"));
    expect(root.querySelector(".out")?.textContent).toBe("drwxr-xr-x");
    act(() => el.remove());
  });

  it("keeps a collapsed command on one line and wraps it at operators when open", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "w1",
        title: "bash",
        status: "in_progress",
        rawInput: { command: "cd /work && git status; git log -3" },
      });
      el.appendUpdate({ ...output("clean"), toolCallId: "w1" });
    });
    const root = el.shadowRoot!;
    const target = () => root.querySelector(".tool-target")!;
    expect(target().querySelectorAll("wbr")).toHaveLength(0);
    click(root.querySelector(".tool-head"));
    expect(target().querySelectorAll("wbr").length).toBeGreaterThan(0);
    expect(target().textContent).toBe("cd /work && git status; git log -3");
    act(() => el.remove());
  });

  it("shows an OpenCode command title once, labelled by its kind", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "o1",
        title: "ls -la /home",
        kind: "execute",
        status: "completed",
        rawInput: { command: "ls -la /home" },
      });
    });
    const root = el.shadowRoot!;
    expect(text(root, ".tool-name")).toEqual(["bash"]);
    expect(text(root, ".tool-target")).toEqual(["ls -la /home"]);
    act(() => el.remove());
  });

  it("groups repeated bash calls under one header and expands the output", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "g1",
        title: "bash",
        status: "in_progress",
        rawInput: { command: "ls -la /home" },
      });
      el.appendUpdate({ ...output("one"), toolCallId: "g1" });
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "g2",
        title: "bash",
        status: "in_progress",
        rawInput: { command: "ls -la /tmp" },
      });
      el.appendUpdate({ ...output("two"), toolCallId: "g2" });
    });
    const root = el.shadowRoot!;
    const group = root.querySelector(".tool-multi");
    expect(group).toBeTruthy();
    expect(text(group!, ":scope > .tool-row .tool-head .tool-name")).toEqual(["bash"]);
    expect(text(group!, ":scope > .tool-row .tool-head .tool-target")).toEqual(["2 calls"]);
    expect(text(group!, ".multi-body .tool-name")).toEqual(["bash", "bash"]);
    expect(text(group!, ".multi-body .tool-target")).toEqual([
      "ls -la /home",
      "ls -la /tmp",
    ]);

    click(group!.querySelector(":scope > .tool-row .tool-head"));
    expect(group!.querySelector(".multi-body")).toBeNull();
    click(group!.querySelector(":scope > .tool-row .tool-head"));
    expect(group!.querySelectorAll(".multi-body .tool")).toHaveLength(2);

    const rows = group!.querySelectorAll(".multi-body .tool-head");
    click(rows[0]);
    expect(group!.querySelector(".multi-body .out")?.textContent).toBe("one");
    act(() => el.remove());
  });

  it("marks a failed command and shows its error output", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "e1",
        title: "bash",
        status: "failed",
        rawInput: { command: "false" },
        error: "command exited with code 2",
      });
    });
    const root = el.shadowRoot!;
    expect(root.querySelector(".tool")?.getAttribute("data-state")).toBe("error");
    expect(text(root, ".tool-badge")).toEqual(["exit 2"]);
    click(root.querySelector(".tool-head"));
    expect(root.querySelector(".out")?.textContent).toBe(
      "command exited with code 2",
    );
    act(() => el.remove());
  });

  it("marks a completed call whose exit code is nonzero", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "n1",
        name: "bash",
        status: "completed",
        rawInput: { command: "false" },
        rawOutput: { metadata: { exit: 1 } },
        content: [{ type: "content", content: { type: "text", text: "boom" } }],
      });
    });
    const root = el.shadowRoot!;
    expect(root.querySelector(".tool")?.getAttribute("data-state")).toBe("error");
    expect(text(root, ".tool-badge")).toEqual(["exit 1"]);
    act(() => el.remove());
  });

  it("leaves a zero exit code as a normal row", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "z1",
        name: "bash",
        status: "completed",
        rawInput: { command: "true" },
        rawOutput: { metadata: { exit: 0 } },
        content: [{ type: "content", content: { type: "text", text: "ok" } }],
      });
    });
    const root = el.shadowRoot!;
    expect(root.querySelector(".tool")?.getAttribute("data-state")).toBe("done");
    expect(root.querySelector(".tool-badge")).toBeNull();
    act(() => el.remove());
  });
});

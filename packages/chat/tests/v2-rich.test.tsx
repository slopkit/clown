import { act } from "react";
import { waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "../src/elements/chat.tsx";
import type { AcpChatLike } from "../src/v2/ChatV2.tsx";
import type { ChatSource } from "../src/transport/source.ts";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

type ChatElement = HTMLElement & {
  connect: (input?: ChatSource | AcpChatLike) => void;
  setItems: (items: unknown[]) => void;
  appendUpdate: (update: unknown) => void;
};

function mount(): ChatElement {
  const el = document.createElement("slopkit-chat") as ChatElement;
  act(() => {
    document.body.appendChild(el);
  });
  return el;
}

function streaming(source: ChatSource): ChatElement {
  const el = mount();
  act(() => {
    el.connect(source);
  });
  return el;
}

describe("v2 rich message rendering", () => {
  it("renders assistant markdown in the transcript", async () => {
    const el = streaming((handlers) => {
      handlers.onStatus("open");
      handlers.onUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "**bold** and `code`" },
      });
      return () => {};
    });
    await waitFor(() =>
      expect(el.shadowRoot!.querySelector(".md.assistant strong")?.textContent).toBe(
        "bold",
      ),
    );
    expect(el.shadowRoot!.querySelector(".md.assistant code")?.textContent).toBe(
      "code",
    );
    act(() => el.remove());
  });

  it("renders user markdown in the transcript", async () => {
    const el = mount();
    act(() => {
      el.setItems([{ key: "u1", kind: "user", text: "## Heading" }]);
    });
    await waitFor(() =>
      expect(el.shadowRoot!.querySelector(".md.user h2")?.textContent).toBe(
        "Heading",
      ),
    );
    act(() => el.remove());
  });

  it("shows the command for a bash tool call", async () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "b1",
        name: "bash",
        kind: "execute",
        title: "Run the tests",
        status: "in_progress",
        rawInput: { command: "bun test" },
      });
    });
    await waitFor(() => {
      const target = el.shadowRoot!.querySelector(".tool-target");
      expect(target?.textContent).toBe("bun test");
    });
    act(() => el.remove());
  });

  it("renders a diff tool for an edit call built from raw input", async () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "e1",
        name: "Edit",
        kind: "edit",
        status: "completed",
        rawInput: { file_path: "src/a.ts", old_string: "old", new_string: "new" },
      });
    });
    await waitFor(() =>
      expect(el.shadowRoot!.querySelector(".tool-head")).toBeTruthy(),
    );
    // The diff makes the row expandable and points at the changed file.
    expect(el.shadowRoot!.querySelector(".tool-head")!.hasAttribute("disabled")).toBe(
      false,
    );
    expect(el.shadowRoot!.querySelector(".tool-name")?.textContent).toBe("edit");
    expect(el.shadowRoot!.querySelector(".tool-target")?.textContent).toBe(
      "src/a.ts",
    );
    act(() => el.remove());
  });
});

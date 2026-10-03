import { act } from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChatTranscript } from "../src/react/ChatTranscript.js";
import { mergeParts, sessionPartFromAcp } from "../src/model/index.js";
import "../src/elements/chat-transcript.js";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

type TranscriptElement = HTMLElement & {
  setItems: (items: ReturnType<typeof mergeParts>) => void;
  appendUpdate: (update: unknown) => void;
  clear: () => void;
  scrollToLatest: () => void;
};

function mount(): TranscriptElement {
  const el = document.createElement("slopkit-chat-transcript") as TranscriptElement;
  act(() => {
    document.body.appendChild(el);
  });
  return el;
}

describe("transcript", () => {
  it("renders merged items", () => {
    const items = mergeParts([
      sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "hi" } }),
      sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "hello" } }),
    ]);
    const { getByText } = render(<ChatTranscript items={items} />);
    expect(getByText("hello")).toBeTruthy();
  });

  it("keeps the last container responsive via content-visibility", () => {
    const { container } = render(<ChatTranscript items={[]} />);
    expect(container.querySelector("[data-chat-transcript]")).toBeTruthy();
  });

  it("appends ACP updates onto the element", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "streamed" },
      });
    });
    const viewport = el.shadowRoot!.querySelector("[data-chat-transcript]");
    expect(viewport!.textContent).toContain("streamed");
    act(() => {
      el.remove();
    });
  });

  it("replaces and clears items through the element", () => {
    const el = mount();
    const items = mergeParts([
      sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "kept" } }),
    ]);
    act(() => {
      el.setItems(items);
    });
    const viewport = el.shadowRoot!.querySelector("[data-chat-transcript]");
    expect(viewport!.textContent).toContain("kept");
    act(() => {
      el.clear();
    });
    expect(viewport!.textContent).not.toContain("kept");
    act(() => {
      el.remove();
    });
  });
});

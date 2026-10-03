import { act, createRef } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Chat, type ChatHandle } from "../src/react/Chat.js";
import type { ChatSource } from "../src/transport/index.js";
import "../src/elements/chat.js";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

describe("chat orchestrator", () => {
  it("renders a composer by default", () => {
    const { getByText } = render(<Chat source={undefined as never} />);
    expect(getByText(/send/i)).toBeTruthy();
  });

  it("connects a source and streams into the transcript", async () => {
    const ref = createRef<ChatHandle>();
    const { getByText } = render(<Chat ref={ref} />);

    const source: ChatSource = (handlers) => {
      handlers.onStatus("open");
      handlers.onUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "streamed" },
      });
      return () => {};
    };

    act(() => {
      ref.current?.connect(source);
    });

    await waitFor(() => expect(getByText("streamed")).toBeTruthy());
    expect(getByText("Connected")).toBeTruthy();
  });

  it("forwards composer submissions to onPrompt", () => {
    const onPrompt = vi.fn();
    const { getByRole } = render(<Chat onPrompt={onPrompt} />);
    const textarea = getByRole("textbox", { name: /message/i });

    fireEvent.change(textarea, { target: { value: "hello" } });
    fireEvent.click(getByRole("button", { name: /send/i }));

    expect(onPrompt).toHaveBeenCalledWith("hello");
  });

  it("exposes connect on the slopkit-chat element", async () => {
    type ChatElement = HTMLElement & { connect: (source?: ChatSource) => void };
    const element = document.createElement("slopkit-chat") as ChatElement;
    act(() => {
      document.body.appendChild(element);
    });

    const source: ChatSource = (handlers) => {
      handlers.onStatus("open");
      handlers.onUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "from-element" },
      });
      return () => {};
    };

    act(() => {
      element.connect(source);
    });

    await waitFor(() =>
      expect(element.shadowRoot!.textContent).toContain("from-element"),
    );

    act(() => {
      element.remove();
    });
  });
});

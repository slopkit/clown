import { act, createRef } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Chat, type ChatHandle } from "../src/react/Chat.js";
import type { ChatItem } from "../src/model/types.js";
import type {
  ChatSource,
  ChatSourceHandlers,
} from "../src/transport/index.js";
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

  it("retries the handle-connected source after an error without clobbering it", () => {
    const ref = createRef<ChatHandle>();
    const { getByRole, getByText } = render(<Chat ref={ref} />);

    let handlers: ChatSourceHandlers | undefined;
    const subscribe = vi.fn((h: ChatSourceHandlers) => {
      handlers = h;
      h.onStatus("open");
      return () => {};
    });

    act(() => {
      ref.current?.connect(subscribe);
    });
    expect(subscribe).toHaveBeenCalledTimes(1);

    act(() => {
      handlers?.onStatus("error");
    });
    fireEvent.click(getByRole("button", { name: /retry/i }));

    expect(subscribe).toHaveBeenCalledTimes(2);
    expect(getByText("Connected")).toBeTruthy();
  });

  it("retries a source supplied only through the element connect method", () => {
    type ChatElement = HTMLElement & { connect: (source?: ChatSource) => void };
    const element = document.createElement("slopkit-chat") as ChatElement;
    act(() => {
      document.body.appendChild(element);
    });

    let handlers: ChatSourceHandlers | undefined;
    const subscribe = vi.fn((h: ChatSourceHandlers) => {
      handlers = h;
      h.onStatus("open");
      return () => {};
    });

    act(() => {
      element.connect(subscribe);
    });
    expect(subscribe).toHaveBeenCalledTimes(1);

    act(() => {
      handlers?.onStatus("error");
    });

    const retry = [...element.shadowRoot!.querySelectorAll("button")].find(
      (button) => /retry/i.test(button.textContent ?? ""),
    );
    expect(retry).toBeTruthy();

    act(() => {
      retry!.click();
    });

    expect(subscribe).toHaveBeenCalledTimes(2);
    expect(element.shadowRoot!.textContent).toContain("Connected");

    act(() => {
      element.remove();
    });
  });

  it("applies decoded ChatItem[] updates", async () => {
    const ref = createRef<ChatHandle>();
    const { getAllByText } = render(<Chat ref={ref} />);

    const batch: ChatItem[] = [
      { key: "batch-user", kind: "user", text: "batched user" },
      { key: "batch-assistant", kind: "assistant", text: "batched answer" },
    ];
    const source: ChatSource = (handlers) => {
      handlers.onUpdate(batch);
      return () => {};
    };

    act(() => {
      ref.current?.connect(source);
    });

    await waitFor(() => expect(getAllByText("batched user").length).toBeGreaterThan(0));
    expect(getAllByText("batched answer").length).toBeGreaterThan(0);
  });

  it("maps an array of raw ACP updates through the decoder", async () => {
    const ref = createRef<ChatHandle>();
    const { getByText } = render(<Chat ref={ref} />);

    const source: ChatSource = (handlers) => {
      handlers.onUpdate([
        { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "one" } },
        { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "two" } },
      ]);
      return () => {};
    };

    act(() => {
      ref.current?.connect(source);
    });

    await waitFor(() => expect(getByText("onetwo")).toBeTruthy());
  });

  it("forwards setItems, appendUpdate, and clear on the element", async () => {
    type ChatElement = HTMLElement & {
      setItems: (items: ChatItem[]) => void;
      appendUpdate: (update: unknown) => void;
      clear: () => void;
    };
    const element = document.createElement("slopkit-chat") as ChatElement;
    act(() => {
      document.body.appendChild(element);
    });

    act(() => {
      element.setItems([{ key: "seeded", kind: "assistant", text: "seeded" }]);
    });
    await waitFor(() =>
      expect(element.shadowRoot!.textContent).toContain("seeded"),
    );

    act(() => {
      element.appendUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: " more" },
      });
    });
    await waitFor(() =>
      expect(element.shadowRoot!.textContent).toContain("seeded more"),
    );

    act(() => {
      element.clear();
    });
    await waitFor(() =>
      expect(element.shadowRoot!.textContent).not.toContain("seeded"),
    );

    act(() => {
      element.remove();
    });
  });

  it("disposes the source when the source prop becomes undefined", () => {
    const dispose = vi.fn();
    const source: ChatSource = (handlers) => {
      handlers.onStatus("open");
      return dispose;
    };
    const { rerender } = render(<Chat source={source} />);
    expect(dispose).not.toHaveBeenCalled();

    rerender(<Chat source={undefined} />);
    expect(dispose).toHaveBeenCalledTimes(1);
  });
});

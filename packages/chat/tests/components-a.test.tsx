import { act } from "react";
import { render, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatMessage } from "../src/react/ChatMessage.tsx";
import { ChatCode } from "../src/react/ChatCode.tsx";
import "../src/elements/chat-message.tsx";
import "../src/elements/chat-code.tsx";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

describe("message + code", () => {
  it("renders a role class and fires copy", () => {
    const onCopy = vi.fn();
    const { getByText, getByRole } = render(<ChatMessage role="assistant" text="hi" onCopy={onCopy} />);
    expect(getByText("hi").className).toContain("assistant");
    fireEvent.click(getByRole("button", { name: /copy/i }));
    expect(onCopy).toHaveBeenCalledWith("hi");
  });

  it("renders code lines when asked", () => {
    const { container } = render(<ChatCode code={"a\nb"} showLineNumbers />);
    expect(container.textContent).toContain("a");
    const gutter = container.querySelector("span[aria-hidden='true']");
    expect(gutter!.textContent).toBe("1\n2");
    expect(gutter!.className).toContain("whitespace-pre");
  });

  it("bridges the message copy event out of the custom element", () => {
    type BridgeElement = HTMLElement & {
      setProps: (patch: Record<string, unknown>) => void;
    };
    const el = document.createElement("slopkit-chat-message") as BridgeElement;
    act(() => {
      document.body.appendChild(el);
    });
    act(() => {
      el.setProps({ role: "assistant", text: "hi" });
    });

    const seen = vi.fn();
    el.addEventListener("copy", (event) => {
      const detail = (event as unknown as CustomEvent<{ text: string }>).detail;
      seen(detail.text, event.bubbles, event.composed);
    });
    const button = el.shadowRoot!.querySelector("button")!;
    act(() => {
      button.click();
    });
    expect(seen).toHaveBeenCalledWith("hi", true, true);

    act(() => {
      el.remove();
    });
  });

  it("bridges the code copy event out of the custom element", () => {
    type BridgeElement = HTMLElement & {
      setProps: (patch: Record<string, unknown>) => void;
    };
    const el = document.createElement("slopkit-chat-code") as BridgeElement;
    act(() => {
      document.body.appendChild(el);
    });
    act(() => {
      el.setProps({ code: "a\nb" });
    });

    const seen = vi.fn();
    el.addEventListener("copy", (event) => {
      const detail = (event as unknown as CustomEvent<{ text: string }>).detail;
      seen(detail.text, event.bubbles, event.composed);
    });
    const button = el.shadowRoot!.querySelector("button")!;
    act(() => {
      button.click();
    });
    expect(seen).toHaveBeenCalledWith("a\nb", true, true);

    act(() => {
      el.remove();
    });
  });
});

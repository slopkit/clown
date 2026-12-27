import { act } from "react";
import { render, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatReasoning } from "../src/react/ChatReasoning.tsx";
import { ChatTool } from "../src/react/ChatTool.tsx";
import { ChatStatus } from "../src/react/ChatStatus.tsx";
import "../src/elements/chat-reasoning.tsx";
import "../src/elements/chat-tool.tsx";
import "../src/elements/chat-status.tsx";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

describe("reasoning + tool", () => {
  it("toggles a disclosure", () => {
    const { getByRole } = render(<ChatReasoning text="thinking" />);
    const button = getByRole("button");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
  });

  it("shows tool state and fires toggle", () => {
    const onToggle = vi.fn();
    const { getByRole } = render(<ChatTool name="Read" state="output-available" output="ok" onToggle={onToggle} />);
    fireEvent.click(getByRole("button"));
    expect(onToggle).toHaveBeenCalled();
  });
});

describe("status", () => {
  it("maps state to a label and fires retry on error", () => {
    const onRetry = vi.fn();
    const { getByText, getByRole } = render(
      <ChatStatus state="error" onRetry={onRetry} />,
    );
    expect(getByText("Error")).toBeTruthy();
    fireEvent.click(getByRole("button", { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("allows overriding the label", () => {
    const { getByText } = render(<ChatStatus state="connecting" label="Warming up" />);
    expect(getByText("Warming up")).toBeTruthy();
  });
});

describe("element bridges", () => {
  it("bridges tool toggle out of the custom element", () => {
    type BridgeElement = HTMLElement & {
      setProps: (patch: Record<string, unknown>) => void;
    };
    const el = document.createElement("slopkit-chat-tool") as BridgeElement;
    act(() => {
      document.body.appendChild(el);
    });
    act(() => {
      el.setProps({ name: "Read", state: "output-available", output: "ok" });
    });

    const seen = vi.fn();
    el.addEventListener("toggle", (event) => {
      seen(event.bubbles, event.composed);
    });
    const button = el.shadowRoot!.querySelector("button")!;
    act(() => {
      button.click();
    });
    expect(seen).toHaveBeenCalledWith(true, true);

    act(() => {
      el.remove();
    });
  });

  it("bridges retry out of the custom element", () => {
    type BridgeElement = HTMLElement & {
      setProps: (patch: Record<string, unknown>) => void;
    };
    const el = document.createElement("slopkit-chat-status") as BridgeElement;
    act(() => {
      document.body.appendChild(el);
    });
    act(() => {
      el.setProps({ state: "error" });
    });

    const seen = vi.fn();
    el.addEventListener("retry", (event) => {
      seen(event.bubbles, event.composed);
    });
    const button = el.shadowRoot!.querySelector("button")!;
    act(() => {
      button.click();
    });
    expect(seen).toHaveBeenCalledWith(true, true);

    act(() => {
      el.remove();
    });
  });
});

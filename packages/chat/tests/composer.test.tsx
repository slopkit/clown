import { act } from "react";
import { render, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatComposer } from "../src/react/ChatComposer.tsx";
import { ChatPromptNav } from "../src/react/ChatPromptNav.tsx";
import "../src/elements/chat-composer.tsx";
import "../src/elements/chat-prompt-nav.tsx";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

describe("composer", () => {
  it("submits on button and clears", () => {
    const onSubmit = vi.fn();
    const { getByRole } = render(<ChatComposer onSubmit={onSubmit} />);
    const input = getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: "fix it" } });
    fireEvent.click(getByRole("button", { name: /send/i }));
    expect(onSubmit).toHaveBeenCalledWith("fix it");
    expect(input.value).toBe("");
  });

  it("submits on ctrl+enter and stops via the stop button when running", () => {
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    const { getByRole } = render(
      <ChatComposer onSubmit={onSubmit} onStop={onStop} running />,
    );
    const input = getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: "go" } });
    fireEvent.keyDown(input, { key: "Enter", ctrlKey: true });
    expect(onSubmit).toHaveBeenCalledWith("go");
    fireEvent.click(getByRole("button", { name: /stop/i }));
    expect(onStop).toHaveBeenCalled();
  });

  it("submits on meta+enter and ignores blank input", () => {
    const onSubmit = vi.fn();
    const { getByRole } = render(<ChatComposer onSubmit={onSubmit} />);
    const input = getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.keyDown(input, { key: "Enter", metaKey: true });
    fireEvent.click(getByRole("button", { name: /send/i }));
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "  " } });
    fireEvent.keyDown(input, { key: "Enter", metaKey: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "trim me" } });
    fireEvent.keyDown(input, { key: "Enter", metaKey: true });
    expect(onSubmit).toHaveBeenCalledWith("trim me");
  });

  it("stops on escape when running", () => {
    const onStop = vi.fn();
    const { getByRole } = render(<ChatComposer onStop={onStop} running />);
    fireEvent.keyDown(getByRole("textbox"), { key: "Escape" });
    expect(onStop).toHaveBeenCalled();
  });

  it("blocks sending when disabled", () => {
    const onSubmit = vi.fn();
    const { getByRole } = render(
      <ChatComposer onSubmit={onSubmit} disabled value="locked" />,
    );
    fireEvent.change(getByRole("textbox"), { target: { value: "locked" } });
    fireEvent.click(getByRole("button", { name: /send/i }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("disables send when read-only", () => {
    const { getByRole } = render(<ChatComposer readOnly value="locked" />);
    const send = getByRole("button", { name: /send/i }) as HTMLButtonElement;
    expect(send.disabled).toBe(true);
  });

  it("blocks keyboard submission when disabled", () => {
    const onSubmit = vi.fn();
    const { getByRole } = render(
      <ChatComposer onSubmit={onSubmit} disabled value="locked" />,
    );
    const input = getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value: "locked" } });
    fireEvent.keyDown(input, { key: "Enter", ctrlKey: true });
    fireEvent.keyDown(input, { key: "Enter", metaKey: true });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("prompt navigation", () => {
  const prompts = [
    { id: "a", preview: "First prompt" },
    { id: "b", preview: "Second prompt" },
    { id: "c", preview: "Third prompt" },
    { id: "d", preview: "Fourth prompt" },
  ];

  it("fires the navigate callback for the clicked prompt", () => {
    const onNavigate = vi.fn();
    const { getByRole } = render(
      <ChatPromptNav prompts={prompts} onNavigate={onNavigate} />,
    );
    fireEvent.click(getByRole("button", { name: "Second prompt" }));
    expect(onNavigate).toHaveBeenCalledWith("b");
  });

  it("moves focus with arrow keys and marks aria-current", () => {
    const { getByRole } = render(<ChatPromptNav prompts={prompts} />);
    const list = getByRole("list");
    const buttons = getByRole("list").querySelectorAll("button");

    fireEvent.keyDown(list, { key: "ArrowDown" });
    expect(document.activeElement).toBe(buttons[1]);
    expect(buttons[1].getAttribute("aria-current")).toBe("true");

    fireEvent.keyDown(list, { key: "ArrowUp" });
    expect(document.activeElement).toBe(buttons[0]);

    fireEvent.keyDown(list, { key: "End" });
    expect(document.activeElement).toBe(buttons[3]);

    fireEvent.keyDown(list, { key: "Home" });
    expect(document.activeElement).toBe(buttons[0]);
  });

  it("moves relative to the clicked prompt", () => {
    const { getByRole } = render(<ChatPromptNav prompts={prompts} />);
    const list = getByRole("list");
    const buttons = list.querySelectorAll("button");

    fireEvent.click(buttons[2]);
    fireEvent.keyDown(list, { key: "ArrowDown" });
    expect(document.activeElement).toBe(buttons[3]);
    expect(buttons[3].getAttribute("aria-current")).toBe("true");
  });

  it("moves relative to the focused prompt", () => {
    const { getByRole } = render(<ChatPromptNav prompts={prompts} />);
    const list = getByRole("list");
    const buttons = list.querySelectorAll("button");

    act(() => {
      buttons[2].focus();
    });
    fireEvent.keyDown(list, { key: "ArrowDown" });
    expect(document.activeElement).toBe(buttons[3]);
    expect(buttons[3].getAttribute("aria-current")).toBe("true");
  });

  it("clamps the active index when prompts shrink", () => {
    const { getByRole, rerender } = render(<ChatPromptNav prompts={prompts} />);
    const buttons = getByRole("list").querySelectorAll("button");

    fireEvent.click(buttons[3]);
    expect(() => {
      rerender(<ChatPromptNav prompts={[prompts[0]]} />);
    }).not.toThrow();

    const remaining = getByRole("list").querySelectorAll("button");
    expect(remaining.length).toBe(1);
    expect(remaining[0].getAttribute("aria-current")).toBe("true");
  });
});

describe("composer element", () => {
  type BridgeElement = HTMLElement & {
    setProps: (patch: Record<string, unknown>) => void;
  };

  it("bridges prompt-submit and stop events", () => {
    const el = document.createElement("slopkit-chat-composer") as BridgeElement;
    act(() => {
      document.body.appendChild(el);
    });

    const submit = vi.fn();
    const stop = vi.fn();
    el.addEventListener("prompt-submit", (event) => {
      submit((event as unknown as CustomEvent<{ text: string }>).detail.text);
    });
    el.addEventListener("stop", () => stop());

    const input = el.shadowRoot!.querySelector("textarea")!;
    act(() => {
      fireEvent.change(input, { target: { value: "hi" } });
    });
    act(() => {
      fireEvent.click(el.shadowRoot!.querySelector("button")!);
    });
    expect(submit).toHaveBeenCalledWith("hi");

    act(() => {
      el.setProps({ running: true });
    });
    const stopButton = [...el.shadowRoot!.querySelectorAll("button")].find(
      (button) => /stop/i.test(button.textContent ?? ""),
    )!;
    act(() => {
      stopButton.click();
    });
    expect(stop).toHaveBeenCalled();

    act(() => {
      el.remove();
    });
  });
});

describe("prompt nav element", () => {
  type BridgeElement = HTMLElement & {
    setProps: (patch: Record<string, unknown>) => void;
  };

  it("bridges navigate with detail.id", () => {
    const el = document.createElement(
      "slopkit-chat-prompt-nav",
    ) as BridgeElement;
    act(() => {
      document.body.appendChild(el);
    });

    const navigate = vi.fn();
    el.addEventListener("navigate", (event) => {
      navigate((event as unknown as CustomEvent<{ id: string }>).detail.id);
    });

    act(() => {
      el.setProps({ prompts: [{ id: "x", preview: "Jump" }] });
    });
    const button = el.shadowRoot!.querySelector("button")!;
    act(() => {
      button.click();
    });
    expect(navigate).toHaveBeenCalledWith("x");

    act(() => {
      el.remove();
    });
  });
});

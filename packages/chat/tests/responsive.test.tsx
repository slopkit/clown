import { act } from "react";
import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ChatItem } from "../src/model/types.ts";
import { Chat } from "../src/react/Chat.tsx";
import { ChatCode } from "../src/react/ChatCode.tsx";
import { ChatTool } from "../src/react/ChatTool.tsx";
import { ChatTranscript } from "../src/react/ChatTranscript.tsx";
import css from "../src/styles/chat.css?inline";
import "../src/elements/chat.tsx";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

class MockResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

const scope = globalThis as {
  ResizeObserver?: typeof ResizeObserver;
};
const originalResizeObserver = scope.ResizeObserver;

beforeEach(() => {
  scope.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
});

afterEach(() => {
  if (originalResizeObserver) scope.ResizeObserver = originalResizeObserver;
  else delete scope.ResizeObserver;
});

const items: ChatItem[] = [
  { key: "text-0", kind: "user", text: "a narrow prompt ".repeat(20) },
  { key: "text-1", kind: "assistant", text: "an answer that must wrap ".repeat(40) },
];

function viewport(container: HTMLElement): HTMLElement {
  return container.querySelector<HTMLElement>("[data-chat-transcript]")!;
}

describe("responsive transcript", () => {
  it("uses container-query styling inside a narrow container", () => {
    const { container } = render(
      <div style={{ width: "320px" }}>
        <ChatTranscript items={items} />
      </div>,
    );
    const element = viewport(container);
    expect(element.className).toContain("@container");
    expect(element.className).toContain("overflow-y-auto");
    expect(element.className).toContain("overflow-x-hidden");
    expect(element.className).toContain("w-full");
    expect(element.getAttribute("data-density")).toBe("comfortable");
  });

  it("contains horizontal overflow at the transcript root", () => {
    const { container } = render(
      <div style={{ width: "320px" }}>
        <ChatTranscript items={items} />
      </div>,
    );
    const element = viewport(container);
    expect(element.className).toContain("min-w-0");
    expect(element.className).toContain("overflow-x-hidden");
    expect(element.className).toContain("w-full");
    expect(element.style.width).toBe("");
  });

  it("keeps code blocks in their own horizontal scroller", () => {
    const { container } = render(
      <ChatCode code={"const veryLongIdentifierName = 1;".repeat(12)} />,
    );
    const pre = container.querySelector<HTMLElement>("pre");
    expect(pre).toBeTruthy();
    expect(pre!.className).toContain("overflow-x-auto");
  });

  it("keeps tool input and output in their own horizontal scrollers", () => {
    const { container } = render(
      <ChatTool
        name="Read"
        state="output-available"
        input={{ path: "/a".repeat(120) }}
        output={"result ".repeat(120)}
      />,
    );
    const pres = [...container.querySelectorAll<HTMLElement>("pre")];
    expect(pres.length).toBe(2);
    for (const pre of pres) {
      expect(pre.className).toContain("overflow-x-auto");
    }
  });

  it("renders list items with content-visibility containment", () => {
    const { container } = render(<ChatTranscript items={items} />);
    const item = viewport(container).querySelector<HTMLElement>(
      "[data-chat-transcript-item]",
    );
    expect(item).toBeTruthy();
    expect(item!.className).toContain("[content-visibility:auto]");
  });

  it("reflects the forced compact density through a data attribute", () => {
    const { container } = render(
      <div style={{ width: "320px" }}>
        <ChatTranscript items={items} density="compact" />
      </div>,
    );
    expect(viewport(container).getAttribute("data-density")).toBe("compact");
    expect(viewport(container).className).toContain("@container");
  });

  it("ships compact density rules that target the transcript", () => {
    const { container } = render(
      <div style={{ width: "320px" }}>
        <ChatTranscript items={items} density="compact" />
      </div>,
    );
    expect(viewport(container).getAttribute("data-density")).toBe("compact");
    expect(css).toMatch(/\[data-density=["']?compact["']?\]/);
    expect(css).toContain("data-chat-transcript-list");
    expect(css).toContain("data-chat-transcript-item");
  });

  it("reflects the density attribute on the chat element", () => {
    const element = document.createElement("slopkit-chat");
    element.setAttribute("density", "compact");
    act(() => {
      document.body.appendChild(element);
    });
    const transcript = element.shadowRoot!.querySelector<HTMLElement>(
      "[data-chat-transcript]",
    );
    expect(transcript!.getAttribute("data-density")).toBe("compact");
    act(() => {
      element.remove();
    });
  });

  it("keeps the orchestrator prompt rail reachable at narrow widths", () => {
    const { container } = render(
      <div style={{ width: "320px" }}>
        <Chat items={items} />
      </div>,
    );
    const root = container.querySelector<HTMLElement>("[data-chat]");
    expect(root!.className).toContain("@container");
    const rail = container.querySelector<HTMLElement>("[data-chat-prompt-rail]");
    expect(rail).toBeTruthy();
    expect(rail!.className.split(/\s+/)).not.toContain("hidden");
    expect(rail!.className).toContain("@[40rem]:w-44");
    expect(css).toContain("data-chat-prompt-rail");
  });
});

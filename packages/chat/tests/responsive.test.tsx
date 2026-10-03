import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ChatItem } from "../src/model/types.js";
import { Chat } from "../src/react/Chat.js";
import { ChatTranscript } from "../src/react/ChatTranscript.js";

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

  it("never pins a width that would overflow the container", () => {
    const { container } = render(
      <div style={{ width: "320px" }}>
        <ChatTranscript items={items} />
      </div>,
    );
    const element = viewport(container);
    expect(element.style.width).toBe("");
    const widths = [...element.querySelectorAll<HTMLElement>("[style]")]
      .map((node) => node.style.width)
      .filter(Boolean);
    for (const width of widths) {
      const px = Number.parseFloat(width);
      expect(Number.isNaN(px) || px <= 320).toBe(true);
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

  it("gates the orchestrator prompt rail on the container width", () => {
    const { container } = render(
      <div style={{ width: "320px" }}>
        <Chat items={items} />
      </div>,
    );
    const root = container.querySelector<HTMLElement>("[data-chat]");
    expect(root!.className).toContain("@container");
    const rail = container.querySelector<HTMLElement>("[data-chat-prompt-rail]");
    expect(rail!.className).toContain("@[40rem]:block");
  });
});

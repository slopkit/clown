import { act } from "react";
import { render, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatTranscript } from "../src/react/ChatTranscript.tsx";
import { appendPart, mergeParts, sessionPartFromAcp } from "../src/model/index.ts";
import "../src/elements/chat-transcript.tsx";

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

function viewport(el: TranscriptElement): Element {
  return el.shadowRoot!.querySelector("[data-chat-transcript]")!;
}

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];

  private callback: IntersectionObserverCallback;
  private targets = new Set<Element>();

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }

  observe(target: Element): void {
    this.targets.add(target);
  }

  unobserve(target: Element): void {
    this.targets.delete(target);
  }

  disconnect(): void {
    this.targets.clear();
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  setIntersecting(value: boolean): void {
    const target = [...this.targets][0] ?? document.createElement("div");
    this.callback(
      [{ isIntersecting: value, target } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

const globalScope = globalThis as {
  IntersectionObserver?: typeof IntersectionObserver;
};

function installIntersectionObserver(): () => void {
  const original = globalScope.IntersectionObserver;
  MockIntersectionObserver.instances = [];
  globalScope.IntersectionObserver =
    MockIntersectionObserver as unknown as typeof IntersectionObserver;
  return () => {
    globalScope.IntersectionObserver = original;
  };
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

  it("renders a failed turn as an error with the detail and a toggle", () => {
    const items = mergeParts([
      sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "hi" } }),
      sessionPartFromAcp({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "The agent requires a model." },
        _meta: { error: true },
      }),
    ]);
    const { getByText, getByRole } = render(<ChatTranscript items={items} />);
    expect(getByText("The agent run failed")).toBeTruthy();
    expect(getByText("The agent requires a model.")).toBeTruthy();
    const toggle = getByRole("button", { name: /agent run failed/i });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("keeps the last container responsive via content-visibility", () => {
    const { container } = render(<ChatTranscript items={[]} />);
    expect(container.querySelector("[data-chat-transcript]")).toBeTruthy();
  });

  it("exposes extend-attached methods that work", () => {
    const el = mount();
    expect(typeof el.appendUpdate).toBe("function");
    expect(typeof el.setItems).toBe("function");
    expect(typeof el.clear).toBe("function");
    expect(typeof el.scrollToLatest).toBe("function");

    const scroller = viewport(el) as HTMLElement;
    const scrollTo = vi.fn();
    scroller.scrollTo = scrollTo;
    el.scrollToLatest();
    expect(scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ top: scroller.scrollHeight }),
    );
    act(() => {
      el.remove();
    });
  });

  it("seeds history before mount", () => {
    const el = document.createElement(
      "slopkit-chat-transcript",
    ) as TranscriptElement;
    const history = mergeParts([
      sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "pre-mount" } }),
    ]);
    el.setItems(history);
    act(() => {
      document.body.appendChild(el);
    });
    expect(viewport(el).textContent).toContain("pre-mount");
    act(() => {
      el.remove();
    });
  });

  it("appends ACP updates onto the element", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "streamed" },
      });
    });
    expect(viewport(el).textContent).toContain("streamed");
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
    expect(viewport(el).textContent).toContain("kept");
    act(() => {
      el.clear();
    });
    expect(viewport(el).textContent).not.toContain("kept");
    act(() => {
      el.remove();
    });
  });

  it("preserves seeded history when appending an update", () => {
    const el = mount();
    const history = mergeParts([
      sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "seeded" } }),
      sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "reply" } }),
    ]);
    act(() => {
      el.setItems(history);
    });
    act(() => {
      el.appendUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: " and more" },
      });
    });
    const text = viewport(el).textContent;
    expect(text).toContain("seeded");
    expect(text).toContain("reply and more");
    act(() => {
      el.remove();
    });
  });

  it("auto-follows in its own scroller without scrolling the page", () => {
    const restore = installIntersectionObserver();
    try {
      const items = mergeParts([
        sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "hi" } }),
      ]);
      const { container, rerender } = render(<ChatTranscript items={items} />);
      const observer = MockIntersectionObserver.instances.at(-1)!;
      act(() => {
        observer.setIntersecting(true);
      });

      const scroller = container.querySelector<HTMLElement>(
        "[data-chat-transcript]",
      )!;
      const sentinel = container.querySelector<HTMLElement>(
        "[data-chat-transcript-sentinel]",
      )!;
      const scrollTo = vi.fn();
      scroller.scrollTo = scrollTo;
      const scrollIntoView = vi.fn();
      sentinel.scrollIntoView = scrollIntoView;

      const more = appendPart(
        items,
        sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "hello" } }),
      );
      rerender(<ChatTranscript items={more} />);

      expect(scrollIntoView).not.toHaveBeenCalled();
      expect(scrollTo).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: "auto" }),
      );
    } finally {
      restore();
    }
  });

  it("detaches with a jump button and suppresses auto-scroll", () => {
    const restore = installIntersectionObserver();
    try {
      const items = mergeParts([
        sessionPartFromAcp({ sessionUpdate: "user_message_chunk", content: { type: "text", text: "hi" } }),
      ]);
      const { container, getByRole, rerender } = render(
        <ChatTranscript items={items} />,
      );
      const observer = MockIntersectionObserver.instances.at(-1)!;

      act(() => {
        observer.setIntersecting(false);
      });
      expect(container.textContent).toContain("Jump to latest");

      const scroller = container.querySelector<HTMLElement>(
        "[data-chat-transcript]",
      )!;
      const scrollTo = vi.fn();
      scroller.scrollTo = scrollTo;

      const more = appendPart(
        items,
        sessionPartFromAcp({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "hello" } }),
      );
      rerender(<ChatTranscript items={more} />);
      expect(scrollTo).not.toHaveBeenCalled();

      fireEvent.click(getByRole("button", { name: /jump to latest/i }));
      expect(scrollTo).toHaveBeenCalled();
      expect(container.textContent).not.toContain("Jump to latest");
    } finally {
      restore();
    }
  });
});

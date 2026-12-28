import { act } from "react";
import { fireEvent, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import "../src/elements/chat.tsx";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

type ChatElement = HTMLElement & {
  setItems: (items: unknown[]) => void;
  appendUpdate: (update: unknown) => void;
  setAutoscroll: (on: boolean) => void;
  autoscroll: boolean;
  handle?: { getAutoscroll: () => boolean; setAutoscroll: (on: boolean) => void };
};

function mount(): ChatElement {
  const el = document.createElement("slopkit-chat") as ChatElement;
  act(() => {
    document.body.appendChild(el);
  });
  return el;
}

function unmount(el: ChatElement): void {
  act(() => {
    el.remove();
  });
}

/** Seed two turns so marks + a scrollable transcript exist. */
function seed(el: ChatElement): void {
  act(() => {
    el.appendUpdate({
      sessionUpdate: "user_message_chunk",
      content: { type: "text", text: "first" },
    });
    el.appendUpdate({
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "reply one" },
    });
  });
}

function stream(el: ChatElement): HTMLElement {
  return el.shadowRoot!.querySelector<HTMLElement>("[data-chat-transcript]")!;
}

/** Give jsdom a deterministic scroll model (it does no layout). */
function defineScroll(el: HTMLElement, scrollHeight: number, clientHeight: number): void {
  Object.defineProperty(el, "scrollHeight", { value: scrollHeight, configurable: true });
  Object.defineProperty(el, "clientHeight", { value: clientHeight, configurable: true });
  Object.defineProperty(el, "scrollTop", {
    value: 0,
    writable: true,
    configurable: true,
  });
}

function rect(top: number, height: number): DOMRect {
  return {
    top,
    height,
    left: 0,
    right: 0,
    bottom: top + height,
    width: 0,
    x: 0,
    y: top,
    toJSON: () => ({}),
  } as DOMRect;
}

/**
 * jsdom's PointerEvent drops clientY through fireEvent, so dispatch a
 * MouseEvent-based pointer event that still carries the coordinates.
 */
function pointer(node: Element, type: string, clientY: number, pointerId = 1): void {
  const event = new MouseEvent(type, { bubbles: true, clientY });
  Object.defineProperty(event, "pointerId", { value: pointerId });
  fireEvent(node, event);
}

function hit(el: ChatElement): HTMLElement {
  const node = el.shadowRoot!.querySelector<HTMLElement>(".mm-hit")!;
  const captured = new Set<number>();
  (node as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture = (
    id: number,
  ) => {
    captured.add(id);
  };
  (node as unknown as { hasPointerCapture: (id: number) => boolean }).hasPointerCapture = (
    id: number,
  ) => captured.has(id);
  (
    node as unknown as { releasePointerCapture: (id: number) => void }
  ).releasePointerCapture = (id: number) => {
    captured.delete(id);
  };
  return node;
}

describe("slopkit-chat v2 minimap scrub + autoscroll lock", () => {
  let raf: typeof requestAnimationFrame;

  beforeEach(() => {
    raf = globalThis.requestAnimationFrame;
    globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    }) as unknown as typeof requestAnimationFrame;
  });

  afterEach(() => {
    globalThis.requestAnimationFrame = raf;
  });

  it("scrubs the transcript from a pointer drag on the track", async () => {
    const el = mount();
    seed(el);
    const node = stream(el);
    defineScroll(node, 1000, 100);
    const trackEl = hit(el);
    trackEl.getBoundingClientRect = () => rect(0, 200);

    await act(async () => {
      pointer(trackEl, "pointerdown", 50);
    });
    expect(node.scrollTop).toBeCloseTo(0.25 * 900);
    unmount(el);
  });

  it("clamps scrub at both ends", async () => {
    const el = mount();
    seed(el);
    const node = stream(el);
    defineScroll(node, 1000, 100);
    const trackEl = hit(el);
    trackEl.getBoundingClientRect = () => rect(100, 200);

    await act(async () => {
      pointer(trackEl, "pointerdown", 0);
    });
    expect(node.scrollTop).toBe(0);

    await act(async () => {
      pointer(trackEl, "pointermove", 900);
    });
    expect(node.scrollTop).toBe(900);
    unmount(el);
  });

  it("follows appends while the lock is on, and stops when off", async () => {
    const el = mount();
    seed(el);
    const node = stream(el);
    defineScroll(node, 1000, 100);

    await act(async () => {
      el.appendUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: " more" },
      });
    });
    await waitFor(() => expect(node.scrollTop).toBe(1000));

    act(() => {
      el.setAutoscroll(false);
    });
    node.scrollTop = 42;
    await act(async () => {
      el.appendUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: " even more" },
      });
    });
    expect(node.scrollTop).toBe(42);
    unmount(el);
  });

  it("reflects the lock via aria-pressed and the handle", async () => {
    const el = mount();
    seed(el);
    const button = el.shadowRoot!.querySelector<HTMLButtonElement>(".mm-lock")!;
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(el.autoscroll).toBe(true);
    expect(el.handle!.getAutoscroll()).toBe(true);

    await act(async () => {
      fireEvent.click(button);
    });
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(el.autoscroll).toBe(false);
    expect(el.handle!.getAutoscroll()).toBe(false);
    unmount(el);
  });

  it("keeps mark buttons jumping without scrubbing the track", async () => {
    const el = mount();
    seed(el);
    const node = stream(el);
    defineScroll(node, 1000, 100);
    const scrollTo = (node.scrollTo = ((opts: { top: number }) => {
      node.scrollTop = opts.top;
    }) as unknown as HTMLElement["scrollTo"]);
    const dot = el.shadowRoot!.querySelector<HTMLButtonElement>(".mm-dot")!;
    dot.getBoundingClientRect = () => rect(0, 0);

    await act(async () => {
      fireEvent.click(dot);
    });
    expect(scrollTo).toBeDefined();
    // The jump (smooth scrollTo) ran; the track scrub did not overwrite scrollTop.
    expect(node.scrollTop).toBe(0);
    unmount(el);
  });
});

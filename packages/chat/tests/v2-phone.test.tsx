import { act } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import "../src/elements/chat.js";
import css from "../src/v2/styles.css?inline";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

/**
 * jsdom has neither layout (every rect is 0) nor ResizeObserver. Report a
 * settable width for the rect the element measures, and hand the observer a
 * callback so a resize can be driven by hand.
 */
type ObserverCallback = (entries: ResizeObserverEntry[]) => void;

const observed = {
  width: 0,
};

class MockResizeObserver {
  private callback: ObserverCallback;
  readonly targets = new Set<Element>();

  constructor(callback: ObserverCallback) {
    this.callback = callback;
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

  /** Fire the observer as the browser would once the box resizes. */
  trigger(width: number): void {
    const entry = {
      contentRect: { width } as DOMRectReadOnly,
    } as ResizeObserverEntry;
    this.callback([entry]);
  }
}

const observerInstances: MockResizeObserver[] = [];
let OriginalResizeObserver: typeof ResizeObserver | undefined;
let originalRect: typeof Element.prototype.getBoundingClientRect;

/**
 * Drive every observer watching the element root (the transcript's own
 * observer is ignored). The root observer is the one that owns `data-vk-phone`.
 */
async function resize(width: number): Promise<void> {
  observed.width = width;
  const rootObservers = observerInstances.filter((observer) =>
    [...observer.targets].some((target) =>
      target instanceof Element && target.classList.contains("sk-chat"),
    ),
  );
  const targets = rootObservers.length > 0 ? rootObservers : observerInstances;
  if (targets.length > 0) {
    await act(async () => {
      for (const observer of targets) observer.trigger(width);
    });
  }
}

beforeEach(() => {
  observed.width = 0;
  observerInstances.length = 0;
  OriginalResizeObserver = (
    globalThis as { ResizeObserver?: typeof ResizeObserver }
  ).ResizeObserver;
  const scope = globalThis as { ResizeObserver?: unknown };
  scope.ResizeObserver = class extends MockResizeObserver {
    constructor(callback: ObserverCallback) {
      super(callback);
      observerInstances.push(this);
    }
  } as unknown as typeof ResizeObserver;

  // Any node the element measures reports the current width — jsdom has no
  // layout, and patching the prototype (not a single node) covers `.sk-chat`
  // as React mounts it.
  originalRect = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function rect(): DOMRect {
    return {
      width: observed.width,
      height: 800,
      top: 0,
      left: 0,
      right: observed.width,
      bottom: 800,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect;
  };
});

afterEach(() => {
  const scope = globalThis as { ResizeObserver?: unknown };
  if (OriginalResizeObserver) scope.ResizeObserver = OriginalResizeObserver;
  else delete scope.ResizeObserver;
  Element.prototype.getBoundingClientRect = originalRect;
  document.documentElement.style.removeProperty("--vk-breakpoint-sm");
});

type ChatElement = HTMLElement & {
  setLayout: (side: string) => void;
};

function mount(width: number): ChatElement {
  observed.width = width;
  const el = document.createElement("slopkit-chat") as ChatElement;
  act(() => {
    document.body.appendChild(el);
  });
  return el;
}

function root(el: HTMLElement): HTMLElement {
  const node = el.shadowRoot!.querySelector<HTMLElement>(".sk-chat");
  expect(node).toBeTruthy();
  return node!;
}

function unmount(el: HTMLElement): void {
  act(() => {
    el.remove();
  });
}

describe("slopkit-chat v2 phone layout", () => {
  it("sets data-vk-phone on the root below the sm breakpoint", () => {
    const el = mount(390);
    expect(root(el).hasAttribute("data-vk-phone")).toBe(true);
    unmount(el);
  });

  it("does not set data-vk-phone on a desktop-width stage", () => {
    const el = mount(900);
    expect(root(el).hasAttribute("data-vk-phone")).toBe(false);
    unmount(el);
  });

  it("honours the --vk-breakpoint-sm token when it is set", () => {
    document.documentElement.style.setProperty("--vk-breakpoint-sm", "1024px");
    const el = mount(900);
    expect(root(el).hasAttribute("data-vk-phone")).toBe(true);
    unmount(el);
  });

  it("falls back to 640px when the token is unreadable", () => {
    document.documentElement.style.setProperty("--vk-breakpoint-sm", "");
    const narrow = mount(600);
    expect(root(narrow).hasAttribute("data-vk-phone")).toBe(true);
    unmount(narrow);
    const wide = mount(700);
    expect(root(wide).hasAttribute("data-vk-phone")).toBe(false);
    unmount(wide);
  });

  it("toggles the phone attribute when the element is resized", async () => {
    const el = mount(900);
    expect(root(el).hasAttribute("data-vk-phone")).toBe(false);
    await resize(390);
    expect(root(el).hasAttribute("data-vk-phone")).toBe(true);
    await resize(900);
    expect(root(el).hasAttribute("data-vk-phone")).toBe(false);
    unmount(el);
  });

  it("ships a phone block that hides the minimap marks", () => {
    expect(css).toMatch(
      /\[data-vk-phone\][\s\S]*\.mm-dot\s*\{[^}]*display:\s*none/,
    );
  });

  it("ships 44px minimum hit sizes for the phone controls", () => {
    expect(css).toMatch(
      /\[data-vk-phone\][\s\S]*\.mm-dot[\s\S]*?min-width:\s*44px[\s\S]*?min-height:\s*44px/,
    );
    expect(css).toMatch(
      /\[data-vk-phone\][\s\S]*\.composer-tools button[\s\S]*?min-width:\s*44px[\s\S]*?min-height:\s*44px/,
    );
  });

  it("declares no fixed width in the phone block beyond the rail", () => {
    // Any `width:` declaration (not `min-`/`max-`) in a `data-vk-phone` rule
    // would be a fixed layout width; the rail stays the only hard number.
    const phoneRules = css.match(/\.[^{}]*\[data-vk-phone\][^{}]*\{[^}]*\}/g) ?? [];
    expect(phoneRules.length).toBeGreaterThan(0);
    const block = phoneRules.join("\n");
    const widths = [...block.matchAll(/(?<![-\w])width:\s*([^;]+);/g)].map(
      (match) => match[1].trim(),
    );
    for (const value of widths) {
      expect(value).toMatch(/^(100%|auto|0)$/);
    }
  });

  it("keeps the composer a non-flexing child so it stays pinned", () => {
    // The transcript flexes; the composer does not, so it cannot be pushed off
    // the bottom of a short phone stage.
    expect(css).toMatch(/\.chat-grid\s*\{[^}]*flex:\s*1/);
    expect(css).toMatch(/\.composer-wrap[^{]*\{[^}]*flex:\s*none/);
  });
});

import { act } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import "../src/elements/chat.tsx";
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

type CssRule = { selectors: string[]; body: string };

/**
 * Rule blocks whose selector mentions `[data-vk-phone]`. Selector text has no
 * `{`/`}`, so the match is per block; comments carrying the attribute are
 * stripped first so prose cannot satisfy an assertion.
 */
function phoneBlocks(): { rules: CssRule[]; text: string } {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules: CssRule[] = [];
  for (const match of clean.matchAll(/([^{}]*\[data-vk-phone\][^{}]*)\{([^}]*)\}/g)) {
    rules.push({
      selectors: match[1]
        .split(",")
        .map((selector) => selector.trim())
        .filter(Boolean),
      body: match[2],
    });
  }
  return { rules, text: rules.map((rule) => rule.body).join("\n") };
}

/** The value of a declaration in a rule body, or undefined when absent. */
function declaration(body: string, property: string): string | undefined {
  const match = body.match(
    new RegExp(`(?<![-\\w])${property}\\s*:\\s*([^;]+);`),
  );
  return match ? match[1].trim() : undefined;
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

  it("ships a standalone rail rule that hides the minimap marks", () => {
    const { rules } = phoneBlocks();
    const rail = rules.find(
      (rule) =>
        /\.mm-dot\s*$/.test(rule.selectors.join(",").trim()) &&
        rule.selectors.join(",").includes("data-vk-phone"),
    );
    expect(rail, "a .mm-dot phone rule").toBeTruthy();
    expect(declaration(rail!.body, "display")).toBe("none");
    // A marks-free rail has nothing to tap, so the hidden mark must not carry a
    // 44px hit box — that would be dead width in the rail.
    expect(declaration(rail!.body, "min-width")).toBeUndefined();
    expect(declaration(rail!.body, "min-height")).toBeUndefined();
  });

  it("gives the visible phone controls a 44px short side", () => {
    const { rules } = phoneBlocks();
    const hitBox = rules.find((rule) =>
      declaration(rule.body, "min-width") === "44px",
    );
    expect(hitBox, "a 44px minimum rule").toBeTruthy();
    expect(declaration(hitBox!.body, "min-height")).toBe("44px");
    const selectors = hitBox!.selectors.join(",");
    expect(selectors).toContain(".composer-tools button");
    // The hidden mark is excluded: nothing to press on a marks-free rail.
    const selectorsUnder44 = hitBox!.selectors.filter((s) => s.includes(".mm-dot"));
    expect(selectorsUnder44).toHaveLength(0);
  });

  it("contains width at the columns so a wide code block cannot overflow", () => {
    const { rules } = phoneBlocks();
    const streamRules = rules.filter((rule) =>
      rule.selectors.some((selector) => /\.stream\s*$/.test(selector)),
    );
    expect(streamRules.length, ".stream phone rules").toBeGreaterThan(0);
    const overflow = streamRules
      .map((rule) => declaration(rule.body, "overflow-x"))
      .filter((value): value is string => value !== undefined);
    expect(overflow).toContain("hidden");
    const shrink = rules.filter(
      (rule) => declaration(rule.body, "min-width") === "0",
    );
    expect(shrink.length).toBeGreaterThan(0);
  });

  it("declares no fixed width in the phone block beyond the rail", () => {
    // Any `width:` declaration (not `min-`/`max-`) in a phone rule would be a
    // fixed layout width. Anchor the value so a stray `width: 44px;` inside a
    // rule fails even though it sits next to other declarations.
    const { rules } = phoneBlocks();
    // Guard the guard: the extractor has to find the rules, or the loop below
    // would pass vacuously after a rename or a deleted block.
    expect(rules.length).toBeGreaterThanOrEqual(4);
    const phoneCss = rules.map((rule) => rule.body).join("\n");
    for (const match of phoneCss.matchAll(/(?<![-\w])width:\s*([^;\s}]+)\s*;/g)) {
      expect(match[1]).toMatch(/^(100%|auto|0)$/);
    }
    // The rail's own column is the only hard number, and it lives on `.chat-grid`
    // outside this block (24px) — unchanged by the phone pass.
    expect(css).toMatch(
      /\.chat-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*24px/,
    );
  });

  it("keeps the composer a non-flexing child so it stays pinned", () => {
    // The transcript flexes; the composer does not, so it cannot be pushed off
    // the bottom of a short phone stage.
    expect(css).toMatch(/\.chat-grid\s*\{[^}]*flex:\s*1/);
    expect(css).toMatch(/\.composer-wrap[^{]*\{[^}]*flex:\s*none/);
  });
});

import { act } from "react";
import { fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../src/elements/chat.tsx";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

type ChatElement = HTMLElement & {
  setLayout: (side: string) => void;
  appendUpdate: (update: unknown) => void;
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

/** Seed one user turn and one agent turn so the rail has a mark to hover. */
function seed(el: ChatElement): void {
  act(() => {
    el.appendUpdate({
      sessionUpdate: "user_message_chunk",
      content: { type: "text", text: "first message" },
    });
    el.appendUpdate({
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "the reply" },
    });
  });
}

async function shape(el: ChatElement, side: string): Promise<HTMLElement> {
  act(() => {
    el.setLayout(side);
  });
  await waitFor(() =>
    expect(el.shadowRoot!.querySelector(`.sk-chat[data-side="${side}"]`)).toBeTruthy(),
  );
  return el.shadowRoot!.querySelector<HTMLElement>(".sk-chat")!;
}

/** jsdom's PointerEvent drops coordinates through fireEvent, so build one. */
function pointer(node: Element | Window, type: string, clientX: number): void {
  fireEvent(node, new MouseEvent(type, { bubbles: true, clientX }));
}

function layoutBox(el: ChatElement, cls: string): HTMLElement {
  return el.shadowRoot!.querySelector<HTMLElement>(`.layout.${cls}`)!;
}

function paneWidth(box: HTMLElement): number {
  return Number.parseFloat(box.style.getPropertyValue("--panew"));
}

describe("slopkit-chat v2 layout shapes", () => {
  type ShapeSpec = {
    side: "none" | "left" | "right";
    strip: string;
    items: number;
    splitters: number;
    /** Where this shape places the title, the strip, and the toggle. */
    checkPlacement: (root: HTMLElement) => void;
  };

  const shapes: ShapeSpec[] = [
    {
      side: "none",
      strip: ".topbar .tabs-bar .nav",
      items: 5,
      splitters: 0,
      checkPlacement(root) {
        // The toggle sits in the header's action slot after the tab strip.
        const bar = root.querySelector(".topbar .tabs-bar")!;
        expect(bar.children[0]?.classList.contains("nav")).toBe(true);
        expect(bar.children[1]?.classList.contains("tabs-actions")).toBe(true);
        expect(bar.querySelector(".tabs-actions .layout-btn")).toBeTruthy();
        expect(root.querySelector(".topbar-main .dock-title")).toBeTruthy();
      },
    },
    {
      side: "left",
      strip: ".pane-side .nav.side-nav",
      items: 5,
      splitters: 1,
      checkPlacement(root) {
        // The toggle and title share the side top; the strip sits below them.
        const sideTop = root.querySelector(".pane-side .side-top")!;
        expect(
          sideTop.querySelector(".layout-switch .layout-btn"),
        ).toBeTruthy();
        expect(sideTop.querySelector(".dock-title")).toBeTruthy();
        expect(sideTop.nextElementSibling).toBe(
          root.querySelector(".pane-side .nav.side-nav"),
        );
      },
    },
    {
      side: "right",
      strip: ".inspector .nav.inspector-nav",
      items: 4,
      splitters: 1,
      checkPlacement(root) {
        // The inspector strip comes first; the toggle follows it in the head.
        const head = root.querySelector(".inspector .inspector-head")!;
        expect(head.children[0]?.classList.contains("nav")).toBe(true);
        expect(head.children[1]?.classList.contains("tabs-actions")).toBe(true);
        expect(head.querySelector(".tabs-actions .layout-btn")).toBeTruthy();
        expect(
          root.querySelector(".topbar.slim .topbar-main .dock-title"),
        ).toBeTruthy();
      },
    },
  ];

  for (const spec of shapes) {
    it(`draws the same chrome in the ${spec.side} shape`, async () => {
      const el = mount();
      seed(el);
      const root = await shape(el, spec.side);

      // Exactly one title and one toggle, and the shape places them where the
      // plan's acceptance criteria say.
      expect(root.querySelectorAll(".dock-title")).toHaveLength(1);
      expect(root.querySelector(".dock-title .agent")).toBeTruthy();
      expect(root.querySelector(".dock-title .repo")).toBeTruthy();
      expect(root.querySelector(".dock-title code")).toBeTruthy();
      expect(root.querySelectorAll(".layout-btn")).toHaveLength(1);
      expect(root.querySelector(".layout-switch .layout-btn")).toBeTruthy();
      spec.checkPlacement(root);

      // The shape's own tab strip, with the tabs that belong to it.
      const strip = root.querySelector(spec.strip);
      expect(strip, `tab strip ${spec.strip}`).toBeTruthy();
      expect(strip!.querySelectorAll(".nav-item")).toHaveLength(spec.items);

      // The chat pane, its transcript, and the composer.
      const chatPane = root.querySelector(".pane.chat-pane");
      expect(chatPane, "chat pane").toBeTruthy();
      expect(chatPane!.querySelector("[data-chat-transcript]")).toBeTruthy();
      expect(root.querySelector(".composer-wrap textarea")).toBeTruthy();

      // The display popover, with its three groups, in this shape.
      const display = root.querySelector("vk-popover .display-pop");
      expect(display, "display popover").toBeTruthy();
      expect(display!.querySelectorAll(".pop-group")).toHaveLength(3);

      // The message popover, once a mark is hovered.
      const dot = root.querySelector<HTMLElement>(".mm-dot");
      expect(dot, "minimap mark").toBeTruthy();
      act(() => {
        fireEvent.mouseEnter(dot!);
      });
      await waitFor(() =>
        expect(root.querySelector(".rail-pop")).toBeTruthy(),
      );

      // The splitters that belong to the shape, plus the inert horizontal one.
      expect(root.querySelectorAll(".splitter-v")).toHaveLength(
        spec.splitters,
      );
      expect(root.querySelectorAll(".splitter-h")).toHaveLength(1);
      expect(root.querySelectorAll('[role="separator"]')).toHaveLength(
        spec.splitters + 1,
      );

      unmount(el);
    });
  }

  it("carries the shape and theme on .sk-chat", async () => {
    const el = mount();
    const root = await shape(el, "left");
    expect(root.getAttribute("data-side")).toBe("left");
    expect(root.getAttribute("data-theme")).toBe("light");
    unmount(el);
  });
});

describe("slopkit-chat v2 splitters", () => {
  it("resizes the left pane within its bounds and resets on double-click", async () => {
    const el = mount();
    await shape(el, "left");
    const box = layoutBox(el, "left");
    const splitter = box.querySelector('[role="separator"]')!;
    expect(paneWidth(box)).toBe(240);

    act(() => {
      pointer(splitter, "pointerdown", 100);
    });
    act(() => {
      pointer(window, "pointermove", 150);
    });
    expect(paneWidth(box)).toBe(290);

    act(() => {
      pointer(window, "pointermove", 10_000);
    });
    expect(paneWidth(box)).toBe(420);

    act(() => {
      pointer(window, "pointermove", -10_000);
    });
    expect(paneWidth(box)).toBe(56);

    act(() => {
      pointer(window, "pointerup", 0);
      fireEvent.doubleClick(splitter);
    });
    expect(paneWidth(box)).toBe(240);
    unmount(el);
  });

  it("resizes the right inspector in the other direction, with its own bounds", async () => {
    const el = mount();
    await shape(el, "right");
    const box = layoutBox(el, "right");
    const splitter = box.querySelector('[role="separator"]')!;
    expect(paneWidth(box)).toBe(380);

    act(() => {
      pointer(splitter, "pointerdown", 200);
    });
    act(() => {
      pointer(window, "pointermove", 280);
    });
    expect(paneWidth(box)).toBe(300);

    act(() => {
      pointer(window, "pointermove", -10_000);
    });
    expect(paneWidth(box)).toBe(620);

    act(() => {
      pointer(window, "pointermove", 10_000);
    });
    expect(paneWidth(box)).toBe(240);

    act(() => {
      pointer(window, "pointerup", 0);
      fireEvent.doubleClick(splitter);
    });
    expect(paneWidth(box)).toBe(380);
    unmount(el);
  });
});

describe("slopkit-chat v2 message popover", () => {
  it("shows the message, survives the pointer moving onto it, and closes after", async () => {
    const el = mount();
    const root = await shape(el, "none");
    seed(el);
    const dot = root.querySelector<HTMLElement>(".mm-dot")!;

    act(() => {
      fireEvent.mouseEnter(dot);
    });
    await waitFor(() => expect(root.querySelector(".rail-pop")).toBeTruthy());
    const pop = root.querySelector<HTMLElement>(".rail-pop")!;
    expect(pop.textContent).toContain("first message");

    // Leaving the mark starts the close timer; entering the popover cancels it.
    act(() => {
      fireEvent.mouseLeave(dot);
    });
    act(() => {
      fireEvent.mouseEnter(pop);
    });
    await new Promise((resolve) => setTimeout(resolve, 220));
    expect(root.querySelector(".rail-pop")).toBeTruthy();

    act(() => {
      fireEvent.mouseLeave(pop);
    });
    await waitFor(() => expect(root.querySelector(".rail-pop")).toBeNull());
    unmount(el);
  });

  it("copies the message text", async () => {
    const el = mount();
    const root = await shape(el, "none");
    seed(el);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    act(() => {
      fireEvent.mouseEnter(root.querySelector(".mm-dot")!);
    });
    await waitFor(() => expect(root.querySelector(".rail-pop")).toBeTruthy());
    act(() => {
      fireEvent.click(root.querySelector(".rail-pop-acts button")!);
    });
    expect(writeText).toHaveBeenCalledWith("first message");
    unmount(el);
  });
});

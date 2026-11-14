import { act } from "react";
import { fireEvent, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/elements/chat.js";
import type { AcpChatLike, ChatV2Handle } from "../src/v2/ChatV2.js";
import type { ChatSource } from "../src/transport/source.js";

// The real tree renders inside its own shadow root and cannot be selected from
// a test, so the preview read runs against a stub that paints one button per
// path and reports a click as a selection.
const fakeTree = vi.hoisted(() => ({
  paths: [] as string[],
  select: undefined as ((path: string) => void) | undefined,
}));

vi.mock("@pierre/trees/react", () => ({
  useFileTree: (options: {
    paths?: string[];
    onSelectionChange?: (selected: readonly string[]) => void;
  }) => {
    fakeTree.paths = options.paths ?? [];
    fakeTree.select = (path) => options.onSelectionChange?.([path]);
    return {
      model: {
        resetPaths: (next: string[]) => {
          fakeTree.paths = next;
        },
        setGitStatus: () => undefined,
      },
    };
  },
  FileTree: () => (
    <div className="fake-tree">
      {fakeTree.paths.map((path) => (
        <button
          key={path}
          className="fake-tree-item"
          onClick={() => fakeTree.select?.(path)}
        >
          {path}
        </button>
      ))}
    </div>
  ),
}));

// The highlighter needs a browser stylesheet API jsdom lacks; the preview text
// is what these tests read.
vi.mock("../src/v2/CodeBlock.js", () => ({
  CodeBlock: ({ code }: { code: string }) => (
    <pre className="fake-code">{code}</pre>
  ),
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const PREFS_KEY = "slopkit.chat.prefs";

type PrefsRecord = {
  pane: string;
  sidew: number;
  inspw: number;
  theme: string;
  tab: string;
  insp: string;
};

type ChatElement = HTMLElement & {
  handle?: ChatV2Handle;
  connect: (input?: ChatSource | AcpChatLike) => void;
  disconnect: () => void;
  setSession: (patch: Record<string, unknown>) => void;
  setLayout: (side: string) => void;
  setTheme: (theme: string) => void;
  setItems: (items: unknown[]) => void;
  appendUpdate: (update: unknown) => void;
  clear: () => void;
  finishTurn: (turnId?: string) => void;
  setAutoscroll: (on: boolean) => void;
  addAttachment: (attachment: unknown) => void;
  toolRenderers: { name: string }[];
  attachments: unknown[];
  theme: string;
  layout: string;
  autoscroll: boolean;
};

function mount(): ChatElement {
  const el = document.createElement("slopkit-chat") as ChatElement;
  act(() => {
    document.body.appendChild(el);
  });
  return el;
}

function jsonResponse(body: unknown): Response {
  return { ok: true, json: async () => body } as Response;
}

function unmount(el: ChatElement): void {
  act(() => {
    el.remove();
  });
}

function detailOf(event: Event): unknown {
  return (event as CustomEvent<unknown>).detail;
}

/**
 * jsdom's PointerEvent drops clientX through fireEvent, so dispatch a
 * MouseEvent-based pointer event that still carries the coordinate. `composed`
 * lets it cross the shadow boundary on its way to the window drag listeners.
 */
function pointer(node: Element, type: string, clientX: number): void {
  const event = new MouseEvent(type, {
    bubbles: true,
    composed: true,
    clientX,
  });
  Object.defineProperty(event, "pointerId", { value: 1 });
  fireEvent(node, event);
}

function stored(): PrefsRecord | null {
  const raw = localStorage.getItem(PREFS_KEY);
  return raw ? (JSON.parse(raw) as PrefsRecord) : null;
}

function navItem(el: ChatElement, label: string, scope = ""): HTMLElement {
  const item = Array.from(
    el.shadowRoot!.querySelectorAll<HTMLElement>(`${scope} .nav-item`),
  ).find((button) => button.textContent?.includes(label));
  if (!item) throw new Error(`missing nav item: ${label}`);
  return item;
}

function create(attributes: Record<string, string> = {}): ChatElement {
  const el = document.createElement("slopkit-chat") as ChatElement;
  for (const [name, value] of Object.entries(attributes)) {
    el.setAttribute(name, value);
  }
  return el;
}

function append(el: ChatElement): ChatElement {
  act(() => {
    document.body.appendChild(el);
  });
  return el;
}

/** Answer runtime requests by URL, and record each one with its init. */
function stubRuntime(answer: (url: string) => unknown) {
  const calls: string[] = [];
  const requests: { url: string; init?: RequestInit }[] = [];
  globalThis.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
    const href = String(url);
    calls.push(href);
    requests.push({ url: href, init });
    return answer(href);
  }) as unknown as typeof fetch;
  return { calls, requests };
}

const realFetch = globalThis.fetch;

// One failed assertion must not leave a stubbed runtime behind for later tests.
afterEach(() => {
  globalThis.fetch = realFetch;
});

function countOf(calls: string[], suffix: string): number {
  return calls.filter((url) => url.endsWith(suffix)).length;
}

/** The text of the pane the layout shows; the chat chrome is not part of it. */
function paneText(el: ChatElement): string {
  return el.shadowRoot!.querySelector(".pane")?.textContent ?? "";
}

async function openPane(el: ChatElement, label: string): Promise<void> {
  await act(async () => {
    fireEvent.click(navItem(el, label));
  });
}

/**
 * Click the stubbed tree's item for `path`, once the tree has painted it. The
 * stub records the paths during render, so the buttons commit a frame later —
 * waiting on `fakeTree.paths` resolves before the click has a target.
 */
async function clickFile(el: ChatElement, path: string): Promise<void> {
  const item = await waitFor(
    () => {
      const node = Array.from(
        el.shadowRoot!.querySelectorAll<HTMLElement>(".fake-tree-item"),
      ).find((button) => button.textContent === path);
      expect(node).toBeTruthy();
      return node!;
    },
    { timeout: 3000 },
  );
  await act(async () => {
    fireEvent.click(item);
  });
}

describe("slopkit-chat v2 element", () => {
  it("exposes the built-in tool renderers", () => {
    const el = mount();
    const names = el.toolRenderers.map((entry) => entry.name);
    expect(names).toContain("edit");
    expect(names).toContain("read");
    expect(names).toContain("bash");
    unmount(el);
  });

  it("exposes SlopKitChat.registerTool on the global", () => {
    const global = globalThis as unknown as {
      SlopKitChat?: {
        registerTool: (name: string, renderers: unknown) => void;
      };
    };
    expect(typeof global.SlopKitChat?.registerTool).toBe("function");
  });

  it("applies session metadata through setSession", async () => {
    const el = mount();
    act(() => {
      el.setSession({
        agent: "deepwriter",
        repo: "acme/site",
        branch: "feature/pricing",
      });
    });
    await waitFor(() =>
      expect(el.shadowRoot!.textContent).toContain("deepwriter"),
    );
    unmount(el);
  });

  it("emits layout when the layout changes", async () => {
    const el = mount();
    const seen = vi.fn();
    el.addEventListener("layout", (event) => seen(detailOf(event)));
    act(() => {
      el.setLayout("left");
    });
    await waitFor(() => expect(seen).toHaveBeenCalledWith({ side: "left" }));
    unmount(el);
  });

  it("puts the display settings menu after the top tab strip", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    await waitFor(() =>
      expect(el.shadowRoot!.querySelector(".topbar .tabs-bar")).toBeTruthy(),
    );
    const tabs = el.shadowRoot!.querySelector(".topbar .tabs-bar")!;
    const children = Array.from(tabs.children);
    expect(children[0]?.classList.contains("nav")).toBe(true);
    expect(children[1]?.classList.contains("tabs-actions")).toBe(true);
    expect(tabs.querySelectorAll(".layout-btn")).toHaveLength(1);
    expect(tabs.querySelector(".theme-btn")).toBeNull();
    unmount(el);
  });

  it("switches layout, theme, and fullscreen from the display settings menu", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    await waitFor(() =>
      expect(el.shadowRoot!.querySelector(".layout-btn")).toBeTruthy(),
    );
    act(() => {
      fireEvent.click(el.shadowRoot!.querySelector(".layout-btn")!);
    });
    await waitFor(() =>
      expect(
        el.shadowRoot!.querySelector("vk-popover")?.hasAttribute("open"),
      ).toBe(true),
    );
    const popover = el.shadowRoot!.querySelector("vk-popover")!;
    expect(popover.hasAttribute("arrow")).toBe(true);
    expect(popover.getAttribute("placement")).toBe("bottom-end");
    expect(el.shadowRoot!.querySelectorAll(".pop-group")).toHaveLength(3);

    const buttons = Array.from(
      el.shadowRoot!.querySelectorAll<HTMLButtonElement>(".seg-btn"),
    );
    const right = buttons.find((button) => button.textContent === "Right");
    expect(right).toBeTruthy();
    act(() => {
      fireEvent.click(right!);
    });
    await waitFor(() =>
      expect(el.shadowRoot!.querySelector(".layout.right")).toBeTruthy(),
    );
    // The popover re-anchors to the menu button in the new layout.
    await waitFor(() =>
      expect(
        (
          popover as HTMLElement & {
            anchorElement: Element | null;
          }
        ).anchorElement,
      ).toBe(el.shadowRoot!.querySelector(".layout-btn")),
    );
    // The popover stays open so another group can be switched.
    expect(
      el.shadowRoot!.querySelector("vk-popover")?.hasAttribute("open"),
    ).toBe(true);

    const dark = buttons.find((button) => button.textContent === "Dark");
    expect(dark).toBeTruthy();
    act(() => {
      fireEvent.click(dark!);
    });
    await waitFor(() =>
      expect(
        el.shadowRoot!.querySelector(".sk-chat")?.getAttribute("data-theme"),
      ).toBe("dark"),
    );

    const fill = buttons.find((button) => button.textContent === "Fill window");
    expect(fill).toBeTruthy();
    act(() => {
      fireEvent.click(fill!);
    });
    await waitFor(() =>
      expect(
        el.shadowRoot!.querySelector(".sk-chat")?.hasAttribute("data-fill"),
      ).toBe(true),
    );
    act(() => {
      fireEvent.click(fill!);
    });
    await waitFor(() =>
      expect(
        el.shadowRoot!.querySelector(".sk-chat")?.hasAttribute("data-fill"),
      ).toBe(false),
    );
    unmount(el);
  });

  it("emits prompt when the composer is submitted", async () => {
    const el = mount();
    const seen = vi.fn();
    el.addEventListener("prompt", (event) => seen(detailOf(event)));
    const textarea = el.shadowRoot!.querySelector("textarea")!;
    fireEvent.change(textarea, { target: { value: "hello" } });
    fireEvent.keyDown(textarea, { key: "Enter" });
    await waitFor(() => expect(seen).toHaveBeenCalledTimes(1));
    expect(seen.mock.calls[0][0]).toMatchObject({ text: "hello" });
    unmount(el);
  });

  it("emits attachment and records it when addAttachment is called", () => {
    const el = mount();
    const seen = vi.fn();
    el.addEventListener("attachment", (event) => seen(detailOf(event)));
    act(() => {
      el.addAttachment({ id: "a", kind: "shot", w: 100, h: 80, elements: [] });
    });
    expect(seen).toHaveBeenCalledTimes(1);
    expect(el.attachments).toHaveLength(1);
    unmount(el);
  });

  it("streams ACP updates into the transcript", async () => {
    const el = mount();
    const source: ChatSource = (handlers) => {
      handlers.onStatus("open");
      handlers.onUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "streamed" },
      });
      return () => {};
    };
    act(() => {
      el.connect(source);
    });
    await waitFor(() =>
      expect(el.shadowRoot!.textContent).toContain("streamed"),
    );
    unmount(el);
  });

  it("renders an error chunk as an alert block", async () => {
    const el = mount();
    const source: ChatSource = (handlers) => {
      handlers.onStatus("open");
      handlers.onUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "provider exploded" },
        _meta: { error: true },
      });
      return () => {};
    };
    act(() => {
      el.connect(source);
    });
    await waitFor(() => {
      const alert = el.shadowRoot!.querySelector('[role="alert"]');
      expect(alert).not.toBeNull();
      expect(alert!.textContent).toContain("Error");
      expect(alert!.textContent).toContain("provider exploded");
    });
    expect(el.shadowRoot!.querySelector(".agent-msg")).toBeNull();
    unmount(el);
  });

  it("renders an error item passed to setItems as an alert block", async () => {
    const el = mount();
    act(() => {
      el.setItems([
        { key: "e1", kind: "error", text: "the agent requires a model" },
      ]);
    });
    await waitFor(() =>
      expect(
        el.shadowRoot!.querySelector('[role="alert"]')?.textContent,
      ).toContain("the agent requires a model"),
    );
    unmount(el);
  });

  it("sends prompts through an acp-like handle", async () => {
    const el = mount();
    const prompt = vi.fn().mockResolvedValue({ stopReason: "end_turn" });
    const cancel = vi.fn();
    const acp: AcpChatLike = {
      source: (handlers) => {
        handlers.onStatus("open");
        return () => {};
      },
      prompt,
      cancel,
    };
    act(() => {
      el.connect(acp);
    });
    const textarea = el.shadowRoot!.querySelector("textarea")!;
    fireEvent.change(textarea, { target: { value: "go" } });
    fireEvent.keyDown(textarea, { key: "Enter" });
    await waitFor(() => expect(prompt).toHaveBeenCalledWith("go"));
    unmount(el);
  });

  it("renders a live prompt once when the rig chunk arrives", async () => {
    const el = mount();
    let emit: ((update: unknown) => void) | undefined;
    let resolvePrompt: (value: {
      stopReason: string;
      turnId?: string;
    }) => void = () => {};
    const acp: AcpChatLike = {
      source: (handlers) => {
        emit = handlers.onUpdate;
        handlers.onStatus("open");
        return () => {};
      },
      // Held open: the chunk below arrives while the response is still in
      // flight, which is the window that used to render the prompt twice.
      prompt: vi.fn(
        () =>
          new Promise<{ stopReason: string; turnId?: string }>((resolve) => {
            resolvePrompt = resolve;
          }),
      ),
      cancel: vi.fn(),
    };
    act(() => {
      el.connect(acp);
    });
    const textarea = el.shadowRoot!.querySelector("textarea")!;
    fireEvent.change(textarea, { target: { value: "hi" } });
    fireEvent.keyDown(textarea, { key: "Enter" });
    await waitFor(() => expect(acp.prompt).toHaveBeenCalled());

    // The live chunk and the reply carry the runtime turn id, before the
    // response is known.
    await act(async () => {
      emit?.({
        sessionUpdate: "user_message_chunk",
        content: { type: "text", text: "hi" },
        _meta: { turnId: "t1" },
      });
      emit?.({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "hey" },
        _meta: { turnId: "t1" },
      });
    });

    expect(el.shadowRoot!.querySelectorAll(".user-msg")).toHaveLength(1);
    expect(el.shadowRoot!.querySelectorAll("[data-turn]")).toHaveLength(1);

    // The response lands with the same id; nothing doubles.
    await act(async () => {
      resolvePrompt({ stopReason: "end_turn", turnId: "t1" });
      await Promise.resolve();
    });

    const userTurns = el.shadowRoot!.querySelectorAll(".user-msg");
    expect(userTurns).toHaveLength(1);
    expect(userTurns[0].textContent).toContain("hi");
    expect(el.shadowRoot!.querySelectorAll("[data-turn]")).toHaveLength(1);
    expect(el.shadowRoot!.textContent).toContain("hey");
    unmount(el);
  });

  it("flushes the queue when the running prompt finishes", async () => {
    const el = mount();
    const resolvers: Array<
      (value: { stopReason: string; turnId?: string }) => void
    > = [];
    const prompt = vi.fn(
      () =>
        new Promise<{ stopReason: string; turnId?: string }>((resolve) => {
          resolvers.push(resolve);
        }),
    );
    const acp: AcpChatLike = {
      source: (handlers) => {
        handlers.onStatus("open");
        return () => {};
      },
      prompt,
      cancel: vi.fn(),
    };
    act(() => {
      el.connect(acp);
    });
    const textarea = el.shadowRoot!.querySelector("textarea")!;
    fireEvent.change(textarea, { target: { value: "first" } });
    fireEvent.keyDown(textarea, { key: "Enter" });
    await waitFor(() => expect(prompt).toHaveBeenCalledWith("first"));
    await act(async () => {});

    fireEvent.change(textarea, { target: { value: "second" } });
    fireEvent.keyDown(textarea, { key: "Enter" });
    await waitFor(() =>
      expect(el.shadowRoot!.querySelector(".queue")?.textContent).toContain(
        "second",
      ),
    );
    expect(prompt).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolvers[0]?.({ stopReason: "end_turn", turnId: "t1" });
      await Promise.resolve();
    });
    await waitFor(() => expect(prompt).toHaveBeenCalledWith("second"));
    expect(prompt).toHaveBeenCalledTimes(2);
    await act(async () => {
      resolvers[1]?.({ stopReason: "end_turn", turnId: "t2" });
      await Promise.resolve();
    });
    expect(el.shadowRoot!.querySelector(".queue")).toBeNull();
    unmount(el);
  });

  it("merges session context from the REST refresh and from rig updates", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    const original = globalThis.fetch;
    const fetchMock = vi.fn(async (url: RequestInfo | URL) => {
      if (String(url).endsWith("/context")) {
        return {
          ok: true,
          json: async () => ({
            agent: "remote-agent",
            repo: "acme/remote",
            branch: "main",
            context: [["model", "opus"]],
          }),
        } as Response;
      }
      return { ok: true, json: async () => null } as Response;
    });
    globalThis.fetch = fetchMock as typeof fetch;

    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s2",
        agent: "local-agent",
      });
    });
    // The REST context body keeps the fields it carries and the ones it omits.
    await waitFor(() =>
      expect(el.shadowRoot!.textContent).toContain("remote-agent"),
    );
    expect(el.shadowRoot!.textContent).toContain("acme/remote");

    // A rig update merges on top of the same session.
    act(() => {
      el.appendUpdate({
        sessionUpdate: "_rig/session_context",
        agent: "rig-agent",
        branch: "feature/x",
      });
    });
    await waitFor(() =>
      expect(el.shadowRoot!.textContent).toContain("rig-agent"),
    );
    expect(el.shadowRoot!.textContent).toContain("feature/x");

    globalThis.fetch = original;
    unmount(el);
  });

  it("settles calls made before mount once, after mount", async () => {
    const el = create();
    const layouts: unknown[] = [];
    const attachmentEvents: unknown[] = [];
    el.addEventListener("layout", (event) => layouts.push(detailOf(event)));
    el.addEventListener("attachment", (event) =>
      attachmentEvents.push(detailOf(event)),
    );
    const started = vi.fn(() => () => {});
    const source: ChatSource = (handlers) => {
      handlers.onStatus("open");
      handlers.onUpdate({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "pre-mount stream" },
      });
      return started();
    };
    const attachment = { id: "a1", kind: "shot", w: 10, h: 10, elements: [] };

    el.connect(source);
    el.setSession({ agent: "pre-mount-agent", repo: "acme/pre" });
    el.setLayout("left");
    el.setTheme("dark");
    el.setAutoscroll(false);
    el.finishTurn();
    el.addAttachment(attachment);

    // Nothing reaches the component before the element is connected.
    expect(el.shadowRoot).toBeNull();
    expect(started).not.toHaveBeenCalled();
    expect(layouts).toEqual([]);
    expect(attachmentEvents).toEqual([]);
    expect(el.attachments).toEqual([attachment]);
    expect(el.theme).toBe("dark");
    expect(el.layout).toBe("left");
    expect(el.autoscroll).toBe(false);

    append(el);
    await waitFor(() =>
      expect(el.shadowRoot!.textContent).toContain("pre-mount stream"),
    );

    expect(started).toHaveBeenCalledTimes(1);
    expect(layouts).toEqual([{ side: "left" }]);
    expect(attachmentEvents).toEqual([{ attachment }]);
    expect(el.shadowRoot!.textContent).toContain("pre-mount-agent");
    expect(el.shadowRoot!.querySelector("[data-theme='dark']")).toBeTruthy();
    expect(el.getAttribute("theme")).toBe("dark");
    expect(el.getAttribute("side")).toBe("left");
    expect(el.theme).toBe("dark");
    expect(el.layout).toBe("left");
    expect(el.autoscroll).toBe(false);
    unmount(el);
  });

  it("settles a running turn queued before mount", async () => {
    const el = create();
    el.appendUpdate({
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "settle me" },
      _meta: { turnId: "t9" },
    });
    el.finishTurn("t9");
    append(el);
    await waitFor(() =>
      expect(el.shadowRoot!.textContent).toContain("settle me"),
    );
    expect(el.shadowRoot!.querySelector(".turn.done")).toBeTruthy();
    expect(el.shadowRoot!.querySelector(".turn.running")).toBeNull();
    unmount(el);
  });

  it("starts no source when a pre-mount connect is disconnected", () => {
    const el = create();
    const first = vi.fn(() => () => {});
    const source: ChatSource = () => first();
    el.connect(source);
    el.disconnect();
    append(el);
    expect(first).not.toHaveBeenCalled();
    unmount(el);
  });

  it("starts the last source when connect, disconnect, connect run before mount", () => {
    const el = create();
    const first = vi.fn(() => () => {});
    const second = vi.fn(() => () => {});
    el.connect(() => first());
    el.disconnect();
    el.connect(() => second());
    append(el);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    unmount(el);
  });

  it("does not restart a source the host disconnected", () => {
    const el = mount();
    const started = vi.fn(() => () => {});
    const source: ChatSource = () => started();
    act(() => {
      el.connect(source);
    });
    act(() => {
      el.disconnect();
    });
    act(() => {
      el.connect();
    });
    // The bare call reaches the handle with no source, as it always has, so a
    // transport the host just closed stays closed.
    expect(started).toHaveBeenCalledTimes(1);
    unmount(el);
  });

  it("reconnects the stored source when the element is re-attached", () => {
    const el = mount();
    const started = vi.fn(() => () => {});
    const source: ChatSource = () => started();
    act(() => {
      el.connect(source);
    });
    act(() => {
      el.remove();
    });
    append(el);
    expect(started).toHaveBeenCalledTimes(2);
    unmount(el);
  });

  it("restarts the last source on a bare connect after mount", () => {
    const el = mount();
    const started = vi.fn(() => () => {});
    const source: ChatSource = () => started();
    act(() => {
      el.connect(source);
    });
    act(() => {
      el.connect();
    });
    expect(started).toHaveBeenCalledTimes(2);
    unmount(el);
  });

  it("disposes the running source on a disconnect after mount", () => {
    const el = mount();
    const dispose = vi.fn();
    act(() => {
      el.connect(() => dispose);
    });
    act(() => {
      el.disconnect();
    });
    expect(dispose).toHaveBeenCalledTimes(1);
    unmount(el);
  });

  it("settles repeated pre-mount calls on the last value or in call order", async () => {
    const el = create();
    const layouts: unknown[] = [];
    const attachmentEvents: unknown[] = [];
    el.addEventListener("layout", (event) => layouts.push(detailOf(event)));
    el.addEventListener("attachment", (event) =>
      attachmentEvents.push(detailOf(event)),
    );
    const first = { id: "a1", kind: "shot", w: 1, h: 1, elements: [] };
    const second = { id: "a2", kind: "shot", w: 2, h: 2, elements: [] };
    el.addAttachment(first);
    el.addAttachment(second);
    el.setLayout("left");
    el.setLayout("right");
    append(el);
    await waitFor(() => expect(el.layout).toBe("right"));
    // Attachments accumulate in call order; the layout calls settle on the last
    // one, so the host sees a single layout event.
    expect(el.attachments).toEqual([first, second]);
    expect(attachmentEvents).toEqual([
      { attachment: first },
      { attachment: second },
    ]);
    expect(layouts).toEqual([{ side: "right" }]);
    unmount(el);
  });

  it("keeps the pre-mount calls of two elements apart", async () => {
    const one = create();
    const two = create();
    const oneLayouts: unknown[] = [];
    const twoLayouts: unknown[] = [];
    one.addEventListener("layout", (event) =>
      oneLayouts.push(detailOf(event)),
    );
    two.addEventListener("layout", (event) =>
      twoLayouts.push(detailOf(event)),
    );
    one.setSession({ agent: "agent-one" });
    two.setSession({ agent: "agent-two" });
    two.setLayout("left");
    append(one);
    append(two);
    await waitFor(() =>
      expect(one.shadowRoot!.textContent).toContain("agent-one"),
    );
    expect(one.shadowRoot!.textContent).not.toContain("agent-two");
    expect(two.shadowRoot!.textContent).toContain("agent-two");
    expect(two.shadowRoot!.textContent).not.toContain("agent-one");
    expect(oneLayouts).toEqual([]);
    expect(twoLayouts).toEqual([{ side: "left" }]);
    expect(one.layout).toBe("none");
    unmount(one);
    unmount(two);
  });

  it("exposes eleven handle methods and five accessors, not getSession", () => {
    const el = create();
    const methods = [
      "connect",
      "disconnect",
      "setSession",
      "setItems",
      "appendUpdate",
      "clear",
      "addAttachment",
      "finishTurn",
      "setAutoscroll",
      "setTheme",
      "setLayout",
    ];
    for (const name of methods) {
      expect(typeof (el as unknown as Record<string, unknown>)[name]).toBe(
        "function",
      );
    }
    for (const name of [
      "toolRenderers",
      "attachments",
      "theme",
      "layout",
      "autoscroll",
    ]) {
      expect(name in el).toBe(true);
    }
    expect("getSession" in el).toBe(false);
    expect(el.handle).toBeUndefined();
    append(el);
    expect(typeof el.handle!.getSession).toBe("function");
    expect(el.handle!.getAutoscroll()).toBe(true);
    expect(el.autoscroll).toBe(true);
    unmount(el);
  });

  it("acts on state written after onReady through the first handle", async () => {
    const el = mount();
    const handle = el.handle!;
    act(() => {
      el.setSession({ agent: "late-agent" });
      el.setAutoscroll(false);
      el.setLayout("left");
    });
    // The element kept the handle from the first render; it still reads the
    // session and the autoscroll written after onReady fired.
    await waitFor(() => expect(handle.getSession().agent).toBe("late-agent"));
    expect(handle.getAutoscroll()).toBe(false);
    expect(el.handle).toBe(handle);
    unmount(el);
  });

  it("leaves the theme and layout attributes alone for calls after mount", async () => {
    const el = mount();
    act(() => {
      el.setTheme("dark");
      el.setLayout("left");
    });
    expect(el.getAttribute("theme")).toBeNull();
    expect(el.getAttribute("side")).toBeNull();
    expect(el.theme).toBe("dark");
    expect(el.layout).toBe("left");
    unmount(el);
  });

  it("wins over a host prop change made after onReady", async () => {
    const el = mount();
    act(() => {
      el.setAttribute("side", "right");
      el.setAttribute("theme", "dark");
    });
    await waitFor(() => expect(el.layout).toBe("right"));
    expect(el.theme).toBe("dark");
    act(() => {
      el.setLayout("left");
      el.setTheme("light");
    });
    expect(el.layout).toBe("left");
    expect(el.theme).toBe("light");
    expect(el.getAttribute("side")).toBe("right");
    expect(el.getAttribute("theme")).toBe("dark");
    unmount(el);
  });

  it("lazily fetches the file tree only when the Files pane opens", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    const original = globalThis.fetch;
    const fetchMock = vi.fn(async (url: RequestInfo | URL) => {
      if (String(url).includes("/files")) {
        return {
          ok: true,
          json: async () => ({ files: ["home/agent/src/only.ts"] }),
        } as Response;
      }
      return { ok: true, json: async () => null } as Response;
    });
    globalThis.fetch = fetchMock as typeof fetch;
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });
    // Not fetched while the Chat pane is active.
    expect(
      fetchMock.mock.calls.some(([url]) => String(url).includes("/files")),
    ).toBe(false);

    const filesTab = Array.from(
      el.shadowRoot!.querySelectorAll(".nav-item"),
    ).find((button) => button.textContent?.includes("Files"));
    expect(filesTab).toBeTruthy();
    await act(async () => {
      fireEvent.click(filesTab!);
    });
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "http://runtime.test/v1/sessions/s1/files?root=1",
        expect.anything(),
      ),
    );
    globalThis.fetch = original;
    unmount(el);
  });

  it("restores the window across a remount", async () => {
    const first = mount();
    act(() => {
      first.setLayout("left");
    });
    await waitFor(() =>
      expect(first.shadowRoot!.querySelector(".layout.left")).toBeTruthy(),
    );
    const layout = () =>
      first.shadowRoot!.querySelector<HTMLElement>(".layout.left")!;
    expect(layout().style.getPropertyValue("--panew")).toBe("240px");

    // Drag the pane 60px wider; jsdom drops pointer coordinates through
    // fireEvent, so the coordinates ride on a plain MouseEvent.
    act(() => {
      pointer(first.shadowRoot!.querySelector(".splitter-v")!, "pointerdown", 100);
    });
    act(() => {
      pointer(first.shadowRoot!.querySelector(".splitter-v")!, "pointermove", 160);
    });
    act(() => {
      pointer(first.shadowRoot!.querySelector(".splitter-v")!, "pointerup", 160);
    });
    await waitFor(() =>
      expect(layout().style.getPropertyValue("--panew")).toBe("300px"),
    );

    act(() => {
      fireEvent.click(first.shadowRoot!.querySelector(".layout-btn")!);
    });
    await waitFor(() =>
      expect(
        first.shadowRoot!.querySelector("vk-popover")?.hasAttribute("open"),
      ).toBe(true),
    );
    const dark = Array.from(
      first.shadowRoot!.querySelectorAll<HTMLButtonElement>(".seg-btn"),
    ).find((button) => button.textContent === "Dark")!;
    act(() => {
      fireEvent.click(dark);
    });
    await waitFor(() =>
      expect(
        first.shadowRoot!.querySelector(".sk-chat")?.getAttribute("data-theme"),
      ).toBe("dark"),
    );

    act(() => {
      fireEvent.click(navItem(first, "Git", ".side-nav"));
    });
    await waitFor(() =>
      expect(
        first.shadowRoot!.querySelector(
          '.side-nav .nav-item[aria-selected="true"]',
        )?.textContent,
      ).toContain("Git"),
    );
    await waitFor(() => {
      expect(stored()).toMatchObject({
        pane: "left",
        sidew: 300,
        theme: "dark",
        tab: "git",
      });
    });
    expect(stored()).not.toBeNull();
    expect(Object.keys(stored()!).sort()).toEqual([
      "insp",
      "inspw",
      "pane",
      "sidew",
      "tab",
      "theme",
    ]);
    expect(typeof stored()!.pane).toBe("string");
    expect(typeof stored()!.theme).toBe("string");
    expect(typeof stored()!.tab).toBe("string");
    expect(typeof stored()!.insp).toBe("string");
    expect(typeof stored()!.sidew).toBe("number");
    expect(typeof stored()!.inspw).toBe("number");

    unmount(first);
    const second = append(create());
    // The record is read during the first render, so the very first paint
    // already shows the stored window.
    expect(
      second.shadowRoot!.querySelector<HTMLElement>(".layout.left"),
    ).toBeTruthy();
    expect(
      second.shadowRoot!
        .querySelector<HTMLElement>(".layout.left")!
        .style.getPropertyValue("--panew"),
    ).toBe("300px");
    expect(
      second.shadowRoot!.querySelector(".sk-chat")!.getAttribute("data-theme"),
    ).toBe("dark");
    expect(
      second.shadowRoot!.querySelector(
        '.side-nav .nav-item[aria-selected="true"]',
      )?.textContent,
    ).toContain("Git");
    unmount(second);
  });

  it("starts from the default window when no record is stored", () => {
    // Runs straight after the round-trip test, which leaves left/dark/Git in
    // storage: the per-test reset is what makes this default.
    const el = append(create());
    expect(el.shadowRoot!.querySelector(".layout")).toBeNull();
    expect(
      el.shadowRoot!.querySelector(".sk-chat")!.getAttribute("data-theme"),
    ).toBe("light");
    expect(
      el.shadowRoot!.querySelector('.nav-item[aria-selected="true"]')
        ?.textContent,
    ).toContain("Chat");
    unmount(el);
  });

  it("reports layout and tab changes only from user actions", async () => {
    const el = create();
    const layouts: unknown[] = [];
    const tabs: unknown[] = [];
    el.addEventListener("layout", (event) => layouts.push(detailOf(event)));
    el.addEventListener("tab", (event) => tabs.push(detailOf(event)));
    append(el);
    await act(async () => {});
    expect(layouts).toEqual([]);
    expect(tabs).toEqual([]);

    act(() => {
      el.setLayout("left");
    });
    await waitFor(() => expect(layouts).toEqual([{ side: "left" }]));
    expect(tabs).toEqual([]);

    act(() => {
      fireEvent.click(navItem(el, "Git", ".side-nav"));
    });
    await waitFor(() => expect(tabs).toEqual([{ tab: "git" }]));
    expect(layouts).toEqual([{ side: "left" }]);

    act(() => {
      el.setLayout("right");
    });
    await waitFor(() =>
      expect(el.shadowRoot!.querySelector(".layout.right")).toBeTruthy(),
    );
    const layoutCount = layouts.length;
    const tabCount = tabs.length;
    act(() => {
      fireEvent.click(navItem(el, "Files", ".inspector-nav"));
    });
    await waitFor(() =>
      expect(
        el.shadowRoot!.querySelector(
          '.inspector-nav .nav-item[aria-selected="true"]',
        )?.textContent,
      ).toContain("Files"),
    );
    await waitFor(() => expect(stored()?.insp).toBe("files"));
    // The inspector tab persists but never reaches the host.
    expect(tabs).toHaveLength(tabCount);
    expect(layouts).toHaveLength(layoutCount);
    unmount(el);
  });

  it("reports a stored theme on mount", async () => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ theme: "dark" }));
    const el = append(create());
    await act(async () => {});
    expect(
      el.shadowRoot!.querySelector(".sk-chat")!.getAttribute("data-theme"),
    ).toBe("dark");
    expect(el.theme).toBe("dark");
    unmount(el);
  });

  it("keeps a side prop over the record and reports nothing", async () => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ pane: "left" }));
    const el = create({ side: "right" });
    const layouts = vi.fn();
    el.addEventListener("layout", layouts);
    append(el);
    await waitFor(() =>
      expect(el.shadowRoot!.querySelector(".layout.right")).toBeTruthy(),
    );
    expect(el.shadowRoot!.querySelector(".layout.left")).toBeNull();
    await act(async () => {});
    expect(layouts).not.toHaveBeenCalled();
    await waitFor(() => expect(stored()?.pane).toBe("right"));
    unmount(el);
  });

  it("keeps a theme prop over the record and reports it", async () => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ theme: "light" }));
    const el = append(create({ theme: "dark" }));
    await waitFor(() =>
      expect(
        el.shadowRoot!.querySelector(".sk-chat")!.getAttribute("data-theme"),
      ).toBe("dark"),
    );
    await waitFor(() => expect(stored()?.theme).toBe("dark"));
    expect(el.theme).toBe("dark");
    unmount(el);
  });

  it("opens the default window for unreadable records", () => {
    for (const raw of ["{oops", "null", "[]"]) {
      localStorage.setItem(PREFS_KEY, raw);
      const el = append(create());
      expect(el.shadowRoot!.querySelector(".layout")).toBeNull();
      expect(
        el.shadowRoot!.querySelector(".sk-chat")!.getAttribute("data-theme"),
      ).toBe("light");
      expect(
        el.shadowRoot!.querySelector('.nav-item[aria-selected="true"]')
          ?.textContent,
      ).toContain("Chat");
      unmount(el);
      localStorage.clear();
    }
  });

  it("keeps the window working when storage throws", async () => {
    const getItem = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("storage denied");
      });
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("storage denied");
      });
    try {
      const el = append(create());
      await act(async () => {});
      expect(
        el.shadowRoot!.querySelector(".sk-chat")!.getAttribute("data-theme"),
      ).toBe("light");

      act(() => {
        el.setTheme("dark");
      });
      await waitFor(() =>
        expect(
          el.shadowRoot!.querySelector(".sk-chat")!.getAttribute("data-theme"),
        ).toBe("dark"),
      );
      act(() => {
        el.setLayout("left");
      });
      await waitFor(() =>
        expect(el.shadowRoot!.querySelector(".layout.left")).toBeTruthy(),
      );
      unmount(el);
    } finally {
      getItem.mockRestore();
      setItem.mockRestore();
    }
  });
});

describe("slopkit-chat session feed", () => {
  it("carries the bearer token on the three session reads", async () => {
    const el = mount();
    const original = globalThis.fetch;
    const fetchMock = vi.fn(
      async (_url: RequestInfo | URL, _init?: RequestInit) => jsonResponse(null),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    const calls = fetchMock.mock.calls.map(
      ([url, init]) => [String(url), init] as const,
    );
    expect(calls.map(([url]) => url)).toEqual([
      "http://runtime.test/v1/sessions/s1/context",
      "http://runtime.test/v1/sessions/s1/git/status",
      "http://runtime.test/v1/sessions/s1/git/diff",
    ]);
    for (const [, init] of calls) {
      expect(init?.headers).toEqual({ authorization: "Bearer t" });
    }

    globalThis.fetch = original;
    unmount(el);
  });

  it("sends no authorization header when the host sets no token", async () => {
    const el = mount();
    const original = globalThis.fetch;
    const fetchMock = vi.fn(
      async (_url: RequestInfo | URL, _init?: RequestInit) => jsonResponse(null),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    act(() => {
      el.setSession({ baseUrl: "http://runtime.test", sessionId: "s1" });
    });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    for (const [, init] of fetchMock.mock.calls) {
      expect(init?.headers).toEqual({});
    }

    globalThis.fetch = original;
    unmount(el);
  });

  it("reads nothing without a base URL or a session id", async () => {
    const el = mount();
    const original = globalThis.fetch;
    const fetchMock = vi.fn(
      async (_url: RequestInfo | URL, _init?: RequestInit) => jsonResponse(null),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    act(() => {
      el.setSession({ sessionId: "s1" });
    });
    act(() => {
      el.setSession({ baseUrl: "http://runtime.test", sessionId: "" });
    });
    await act(async () => {});
    expect(fetchMock).not.toHaveBeenCalled();

    globalThis.fetch = original;
    unmount(el);
  });

  it("ignores a hydration that lands after the session changed", async () => {
    const el = mount();
    const original = globalThis.fetch;
    const pending: Array<(response: Response) => void> = [];
    globalThis.fetch = vi.fn(
      () => new Promise<Response>((resolve) => pending.push(resolve)),
    ) as unknown as typeof fetch;

    act(() => {
      el.setSession({ baseUrl: "http://runtime.test", sessionId: "old" });
    });
    expect(pending).toHaveLength(3);
    act(() => {
      el.setSession({ sessionId: "new" });
    });
    expect(pending).toHaveLength(6);

    // The old read settles late, after its session is gone.
    await act(async () => {
      pending[0]?.(jsonResponse({ agent: "stale-agent" }));
      pending[1]?.(jsonResponse(null));
      pending[2]?.(jsonResponse(null));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(el.shadowRoot!.textContent).not.toContain("stale-agent");

    await act(async () => {
      pending[3]?.(jsonResponse({ agent: "new-agent" }));
      pending[4]?.(jsonResponse(null));
      pending[5]?.(jsonResponse(null));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    await waitFor(() =>
      expect(el.shadowRoot!.textContent).toContain("new-agent"),
    );

    globalThis.fetch = original;
    unmount(el);
  });

  it("does not re-read the session after a rig merge", async () => {
    const el = mount();
    const original = globalThis.fetch;
    const fetchMock = vi.fn(
      async (_url: RequestInfo | URL, _init?: RequestInit) => jsonResponse(null),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    act(() => {
      el.setSession({ baseUrl: "http://runtime.test", sessionId: "s1" });
    });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    act(() => {
      el.appendUpdate({
        sessionUpdate: "_rig/session_context",
        agent: "rig-agent",
        backend: "rig-backend",
      });
    });
    await waitFor(() =>
      expect(el.shadowRoot!.textContent).toContain("rig-agent"),
    );
    expect(fetchMock).toHaveBeenCalledTimes(3);

    globalThis.fetch = original;
    unmount(el);
  });

  it("reads the newest session through getSession", async () => {
    const el = mount();
    act(() => {
      el.setSession({ agent: "x", repo: "acme/site" });
    });
    expect(el.handle!.getSession().agent).toBe("x");
    expect(el.handle!.getSession().repo).toBe("acme/site");

    act(() => {
      el.setSession({ branch: "main" });
    });
    expect(el.handle!.getSession()).toMatchObject({
      agent: "x",
      repo: "acme/site",
      branch: "main",
    });

    act(() => {
      el.appendUpdate({
        sessionUpdate: "_rig/session_context",
        backend: "rig-backend",
      });
    });
    expect(el.handle!.getSession().backend).toBe("rig-backend");
    unmount(el);
  });

  it("settles a running turn on an idle session context", async () => {
    const el = mount();
    const resolvers: Array<
      (value: { stopReason: string; turnId?: string }) => void
    > = [];
    const prompt = vi.fn(
      () =>
        new Promise<{ stopReason: string; turnId?: string }>((resolve) => {
          resolvers.push(resolve);
        }),
    );
    const acp: AcpChatLike = {
      source: (handlers) => {
        handlers.onStatus("open");
        return () => {};
      },
      prompt,
      cancel: vi.fn(),
    };
    act(() => {
      el.connect(acp);
    });
    const textarea = el.shadowRoot!.querySelector("textarea")!;
    fireEvent.change(textarea, { target: { value: "first" } });
    fireEvent.keyDown(textarea, { key: "Enter" });
    await waitFor(() => expect(prompt).toHaveBeenCalledWith("first"));

    fireEvent.change(textarea, { target: { value: "second" } });
    fireEvent.keyDown(textarea, { key: "Enter" });
    await waitFor(() =>
      expect(el.shadowRoot!.querySelector(".queue")?.textContent).toContain(
        "second",
      ),
    );

    // A working context is not a settle.
    act(() => {
      el.appendUpdate({
        sessionUpdate: "_rig/session_context",
        status: "working",
        agent: "busy-agent",
      });
    });
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(el.shadowRoot!.querySelector(".queue")).not.toBeNull();

    // The prompt response is lost; only the idle context reports the settle.
    act(() => {
      el.appendUpdate({
        sessionUpdate: "_rig/session_context",
        status: "idle",
        agent: "idle-agent",
      });
    });
    await waitFor(() => expect(prompt).toHaveBeenCalledWith("second"));
    expect(prompt).toHaveBeenCalledTimes(2);
    unmount(el);
  });

  it("fetches each tree once per session and keeps it across pane visits", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    const runtime = stubRuntime((url) => {
      if (url.endsWith("/files?root=1"))
        return jsonResponse({ files: ["home/a.ts"] });
      if (url.endsWith("/files"))
        return jsonResponse({ files: ["src/a.ts"] });
      return jsonResponse(null);
    });
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });

    await openPane(el, "Git");
    await waitFor(
      () => expect(countOf(runtime.calls, "/s1/files")).toBe(1),
      { timeout: 3000 },
    );
    await openPane(el, "Files");
    await waitFor(
      () => expect(countOf(runtime.calls, "/s1/files?root=1")).toBe(1),
      { timeout: 3000 },
    );

    await openPane(el, "Chat");
    await openPane(el, "Git");
    await openPane(el, "Files");
    expect(countOf(runtime.calls, "/s1/files")).toBe(1);
    expect(countOf(runtime.calls, "/s1/files?root=1")).toBe(1);

    unmount(el);
  });

  it("shows no error and retries a failed tree read on the next open", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    let attempts = 0;
    const runtime = stubRuntime((url) => {
      if (!url.endsWith("/files?root=1")) return jsonResponse(null);
      attempts += 1;
      // A non-ok status and a thrown request are both a failed read.
      if (attempts === 1)
        return Promise.resolve({ ok: false, json: async () => null });
      if (attempts === 2) return Promise.reject(new Error("offline"));
      return jsonResponse({ files: ["home/a.ts"] });
    });
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });

    await openPane(el, "Files");
    await waitFor(() => expect(attempts).toBe(1), { timeout: 3000 });
    // A failed read keeps the loading copy: no error, nothing stale.
    expect(paneText(el)).toContain("Loading files…");
    expect(paneText(el)).not.toMatch(/error|failed|could not/i);

    await openPane(el, "Chat");
    await openPane(el, "Files");
    await waitFor(() => expect(attempts).toBe(2), { timeout: 3000 });
    expect(paneText(el)).toContain("Loading files…");

    await openPane(el, "Chat");
    await openPane(el, "Files");
    await waitFor(() => expect(attempts).toBe(3), { timeout: 3000 });
    await waitFor(() => expect(paneText(el)).toContain("1 files"), {
      timeout: 3000,
    });

    unmount(el);
  });

  it("retries a tree body that carries no files array", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    let attempts = 0;
    const runtime = stubRuntime((url) => {
      if (!url.endsWith("/files?root=1")) return jsonResponse(null);
      attempts += 1;
      return jsonResponse(attempts === 1 ? {} : { files: ["home/a.ts"] });
    });
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });

    await openPane(el, "Files");
    await waitFor(() => expect(attempts).toBe(1), { timeout: 3000 });
    expect(paneText(el)).toContain("Loading files…");

    await openPane(el, "Chat");
    await openPane(el, "Files");
    await waitFor(() => expect(attempts).toBe(2), { timeout: 3000 });
    await waitFor(() => expect(paneText(el)).toContain("1 files"), {
      timeout: 3000,
    });

    unmount(el);
  });

  it("treats an empty tree as an answer and does not refetch it", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    const runtime = stubRuntime((url) =>
      url.endsWith("/files?root=1")
        ? jsonResponse({ files: [] })
        : jsonResponse(null),
    );
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });

    await openPane(el, "Files");
    await waitFor(
      () => expect(paneText(el)).toContain("No files in this session."),
      { timeout: 3000 },
    );

    await openPane(el, "Chat");
    await openPane(el, "Files");
    expect(countOf(runtime.calls, "/s1/files?root=1")).toBe(1);
    expect(paneText(el)).toContain("No files in this session.");

    unmount(el);
  });

  it("empties the trees and reads the new session after a switch", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    const runtime = stubRuntime((url) => {
      if (!url.endsWith("/files?root=1")) return jsonResponse(null);
      return url.includes("/s2/")
        ? jsonResponse({ files: ["s2/a.ts"] })
        : jsonResponse({ files: ["s1/a.ts", "s1/b.ts"] });
    });
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });
    await openPane(el, "Files");
    await waitFor(() => expect(paneText(el)).toContain("2 files"), {
      timeout: 3000,
    });

    act(() => {
      el.setSession({ sessionId: "s2" });
    });
    await waitFor(
      () => expect(countOf(runtime.calls, "/s2/files?root=1")).toBe(1),
      { timeout: 3000 },
    );
    // The new tree replaces the old one instead of merging with it.
    await waitFor(() => expect(paneText(el)).toContain("1 files"), {
      timeout: 3000,
    });
    expect(paneText(el)).not.toContain("2 files");

    unmount(el);
  });

  it("never paints a tree that resolves after the session switched", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    let release: ((response: unknown) => void) | null = null;
    const runtime = stubRuntime((url) => {
      if (url.endsWith("/s1/files?root=1"))
        return new Promise((resolve) => {
          release = resolve;
        });
      if (url.endsWith("/s2/files?root=1")) return jsonResponse({ files: [] });
      return jsonResponse(null);
    });
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });
    await openPane(el, "Files");
    await waitFor(() => expect(release).not.toBeNull(), { timeout: 3000 });

    act(() => {
      el.setSession({ sessionId: "s2" });
    });
    await waitFor(
      () => expect(paneText(el)).toContain("No files in this session."),
      { timeout: 3000 },
    );

    // The old session's tree arrives late and must not paint over the new one.
    await act(async () => {
      release!({
        ok: true,
        json: async () => ({ files: ["s1/stale.ts", "s1/more.ts"] }),
      });
    });
    expect(paneText(el)).toContain("No files in this session.");
    expect(paneText(el)).not.toContain("2 files");

    unmount(el);
  });

  it("reads the selected file once and does not re-read it on a session update", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    const runtime = stubRuntime((url) => {
      if (url.endsWith("/files?root=1"))
        return jsonResponse({ files: ["home/a.ts"] });
      if (url.includes("/file?path="))
        return jsonResponse({ content: "contents of a" });
      return jsonResponse(null);
    });
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });

    await openPane(el, "Files");
    await clickFile(el, "home/a.ts");

    // The body renders, and the request carries the encoded path and the token
    // in the header only.
    await waitFor(() => expect(paneText(el)).toContain("contents of a"), {
      timeout: 3000,
    });
    const reads = runtime.requests.filter((request) =>
      request.url.includes("/file?path="),
    );
    expect(reads).toEqual([
      {
        url: "http://runtime.test/v1/sessions/s1/file?path=home%2Fa.ts",
        init: { headers: { authorization: "Bearer t" } },
      },
    ]);

    // A session update must not disturb the open preview: the reader keeps one
    // identity, so the preview effect has no reason to run again.
    act(() => {
      el.appendUpdate({ sessionUpdate: "_rig/session_context", status: "idle" });
    });
    await act(async () => undefined);
    expect(
      runtime.requests.filter((request) => request.url.includes("/file?path=")),
    ).toHaveLength(1);
    expect(paneText(el)).toContain("contents of a");

    unmount(el);
  });

  it("reads the open preview from the session that is current at call time", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    const runtime = stubRuntime((url) => {
      if (url.endsWith("/files?root=1"))
        return jsonResponse({ files: ["home/a.ts"] });
      if (url.includes("/file?path="))
        return jsonResponse({ content: "contents of a" });
      return jsonResponse(null);
    });
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });

    await openPane(el, "Files");
    // A preview is open in s1 before the switch.
    await clickFile(el, "home/a.ts");
    const readTo = (sid: string) =>
      runtime.requests.some(
        (request) =>
          request.url ===
          `http://runtime.test/v1/sessions/${sid}/file?path=home%2Fa.ts`,
      );
    await waitFor(() => expect(readTo("s1")).toBe(true), { timeout: 3000 });

    // The switch re-reads the tree, and the still-open preview follows it to
    // the new session's id without another click.
    act(() => {
      el.setSession({ sessionId: "s2" });
    });
    await waitFor(() => expect(readTo("s2")).toBe(true), { timeout: 3000 });

    unmount(el);
  });
});

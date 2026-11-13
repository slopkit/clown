import { act } from "react";
import { fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../src/elements/chat.js";
import type { AcpChatLike } from "../src/v2/ChatV2.js";
import type { ChatSource } from "../src/transport/source.js";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type ChatElement = HTMLElement & {
  connect: (input?: ChatSource | AcpChatLike) => void;
  setSession: (patch: Record<string, unknown>) => void;
  setLayout: (side: string) => void;
  setItems: (items: unknown[]) => void;
  appendUpdate: (update: unknown) => void;
  addAttachment: (attachment: unknown) => void;
  toolRenderers: { name: string }[];
  attachments: unknown[];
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

function detailOf(event: Event): unknown {
  return (event as CustomEvent<unknown>).detail;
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
});

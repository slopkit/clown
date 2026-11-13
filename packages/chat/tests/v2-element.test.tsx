import { act } from "react";
import { fireEvent, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/elements/chat.js";
import type { AcpChatLike } from "../src/v2/ChatV2.js";
import type { ChatSource } from "../src/transport/source.js";

// The real tree renders inside its own shadow root and cannot be selected from
// a test, so the preview read is exercised through a stub that paints one
// button per path and reports the click as a selection.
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

/** Answer runtime requests by URL, and record each one with its init. */
function stubRuntime(answer: (url: string) => Promise<unknown>) {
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

function json(body: unknown): Promise<unknown> {
  return Promise.resolve({ ok: true, json: async () => body });
}

function countOf(calls: string[], suffix: string): number {
  return calls.filter((url) => url.endsWith(suffix)).length;
}

/** The text of the pane the layout shows; the chat chrome is not part of it. */
function paneText(el: ChatElement): string {
  return el.shadowRoot!.querySelector(".pane")?.textContent ?? "";
}

async function openPane(el: ChatElement, label: string): Promise<void> {
  const button = Array.from(el.shadowRoot!.querySelectorAll(".nav-item")).find(
    (item) => item.textContent?.includes(label),
  );
  if (!button) throw new Error(`no ${label} tab`);
  await act(async () => {
    fireEvent.click(button);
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

  it("fetches each tree once per session and keeps it across pane visits", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    const runtime = stubRuntime((url) => {
      if (url.endsWith("/files?root=1")) return json({ files: ["home/a.ts"] });
      if (url.endsWith("/files")) return json({ files: ["src/a.ts"] });
      return json(null);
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
      if (!url.endsWith("/files?root=1")) return json(null);
      attempts += 1;
      // A non-ok status and a thrown request are both a failed read.
      if (attempts === 1)
        return Promise.resolve({ ok: false, json: async () => null });
      if (attempts === 2) return Promise.reject(new Error("offline"));
      return json({ files: ["home/a.ts"] });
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
      if (!url.endsWith("/files?root=1")) return json(null);
      attempts += 1;
      return json(attempts === 1 ? {} : { files: ["home/a.ts"] });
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
      url.endsWith("/files?root=1") ? json({ files: [] }) : json(null),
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
      if (!url.endsWith("/files?root=1")) return json(null);
      return url.includes("/s2/")
        ? json({ files: ["s2/a.ts"] })
        : json({ files: ["s1/a.ts", "s1/b.ts"] });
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
      if (url.endsWith("/s2/files?root=1")) return json({ files: [] });
      return json(null);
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
      if (url.endsWith("/files?root=1")) return json({ files: ["home/a.ts"] });
      if (url.includes("/file?path=")) return json({ content: "contents of a" });
      return json(null);
    });
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });

    await openPane(el, "Files");
    await waitFor(() => expect(fakeTree.paths).toEqual(["home/a.ts"]), {
      timeout: 3000,
    });
    await act(async () => {
      fireEvent.click(
        el.shadowRoot!.querySelector<HTMLElement>(".fake-tree-item")!,
      );
    });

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

  it("reads the file from the session that is current at call time", async () => {
    const el = mount();
    act(() => {
      el.setLayout("none");
    });
    const runtime = stubRuntime((url) => {
      if (url.endsWith("/files?root=1")) return json({ files: ["home/a.ts"] });
      if (url.includes("/file?path=")) return json({ content: "contents of a" });
      return json(null);
    });
    act(() => {
      el.setSession({
        baseUrl: "http://runtime.test",
        sessionId: "s1",
        token: "t",
      });
    });

    await openPane(el, "Files");
    await waitFor(() => expect(fakeTree.paths).toEqual(["home/a.ts"]), {
      timeout: 3000,
    });

    // Switch with the preview open: the next read goes to the new session.
    act(() => {
      el.setSession({ sessionId: "s2" });
    });
    await waitFor(
      () => expect(countOf(runtime.calls, "/s2/files?root=1")).toBe(1),
      { timeout: 3000 },
    );
    await waitFor(() => expect(fakeTree.paths).toEqual(["home/a.ts"]), {
      timeout: 3000,
    });
    await act(async () => {
      fireEvent.click(
        el.shadowRoot!.querySelector<HTMLElement>(".fake-tree-item")!,
      );
    });

    await waitFor(
      () =>
        expect(
          runtime.requests.some(
            (request) =>
              request.url ===
              "http://runtime.test/v1/sessions/s2/file?path=home%2Fa.ts",
          ),
        ).toBe(true),
      { timeout: 3000 },
    );

    unmount(el);
  });
});

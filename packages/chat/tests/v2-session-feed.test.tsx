import { act } from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatV2 } from "../src/v2/ChatV2.tsx";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function jsonResponse(body: unknown): Response {
  return { ok: true, json: async () => body } as Response;
}

function stubFetch() {
  const mock = vi.fn(
    async (_url: RequestInfo | URL, _init?: RequestInit) => jsonResponse(null),
  );
  globalThis.fetch = mock as unknown as typeof fetch;
  return mock;
}

describe("ChatV2 session prop", () => {
  it("replaces the session object when the prop identity changes", async () => {
    const { rerender, container } = render(
      <ChatV2 session={{ agent: "one", repo: "acme/one" }} />,
    );
    await waitFor(() => expect(container.textContent).toContain("acme/one"));

    // The new object omits repo, and the omitted field is gone.
    rerender(<ChatV2 session={{ agent: "two" }} />);
    await waitFor(() => expect(container.textContent).toContain("two"));
    expect(container.textContent).not.toContain("acme/one");
    expect(container.textContent).toContain("repository");
  });

  it("re-reads the session only when a key changes", async () => {
    const fetchMock = stubFetch();
    const { rerender } = render(
      <ChatV2
        session={{
          baseUrl: "http://runtime.test",
          sessionId: "s1",
          agent: "one",
        }}
      />,
    );
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));

    // A new identity with the same keys replaces the object but keeps the
    // reads where they are.
    rerender(
      <ChatV2
        session={{
          baseUrl: "http://runtime.test",
          sessionId: "s1",
          agent: "two",
        }}
      />,
    );
    await act(async () => {});
    expect(fetchMock).toHaveBeenCalledTimes(3);

    rerender(
      <ChatV2
        session={{
          baseUrl: "http://runtime.test",
          sessionId: "s2",
          agent: "two",
        }}
      />,
    );
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(6));
    expect(
      fetchMock.mock.calls.slice(3).map(([url]) => String(url)),
    ).toEqual([
      "http://runtime.test/v1/sessions/s2/context",
      "http://runtime.test/v1/sessions/s2/git/status",
      "http://runtime.test/v1/sessions/s2/git/diff",
    ]);
  });
});

function openContext(container: HTMLElement) {
  const tab = container.querySelector<HTMLButtonElement>(
    'button.nav-item[aria-label="Context"]',
  );
  if (!tab) throw new Error("no Context tab");
  fireEvent.click(tab);
}

describe("ChatV2 context window", () => {
  it("says usage is not reported instead of drawing an empty meter", async () => {
    const { container } = render(<ChatV2 side="right" />);
    openContext(container);
    await waitFor(() =>
      expect(container.textContent).toContain("Context window"),
    );
    expect(container.textContent).toContain("not reported");
    expect(container.textContent).not.toContain("0.0k / 128k");
    expect(container.querySelector(".ctx-usage .meter")).toBeNull();
  });

  it("counts turns and tool calls and reads ACP usage_update", async () => {
    let handle: Parameters<
      NonNullable<Parameters<typeof ChatV2>[0]["onReady"]>
    >[0] | null = null;
    const { container } = render(
      <ChatV2 side="right" onReady={(h) => (handle = h)} />,
    );
    await waitFor(() => expect(handle).not.toBeNull());
    openContext(container);
    act(() => {
      handle!.appendUpdate({
        sessionUpdate: "user_message_chunk",
        _meta: { turnId: "r1" },
        content: { type: "text", text: "fix it" },
      });
      handle!.appendUpdate({
        sessionUpdate: "tool_call",
        _meta: { turnId: "r1" },
        toolCallId: "t1",
        name: "bash",
        status: "in_progress",
      });
      handle!.appendUpdate({
        sessionUpdate: "tool_call_update",
        _meta: { turnId: "r1" },
        toolCallId: "t1",
        status: "completed",
      });
      handle!.appendUpdate({
        sessionUpdate: "tool_call",
        _meta: { turnId: "r1" },
        toolCallId: "t2",
        name: "read",
        status: "completed",
      });
      handle!.appendUpdate({
        sessionUpdate: "usage_update",
        used: 53_000,
        size: 200_000,
      });
    });
    await waitFor(() =>
      expect(container.textContent).toContain("1 turn · 2 tool calls"),
    );
    expect(container.textContent).toContain("53.0k / 200k · 27%");
    const meter = container.querySelector<HTMLElement>(".ctx-usage .meter");
    expect(meter?.getAttribute("aria-valuenow")).toBe("53000");
    // The usage update is session state; it opened no extra turn.
    expect(container.textContent).not.toContain("2 turns");
  });
});

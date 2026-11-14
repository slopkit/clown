import { act } from "react";
import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatV2 } from "../src/v2/ChatV2.js";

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

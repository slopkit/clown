import { afterEach, describe, expect, it, vi } from "vitest";
import {
  requestSessionJson,
  sessionFileReader,
  type FileSession,
} from "../src/v2/files.js";

const session: FileSession = {
  baseUrl: "http://runtime.test",
  sessionId: "s1",
  token: "s3cr3t",
};

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

/** Answer every request with the same body, and hand back the mock to inspect. */
function stubFetch(
  body: () => Promise<unknown>,
  { ok = true }: { ok?: boolean } = {},
) {
  const fetchMock = vi.fn(
    async (_url: RequestInfo | URL, _init?: RequestInit) =>
      ({ ok, json: body }) as unknown as Response,
  );
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

function urlsOf(fetchMock: ReturnType<typeof stubFetch>): string[] {
  return fetchMock.mock.calls.map(([url]) => String(url));
}

describe("requestSessionJson", () => {
  it("sends the session's bearer token and returns the parsed body", async () => {
    const fetchMock = stubFetch(async () => ({ files: ["a.ts"] }));

    await expect(
      requestSessionJson(session, "/files", { root: 1 }),
    ).resolves.toEqual({ files: ["a.ts"] });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://runtime.test/v1/sessions/s1/files?root=1",
      { headers: { authorization: "Bearer s3cr3t" } },
    );
  });

  it("sends no authorization header without a token", async () => {
    const fetchMock = stubFetch(async () => null);

    await requestSessionJson({ ...session, token: undefined }, "/files");
    expect(fetchMock).toHaveBeenCalledWith(
      "http://runtime.test/v1/sessions/s1/files",
      { headers: {} },
    );
  });

  it("never puts the token in the URL", async () => {
    const fetchMock = stubFetch(async () => null);

    await requestSessionJson(session, "/files");
    for (const url of urlsOf(fetchMock)) expect(url).not.toContain("s3cr3t");
  });

  it("sends nothing without a base URL or a session id", async () => {
    const fetchMock = stubFetch(async () => null);

    await expect(
      requestSessionJson({ sessionId: "s1" }, "/files"),
    ).resolves.toBeNull();
    await expect(
      requestSessionJson({ baseUrl: "http://runtime.test" }, "/files"),
    ).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends nothing when there is no fetch to call", async () => {
    globalThis.fetch = undefined as unknown as typeof fetch;

    await expect(requestSessionJson(session, "/files")).resolves.toBeNull();
  });

  it("is null on a non-ok response", async () => {
    stubFetch(async () => ({ files: ["a.ts"] }), { ok: false });

    await expect(requestSessionJson(session, "/files")).resolves.toBeNull();
  });

  it("is null when the request rejects", async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error("offline");
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await expect(requestSessionJson(session, "/files")).resolves.toBeNull();
  });

  it("is null when the body does not parse", async () => {
    stubFetch(async () => {
      throw new SyntaxError("truncated");
    });

    await expect(requestSessionJson(session, "/files")).resolves.toBeNull();
  });

  it("keeps a path with a space, an ampersand, and a hash as one value", async () => {
    const fetchMock = stubFetch(async () => ({ content: "x" }));

    await requestSessionJson(session, "/file", { path: "a b&c#d.txt" });
    expect(urlsOf(fetchMock)).toEqual([
      "http://runtime.test/v1/sessions/s1/file?path=a%20b%26c%23d.txt",
    ]);
    expect(fetchMock.mock.calls[0][1]).toEqual({
      headers: { authorization: "Bearer s3cr3t" },
    });
  });
});

describe("sessionFileReader", () => {
  it("reads the file with the encoded path and the bearer header", async () => {
    const fetchMock = stubFetch(async () => ({ content: "hello" }));
    const read = sessionFileReader(() => session);

    await expect(read("home/src/a b.ts")).resolves.toEqual({
      content: "hello",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://runtime.test/v1/sessions/s1/file?path=home%2Fsrc%2Fa%20b.ts",
      { headers: { authorization: "Bearer s3cr3t" } },
    );
  });

  it("follows a session switch at call time, not at build time", async () => {
    let current: FileSession = session;
    const fetchMock = stubFetch(async () => ({ content: "hello" }));
    const read = sessionFileReader(() => current);

    await read("a.ts");
    current = { ...session, sessionId: "s2" };
    await read("a.ts");

    expect(urlsOf(fetchMock)).toEqual([
      "http://runtime.test/v1/sessions/s1/file?path=a.ts",
      "http://runtime.test/v1/sessions/s2/file?path=a.ts",
    ]);
  });

  it("leaves no preview and no error when the read fails", async () => {
    stubFetch(async () => ({ content: "hello" }), { ok: false });
    await expect(sessionFileReader(() => session)("a.ts")).resolves.toBeNull();

    stubFetch(async () => {
      throw new SyntaxError("truncated");
    });
    await expect(sessionFileReader(() => session)("a.ts")).resolves.toBeNull();
  });
});

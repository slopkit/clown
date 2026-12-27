import { act } from "react";
import { describe, expect, it } from "vitest";
import "../src/elements/chat.tsx";

type ChatElement = HTMLElement & {
  appendUpdate: (update: unknown) => void;
  setSession: (patch: Record<string, unknown>) => void;
};

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

function mount(session?: Record<string, unknown>): ChatElement {
  const el = document.createElement("slopkit-chat") as ChatElement;
  act(() => {
    document.body.appendChild(el);
  });
  if (session) act(() => el.setSession(session));
  return el;
}

function call(el: ChatElement, id: string, name: string, input: unknown, output?: unknown) {
  act(() => {
    el.appendUpdate({
      sessionUpdate: "tool_call",
      toolCallId: id,
      title: name,
      status: "in_progress",
      rawInput: input,
    });
    if (output !== undefined) {
      el.appendUpdate({
        sessionUpdate: "tool_call_update",
        toolCallId: id,
        status: "completed",
        content: [
          {
            type: "content",
            content: {
              type: "text",
              text: typeof output === "string" ? output : JSON.stringify(output),
            },
          },
        ],
      });
    }
  });
}

function click(node: Element | null | undefined) {
  expect(node).toBeTruthy();
  act(() => {
    (node as HTMLElement).click();
  });
}

const REPO = "https://gitlab.example.com/slopkit/agency";

describe("tool cards", () => {
  it("shows an MR comment's body and links the note", () => {
    const el = mount({ repoHref: REPO });
    call(
      el,
      "c1",
      "mr_comment",
      { body: "Two things:\n\n1. **cap** the backoff", images: [{ path: "shots/a.png", caption: "queue" }] },
      { posted: true, noteId: 88121, mrIid: 42, commitSha: "" },
    );
    const root = el.shadowRoot!;
    const link = root.querySelector<HTMLAnchorElement>(".tool-link");
    expect(link?.getAttribute("href")).toBe(`${REPO}/-/merge_requests/42#note_88121`);
    expect(link?.textContent).toContain("!42 · note 88121");
    expect(root.querySelector(".sheet .md strong")?.textContent).toBe("cap");
    expect(root.querySelector(".sheet-shots")?.textContent).toContain("queue");
    expect(root.querySelector(".chip")?.textContent).toBe("posted");
    act(() => el.remove());
  });

  it("matches OpenCode's hyphenated and MCP-prefixed names", () => {
    const el = mount();
    call(el, "w1", "memory-write", { scope: "shared", path: "decisions/a.md", content: "# A\n\nbody" }, { path: "decisions/a.md", committed: true, sha: "a1b2c3d4e5", attempts: 1, error: "" });
    call(el, "w2", "mcp__agency__memory_read", { scope: "role", path: "gotchas.md" }, { content: "- one\n- two", error: "" });
    const root = el.shadowRoot!;
    const cards = root.querySelectorAll(".tool.card");
    expect(cards).toHaveLength(2);
    expect(cards[0].querySelector(".tool-target")?.textContent).toBe("shared · decisions/a.md");
    expect(cards[0].querySelector(".chip")?.textContent).toContain("a1b2c3d");
    expect(cards[0].querySelector(".md h1")?.textContent).toBe("A");
    expect(cards[1].querySelectorAll(".md li")).toHaveLength(2);
    act(() => el.remove());
  });

  it("marks a memory write that did not commit", () => {
    const el = mount();
    call(el, "w1", "memory_write", { scope: "shared", path: "a.md", content: "x" }, { path: "", committed: false, attempts: 3, error: "push rejected" });
    const root = el.shadowRoot!;
    expect(root.querySelector(".tool.card")?.getAttribute("data-state")).toBe("error");
    expect(root.querySelector(".sheet-err")?.textContent).toBe("push rejected");
    act(() => el.remove());
  });

  it("lists a draft's files with their git status and line counts", () => {
    const el = mount({
      repoHref: REPO,
      git: [
        { path: "relay/dispatch.ts", status: "modified" },
        { path: "relay/retry.test.ts", status: "added" },
      ],
      diffs: [{ name: "relay/dispatch.ts", old: "a\nb\n", new: "a\nc\nd\n" }],
    });
    call(
      el,
      "d1",
      "mr_open_draft",
      {
        kind: "task",
        slug: "retry-cap",
        title: "Cap webhook retry backoff",
        paths: ["relay/dispatch.ts", "relay/retry.test.ts"],
        description: "Caps the backoff.",
      },
      { mrIid: 57, webUrl: `${REPO}/-/merge_requests/57`, sourceBranch: "task/retry-cap", labels: [] },
    );
    const root = el.shadowRoot!;
    expect(root.querySelector(".tool-link")?.getAttribute("href")).toBe(`${REPO}/-/merge_requests/57`);
    const rows = Array.from(root.querySelectorAll(".sheet-files li"));
    expect(rows.map((row) => row.querySelector(".st")?.textContent)).toEqual(["M", "A"]);
    expect(rows[0].querySelector(".n")?.textContent).toBe("+2−1");
    expect(root.querySelector(".sheet-meta")?.textContent).toContain("task/retry-cap");
    act(() => el.remove());
  });

  it("draws a status change as two scoped labels", () => {
    const el = mount();
    call(el, "s1", "mr_set_status", { to: "changes-requested" }, { from: "in-review", to: "changes-requested", sideEffects: [] });
    const labels = Array.from(el.shadowRoot!.querySelectorAll(".slabel"));
    expect(labels.map((label) => label.textContent)).toEqual([
      "statusin-review",
      "statuschanges-requested",
    ]);
    expect(labels[1].getAttribute("data-tone")).toBe("orange");
    act(() => el.remove());
  });

  it("shows grep hits by file with the match marked", () => {
    const el = mount();
    call(el, "g1", "memory_grep", { scope: "both", pattern: "retry" }, {
      hits: [
        { path: "decisions/a.md", line: 3, text: "we retry twice" },
        { path: "decisions/a.md", line: 9, text: "no retry on 4xx" },
      ],
      error: "",
    });
    const root = el.shadowRoot!;
    expect(root.querySelectorAll(".sheet-grep li.f")).toHaveLength(1);
    expect(root.querySelectorAll(".sheet-grep mark")).toHaveLength(2);
    expect(root.querySelector(".chip")?.textContent).toBe("2 hits");
    act(() => el.remove());
  });

  it("swaps a card for its raw input and output, only while open", () => {
    const el = mount();
    call(el, "c1", "mr_comment", { body: "hello", images: [{ path: "a.png" }] }, { posted: true, noteId: 1, mrIid: 2 });
    const root = el.shadowRoot!;
    const raw = () => root.querySelector(".tool-raw");
    click(raw());
    expect(raw()?.getAttribute("aria-pressed")).toBe("true");
    const tables = root.querySelectorAll(".raw-view table.kv");
    expect(tables).toHaveLength(2);
    const inputKeys = Array.from(tables[0].querySelectorAll("th")).map((th) => th.textContent);
    expect(inputKeys).toEqual(["body", "images"]);
    expect(tables[0].querySelector(".j-str")?.textContent).toBe('"hello"');
    expect(tables[1].querySelector(".j-bool")?.textContent).toBe("true");
    expect(tables[1].querySelector(".j-num")?.textContent).toBe("1");
    click(root.querySelector(".tool-head"));
    expect(raw()).toBeNull();
    act(() => el.remove());
  });

  it("gives a plain tool a raw view of its input and text output", () => {
    const el = mount();
    act(() => {
      el.appendUpdate({
        sessionUpdate: "tool_call",
        toolCallId: "b1",
        title: "bash",
        status: "in_progress",
        rawInput: { command: "git status", timeout: 1000 },
      });
      el.appendUpdate({
        sessionUpdate: "tool_call_update",
        toolCallId: "b1",
        status: "completed",
        content: [{ type: "content", content: { type: "text", text: " M a.ts" } }],
      });
    });
    const root = el.shadowRoot!;
    expect(root.querySelector(".tool-raw")).toBeNull();
    click(root.querySelector(".tool-head"));
    click(root.querySelector(".tool-raw"));
    expect(root.querySelector(".raw-view .j-num")?.textContent).toBe("1000");
    expect(root.querySelector(".raw-view .raw-text")?.textContent).toBe(" M a.ts");
    act(() => el.remove());
  });

  it("falls back to a key-value table for a tool with no card", () => {
    const el = mount();
    call(el, "x1", "session_subscribe", { project: "slopkit/agency", object: "mr", mrIid: 42 }, { subscribed: true });
    const root = el.shadowRoot!;
    click(root.querySelector(".tool-head"));
    const keys = Array.from(root.querySelectorAll(".sheet table.kv th")).map((th) => th.textContent);
    expect(keys).toEqual(["project", "object", "mrIid"]);
    act(() => el.remove());
  });
  it("links what the tool's result points at, with no session project", () => {
    const el = mount();
    const mr = "https://gitlab.example.com/g/p/-/merge_requests/42";
    call(el, "s1", "mr_set_status", { to: "in-review" }, { from: "draft", to: "in-review", sideEffects: [], webUrl: mr });
    call(el, "m1", "memory_write", { scope: "shared", path: "a.md", content: "x" }, {
      path: "shared/a.md",
      committed: true,
      sha: "abcdef123456",
      attempts: 1,
      error: "",
      fileUrl: "https://gitlab.example.com/g/memory/-/blob/abcdef123456/shared/a.md",
      commitUrl: "https://gitlab.example.com/g/memory/-/commit/abcdef123456",
    });
    call(el, "p1", "git_push_branch", { commitMessage: "m", paths: ["a"], branch: "task/x" }, {
      pushed: true,
      reason: "",
      branch: "task/x",
      files: ["a"],
      removed: [],
      branchUrl: "https://gitlab.example.com/g/p/-/tree/task/x",
    });
    const links = Array.from(el.shadowRoot!.querySelectorAll<HTMLAnchorElement>(".tool-link"));
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["!42", mr],
      ["shared · shared/a.md", "https://gitlab.example.com/g/memory/-/blob/abcdef123456/shared/a.md"],
      ["task/x", "https://gitlab.example.com/g/p/-/tree/task/x"],
    ]);
    expect(el.shadowRoot!.querySelector("a.chip-link")?.getAttribute("href")).toBe(
      "https://gitlab.example.com/g/memory/-/commit/abcdef123456",
    );
    act(() => el.remove());
  });
  it("reads slopkit/mem's MCP tools and their text replies as memory cards", () => {
    const el = mount();
    call(el, "m1", "mcp__memory__read", { scope: "shared", path: "index.md" }, "# Index\n\n- [a](a.md)");
    call(el, "m2", "mcp__memory__write", { scope: "role", path: "notes.md", content: "token here" }, "wrote roles/developer/notes.md\nmem: redacted gitlab-token\n");
    call(el, "m3", "mcp__memory__grep", { scope: "both", pattern: "retry" }, "shared/a.md:3:we retry twice\nshared/a.md:9:no retry on 4xx\nroles/developer/b.md:1:retry\n… 4 more matches; narrow the pattern\n");
    call(el, "m4", "mcp__memory__list", { scope: "shared" }, "shared/a.md\nshared/index.md\n");
    const root = el.shadowRoot!;
    const cards = root.querySelectorAll(".tool.card");
    expect(cards).toHaveLength(4);
    expect(cards[0].querySelector(".tool-name")?.textContent).toBe("memory_read");
    expect(cards[0].querySelector(".md h1")?.textContent).toBe("Index");
    expect(cards[1].querySelector(".tool-target")?.textContent).toBe("role · roles/developer/notes.md");
    expect(cards[1].querySelector(".chip")?.textContent).toBe("redacted gitlab-token");
    expect(cards[2].querySelectorAll(".sheet-grep li.f")).toHaveLength(2);
    expect(cards[2].querySelectorAll(".sheet-grep mark")).toHaveLength(3);
    expect(cards[2].querySelector(".chip")?.textContent).toBe("7 hits, 3 shown");
    expect(cards[3].querySelector(".chip")?.textContent).toBe("2 files");
    act(() => el.remove());
  });
});

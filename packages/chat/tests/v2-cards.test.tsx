import { act } from "react";
import { describe, expect, it } from "vitest";
import "../src/elements/chat.tsx";
import {
  Card,
  Chip,
  FileList,
  fileRow,
  IconMerge,
  inputOf,
  MarkdownBody,
  registerTool,
  resultError,
  resultOf,
  str,
  strings,
  useToolEnv,
  type ToolSingleProps,
} from "../src/cards.ts";

type ChatElement = HTMLElement & {
  appendUpdate: (update: unknown) => void;
  setSession: (patch: Record<string, unknown>) => void;
};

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

/** The card of a product's own tool, made as a product makes it. */
function DeployCard({ tool }: ToolSingleProps) {
  const session = useToolEnv();
  const input = inputOf(tool);
  const result = resultOf(tool);
  const rows = strings(input.paths).map((path) => fileRow(session, path));
  return (
    <Card
      tool={tool}
      icon={IconMerge}
      target={str(input.app)}
      chips={result.live === true ? <Chip tone="ok">live</Chip> : null}
      error={resultError(result)}
    >
      <FileList rows={rows} label="Files" />
      <MarkdownBody text={str(input.notes) ?? ""} />
    </Card>
  );
}

registerTool("acme_deploy", { single: DeployCard });

describe("tool cards", () => {
  it("shows a product's own card, however the harness spells the tool", () => {
    const el = mount();
    const input = { app: "shop", notes: "**ship** it" };
    call(el, "d1", "acme_deploy", input, { live: true });
    call(el, "d2", "acme-deploy", input, { live: true });
    call(el, "d3", "mcp__acme__deploy", input, { live: true });
    const cards = Array.from(el.shadowRoot!.querySelectorAll(".tool.card"));
    expect(cards.map((card) => card.querySelector(".tool-name")?.textContent)).toEqual([
      "acme_deploy",
      "acme-deploy",
      "acme_deploy",
    ]);
    for (const card of cards) {
      expect(card.querySelector(".tool-target")?.textContent).toBe("shop");
      expect(card.querySelector(".chip")?.textContent).toBe("live");
      expect(card.querySelector(".sheet .md strong")?.textContent).toBe("ship");
    }
    act(() => el.remove());
  });

  it("marks a card whose result reports an error", () => {
    const el = mount();
    call(el, "d1", "acme_deploy", { app: "shop" }, { live: false, error: "push rejected" });
    const root = el.shadowRoot!;
    expect(root.querySelector(".tool.card")?.getAttribute("data-state")).toBe("error");
    expect(root.querySelector(".sheet-err")?.textContent).toBe("push rejected");
    act(() => el.remove());
  });

  it("lists files with their git status and line counts", () => {
    const el = mount({
      git: [
        { path: "relay/dispatch.ts", status: "modified" },
        { path: "relay/retry.test.ts", status: "added" },
      ],
      diffs: [{ name: "relay/dispatch.ts", old: "a\nb\n", new: "a\nc\nd\n" }],
    });
    call(el, "d1", "acme_deploy", { paths: ["relay/dispatch.ts", "relay/retry.test.ts"] }, { live: true });
    const rows = Array.from(el.shadowRoot!.querySelectorAll(".sheet-files li"));
    expect(rows.map((row) => row.querySelector(".st")?.textContent)).toEqual(["M", "A"]);
    expect(rows[0].querySelector(".n")?.textContent).toBe("+2−1");
    act(() => el.remove());
  });

  it("swaps a card for its raw input and output, only while open", () => {
    const el = mount();
    call(el, "c1", "acme_deploy", { app: "hello", paths: ["a.png"] }, { live: true, id: 1 });
    const root = el.shadowRoot!;
    const raw = () => root.querySelector(".tool-raw");
    click(raw());
    expect(raw()?.getAttribute("aria-pressed")).toBe("true");
    const tables = root.querySelectorAll(".raw-view table.kv");
    expect(tables).toHaveLength(2);
    const inputKeys = Array.from(tables[0].querySelectorAll("th")).map((th) => th.textContent);
    expect(inputKeys).toEqual(["app", "paths"]);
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
    call(el, "x1", "session_subscribe", { project: "acme/shop", object: "ticket", id: 42 }, { subscribed: true });
    const root = el.shadowRoot!;
    click(root.querySelector(".tool-head"));
    const keys = Array.from(root.querySelectorAll(".sheet table.kv th")).map((th) => th.textContent);
    expect(keys).toEqual(["project", "object", "id"]);
    act(() => el.remove());
  });
});

import { describe, expect, it } from "vitest";
import type { Attachment } from "../src/v2/types.ts";
import {
  applyUpdate,
  applyUpdates,
  createSessionState,
  enqueuePrompt,
  flushQueue,
  finishRunning,
  gitEntriesFrom,
  makePrompt,
  mergeRemote,
  mergeRigUpdate,
  mergeSessionContext,
  normalizeGitStatus,
  parseToolCall,
  parseUnifiedDiff,
  removeQueued,
  renameTurn,
  startPrompt,
  transcriptStats,
  usageFrom,
  type SessionState,
} from "../src/v2/session.ts";
import type { SessionInfo } from "../src/v2/types.ts";

const attachment: Attachment = {
  id: "a1",
  kind: "element",
  label: "button",
  selector: "main > button",
  html: "<button>Go</button>",
  w: 80,
  h: 32,
};

function add(
  state: SessionState,
  text: string,
): { state: SessionState; id: string } {
  const base = makePrompt(state, text, []);
  return { state: startPrompt(base.state, base.prompt), id: base.prompt.id };
}

describe("finishRunning", () => {
  it("marks running turns done and leaves finished turns alone", () => {
    let state = createSessionState();
    state = add(state, "one").state;
    state = add(state, "two").state;
    // The first turn already finished; only the second is running.
    state = {
      ...state,
      turns: state.turns.map((turn, index) =>
        index === 0 ? { ...turn, state: "done" as const } : turn,
      ),
    };
    state = finishRunning(state);
    expect(state.turns.map((turn) => turn.state)).toEqual(["done", "done"]);
  });

  it("returns the same state when no turn is running", () => {
    const state = createSessionState();
    expect(finishRunning(state)).toBe(state);
  });
});

describe("session queue", () => {  it("starts a running turn from a prompt", () => {
    const { state } = add(createSessionState(), "hello");
    expect(state.turns).toHaveLength(1);
    expect(state.turns[0].text).toBe("hello");
    expect(state.turns[0].state).toBe("running");
  });

  it("queues prompts and restores text plus attachments on removal", () => {
    let { state } = add(createSessionState(), "first");
    const queued = makePrompt(state, "second", [attachment]);
    state = enqueuePrompt(queued.state, queued.prompt);
    expect(state.queue).toHaveLength(1);

    const removed = removeQueued(state, 0);
    expect(removed.state.queue).toHaveLength(0);
    expect(removed.restored?.text).toBe("second");
    expect(removed.restored?.attachments).toHaveLength(1);
  });

  it("flushes the queue into a single joined prompt", () => {
    let state = createSessionState();
    const first = makePrompt(state, "one", []);
    state = enqueuePrompt(first.state, first.prompt);
    const second = makePrompt(state, "two", [attachment]);
    state = enqueuePrompt(second.state, second.prompt);

    const flushed = flushQueue(state);
    expect(flushed.prompt?.text).toBe("one\ntwo");
    expect(flushed.prompt?.attachments).toHaveLength(1);
    expect(flushed.state.queue).toHaveLength(0);
    expect(flushed.state.turns).toHaveLength(1);
    expect(flushed.state.turns[0].state).toBe("running");
  });
});

describe("acp update mapping", () => {
  it("merges consecutive assistant chunks into one entry", () => {
    let { state } = add(createSessionState(), "hi");
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "one " },
    });
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "two" },
    });
    expect(state.turns[0].entries).toHaveLength(1);
    expect(state.turns[0].entries[0]).toMatchObject({
      kind: "assistant",
      text: "one two",
    });
  });

  it("routes updates to a turn by _meta.turnId", () => {
    let { state } = add(createSessionState(), "first");
    const second = add(state, "second");
    state = second.state;
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "second answer" },
      _meta: { turnId: second.id },
    });
    expect(state.turns[1].entries[0]).toMatchObject({
      kind: "assistant",
      text: "second answer",
    });
    expect(state.turns[0].entries).toHaveLength(0);
  });

  it("patches a tool call across tool_call and tool_call_update", () => {
    let { state } = add(createSessionState(), "run");
    state = applyUpdate(state, {
      sessionUpdate: "tool_call",
      toolCallId: "t1",
      name: "bash",
      title: "bun test",
      status: "in_progress",
    });
    state = applyUpdate(state, {
      sessionUpdate: "tool_call_update",
      toolCallId: "t1",
      status: "completed",
      content: [{ type: "text", text: "5 pass" }],
    });
    const entry = state.turns[0].entries[0];
    expect(entry.kind).toBe("tool");
    if (entry.kind === "tool") {
      expect(entry.tool.status).toBe("done");
      expect(entry.tool.output).toBe("5 pass");
    }
  });

  it("maps a plan update to a checklist", () => {
    let { state } = add(createSessionState(), "plan");
    state = applyUpdate(state, {
      sessionUpdate: "plan",
      entries: [
        { content: "step one", status: "completed" },
        { content: "step two", status: "in_progress" },
        { content: "step three", status: "pending" },
      ],
    });
    const entry = state.turns[0].entries[0];
    expect(entry.kind).toBe("plan");
    if (entry.kind === "plan") {
      expect(entry.steps.map((step) => step.s)).toEqual([
        "done",
        "active",
        "todo",
      ]);
    }
  });

  it("fills a replayed user chunk and keeps the rig notification out", () => {
    // A replay has no running turn, so the chunk creates its own turn.
    const afterUser = applyUpdate(createSessionState(), {
      sessionUpdate: "user_message_chunk",
      content: { type: "text", text: "hi" },
      _meta: { turnId: "t1" },
    });
    expect(afterUser.turns).toHaveLength(1);
    expect(afterUser.turns[0].id).toBe("t1");
    expect(afterUser.turns[0].text).toBe("hi");
    expect(afterUser.turns[0].entries).toHaveLength(0);
    // A historical turn is done, so `main`'s busy affordance does not spin on
    // it forever.
    expect(afterUser.turns[0].state).toBe("done");
    const afterRig = applyUpdate(afterUser, {
      sessionUpdate: "_rig/git_status",
      git: [{ path: "a.ts", status: "modified" }],
    });
    expect(afterRig.turns[0].entries).toHaveLength(0);
    expect(afterRig.turns[0].text).toBe("hi");
  });

  it("keeps an idle session idle for an update it has nothing to show for", () => {
    const idle = createSessionState();
    for (const sessionUpdate of ["available_commands_update", "current_mode_update"]) {
      expect(applyUpdate(idle, { sessionUpdate }).turns).toEqual([]);
      expect(applyUpdate(idle, { sessionUpdate, _meta: { turnId: "t1" } }).turns).toEqual([]);
    }
  });

  it("drops a user chunk that carries no text", () => {
    // `turnIdOf` reads `_meta.turnId`; a producer that does not stamp replayed
    // chunks, or a stray partial chunk, must not leave an empty user bubble.
    expect(
      applyUpdate(createSessionState(), {
        sessionUpdate: "user_message_chunk",
        content: { type: "text", text: "" },
        _meta: { turnId: "t1" },
      }).turns,
    ).toHaveLength(0);
    expect(
      applyUpdate(createSessionState(), {
        sessionUpdate: "user_message_chunk",
      }).turns,
    ).toHaveLength(0);
  });

  it("gives an unstamped replayed chunk its own done turn", () => {
    const state = applyUpdate(createSessionState(), {
      sessionUpdate: "user_message_chunk",
      content: { type: "text", text: "hi" },
    });
    expect(state.turns).toHaveLength(1);
    expect(state.turns[0].text).toBe("hi");
    expect(state.turns[0].state).toBe("done");
  });

  it("keeps a live prompt single when the rig chunk arrives", () => {
    // The echo is re-keyed to the runtime's turn id when `session/prompt`
    // resolves, so the live chunk finds it by id and fills nothing new.
    const { state, id } = add(createSessionState(), "hi");
    const rekeyed = renameTurn(state, id, "t1");
    const afterUser = applyUpdate(rekeyed, {
      sessionUpdate: "user_message_chunk",
      content: { type: "text", text: "hi" },
      _meta: { turnId: "t1" },
    });
    expect(afterUser.turns).toHaveLength(1);
    expect(afterUser.turns[0].text).toBe("hi");
    expect(afterUser.turns[0].entries).toHaveLength(0);
  });

  it("adopts the runtime id when the chunk beats the prompt response", () => {
    // The runtime streams as soon as the turn is admitted, so the live chunk
    // can arrive while the echo still carries its internal id. It must adopt
    // the id onto the echo, not start a second turn for the round trip.
    const { state, id } = add(createSessionState(), "hi");
    const afterUser = applyUpdate(state, {
      sessionUpdate: "user_message_chunk",
      content: { type: "text", text: "hi" },
      _meta: { turnId: "t1" },
    });
    expect(afterUser.turns.map((turn) => [turn.id, turn.text])).toEqual([
      ["t1", "hi"],
    ]);
    // The later response's rename is then a no-op.
    expect(renameTurn(afterUser, id, "t1")).toBe(afterUser);
  });

  it("keeps replayed history its own turn when it arrives mid-live-turn", () => {
    // A replayed prompt whose id the live echo does not own, and whose text
    // differs from the echo's, is history — not the running turn.
    const { state } = add(createSessionState(), "live");
    const afterUser = applyUpdate(state, {
      sessionUpdate: "user_message_chunk",
      content: { type: "text", text: "older" },
      _meta: { turnId: "t0" },
    });
    expect(afterUser.turns.map((turn) => [turn.id, turn.text])).toEqual([
      ["p1", "live"],
      ["t0", "older"],
    ]);
  });

  it("gives each replayed turn its own turn, in order", () => {
    // Mirrors the runtime's `load_replays_one_user_chunk_per_prompt_in_order`:
    // every chunk of a turn carries that turn's id.
    const state = applyUpdates(createSessionState(), [
      { sessionUpdate: "user_message_chunk", content: { type: "text", text: "first" }, _meta: { turnId: "t1" } },
      { sessionUpdate: "agent_thought_chunk", content: { type: "text", text: "thinking first" }, _meta: { turnId: "t1" } },
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "answer first" }, _meta: { turnId: "t1" } },
      { sessionUpdate: "user_message_chunk", content: { type: "text", text: "second" }, _meta: { turnId: "t2" } },
      { sessionUpdate: "agent_thought_chunk", content: { type: "text", text: "thinking second" }, _meta: { turnId: "t2" } },
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "answer second" }, _meta: { turnId: "t2" } },
    ]);
    expect(state.turns.map((turn) => [turn.id, turn.text])).toEqual([
      ["t1", "first"],
      ["t2", "second"],
    ]);
    expect(state.turns[0].entries.map((entry) => entry.kind)).toEqual([
      "thought",
      "assistant",
    ]);
    expect(state.turns[1].entries.map((entry) => entry.kind)).toEqual([
      "thought",
      "assistant",
    ]);
  });

  it("keeps a replayed turn with the same prompt text separate", () => {
    // Text equality is not turn identity. `session/load` replays the whole
    // transcript before it responds, and the client does not send
    // `session/prompt` until that resolves, so replayed history is always
    // applied before the live echo exists. A replayed prompt that reads the
    // same as the text the user later types stays its own turn and its entries
    // stay with it.
    const replayed = applyUpdates(createSessionState(), [
      { sessionUpdate: "user_message_chunk", content: { type: "text", text: "yes" }, _meta: { turnId: "t0" } },
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "old answer" }, _meta: { turnId: "t0" } },
    ]);
    expect(replayed.turns.map((turn) => [turn.id, turn.text, turn.state])).toEqual([
      ["t0", "yes", "done"],
    ]);

    const { state, id } = add(replayed, "yes");
    const live = applyUpdates(state, [
      { sessionUpdate: "user_message_chunk", content: { type: "text", text: "yes" }, _meta: { turnId: "t1" } },
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "live answer" }, _meta: { turnId: "t1" } },
    ]);
    expect(live.turns.map((turn) => [turn.id, turn.text, turn.state])).toEqual([
      ["t0", "yes", "done"],
      ["t1", "yes", "running"],
    ]);
    expect(live.turns[0].entries).toMatchObject([{ text: "old answer" }]);
    expect(live.turns[1].entries).toMatchObject([{ text: "live answer" }]);
    expect(renameTurn(live, id, "t1")).toBe(live);
  });

  it("does not adopt a replayed id onto a text-less live echo", () => {
    // An attachment-only prompt has no text. A replayed prompt arriving while
    // that echo waits must keep its own turn rather than become the live one.
    const { state } = add(createSessionState(), "");
    const after = applyUpdates(state, [
      { sessionUpdate: "user_message_chunk", content: { type: "text", text: "older prompt" }, _meta: { turnId: "t0" } },
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "old answer" }, _meta: { turnId: "t0" } },
    ]);
    expect(after.turns.map((turn) => [turn.id, turn.text, turn.state])).toEqual([
      ["p1", "", "running"],
      ["t0", "older prompt", "done"],
    ]);
    expect(after.turns[1].entries).toMatchObject([{ text: "old answer" }]);
  });

  it("keeps the live turn when the replay of the same text arrives later", () => {
    const { state } = add(createSessionState(), "yes");
    const after = applyUpdates(state, [
      { sessionUpdate: "user_message_chunk", content: { type: "text", text: "yes" }, _meta: { turnId: "t1" } },
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "live answer" }, _meta: { turnId: "t1" } },
      { sessionUpdate: "user_message_chunk", content: { type: "text", text: "yes" }, _meta: { turnId: "t0" } },
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "old answer" }, _meta: { turnId: "t0" } },
    ]);
    expect(after.turns.map((turn) => [turn.id, turn.text])).toEqual([
      ["t1", "yes"],
      ["t0", "yes"],
    ]);
    expect(after.turns[0].entries).toMatchObject([{ text: "live answer" }]);
    expect(after.turns[1].entries).toMatchObject([{ text: "old answer" }]);
  });

  it("renames a turn to the runtime's id", () => {
    const { state, id } = add(createSessionState(), "hi");
    const renamed = renameTurn(state, id, "t9");
    expect(renamed.turns[0].id).toBe("t9");
    expect(renamed.turns[0].text).toBe("hi");
    // The awaiting mark is consumed by the rename.
    expect(renamed.awaitingId).toBeUndefined();
    expect(renameTurn(state, "missing", "t9")).toBe(state);
    // Renaming to the id the echo already carries just clears the mark.
    expect(renameTurn(state, id, id).awaitingId).toBeUndefined();
  });

  it("folds the echo into a turn the runtime id already owns", () => {
    // The runtime streams as soon as the turn is admitted, so a live chunk can
    // land before `session/prompt` resolves and create the turn under its own
    // id. Renaming the echo must merge, not duplicate.
    const { state, id } = add(createSessionState(), "hi");
    const withLive = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "hey" },
      _meta: { turnId: "t1" },
    });
    expect(withLive.turns.map((turn) => turn.id)).toEqual([id, "t1"]);
    const merged = renameTurn(withLive, id, "t1");
    expect(merged.turns).toHaveLength(1);
    expect(merged.turns[0].id).toBe("t1");
    expect(merged.turns[0].text).toBe("hi");
    expect(merged.turns[0].entries).toMatchObject([{ text: "hey" }]);
  });

  it("applies an array of updates in order", () => {
    const { state } = add(createSessionState(), "hi");
    const next = applyUpdates(state, [
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "a" } },
      { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "b" } },
    ]);
    expect(next.turns[0].entries[0]).toMatchObject({ text: "ab" });
  });

  it("maps an error chunk to an error entry with the chunk text", () => {
    let { state } = add(createSessionState(), "run");
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "provider exploded" },
      _meta: { error: true },
    });
    expect(state.turns[0].entries).toHaveLength(1);
    expect(state.turns[0].entries[0]).toMatchObject({
      kind: "error",
      text: "provider exploded",
    });
  });

  it("treats a string error marker as the marker, not the message", () => {
    let { state } = add(createSessionState(), "run");
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "rate limited" },
      _meta: { error: "429" },
    });
    expect(state.turns[0].entries[0]).toMatchObject({
      kind: "error",
      text: "rate limited",
    });
  });

  it("does not merge an error entry into a preceding assistant entry", () => {
    let { state } = add(createSessionState(), "run");
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "partial answer" },
    });
    state = applyUpdate(state, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "provider exploded" },
      _meta: { error: true },
    });
    expect(state.turns[0].entries.map((entry) => entry.kind)).toEqual([
      "assistant",
      "error",
    ]);
  });
});

describe("tool call parsing", () => {
  it("reads an ACP diff content block", () => {
    const call = parseToolCall(
      {
        toolCallId: "t9",
        name: "edit",
        status: "completed",
        content: [
          { type: "diff", path: "src/a.ts", oldText: "old", newText: "new" },
        ],
      },
      "fallback",
    );
    expect(call.diff).toEqual({ path: "src/a.ts", oldText: "old", newText: "new" });
    expect(call.status).toBe("done");
  });

  it("falls back to kind when no name is present", () => {
    const call = parseToolCall({ kind: "read", status: "in_progress" }, "x");
    expect(call.name).toBe("read");
    expect(call.kind).toBe("read");
  });

  it("synthesizes a diff from an edit tool's raw input", () => {
    const call = parseToolCall(
      {
        toolCallId: "t1",
        name: "Edit",
        kind: "edit",
        status: "completed",
        rawInput: { file_path: "src/a.ts", old_string: "old", new_string: "new" },
      },
      "fallback",
    );
    expect(call.diff).toEqual({
      path: "src/a.ts",
      oldText: "old",
      newText: "new",
    });
  });

  it("synthesizes an add-only diff from a write tool's content", () => {
    const call = parseToolCall(
      { name: "write", rawInput: { filePath: "src/new.ts", content: "hello" } },
      "fallback",
    );
    expect(call.diff).toEqual({
      path: "src/new.ts",
      oldText: "",
      newText: "hello",
    });
  });

  it("does not synthesize a diff for unrelated tools", () => {
    const call = parseToolCall(
      { name: "bash", rawInput: { path: "src/a.ts", content: "echo" } },
      "fallback",
    );
    expect(call.diff).toBeUndefined();
  });

  it("reads a Flue tool name in the title without repeating it as a target", () => {
    const call = parseToolCall(
      {
        title: "bash",
        status: "in_progress",
        rawInput: { command: "ls -la /home" },
      },
      "fallback",
    );
    expect(call.name).toBe("bash");
    expect(call.title).toBeUndefined();
    expect(call.input).toEqual({ command: "ls -la /home" });
  });

  it("reads an OpenCode command title with only a kind", () => {
    const call = parseToolCall(
      {
        title: "ls -la /home",
        kind: "execute",
        status: "completed",
        rawInput: { command: "ls -la /home" },
      },
      "fallback",
    );
    expect(call.name).toBe("bash");
    expect(call.title).toBe("ls -la /home");
  });

  it("canonicalizes a human title into a tool label", () => {
    const call = parseToolCall(
      { name: "Read", title: "Read src/a.ts", status: "completed" },
      "fallback",
    );
    expect(call.name).toBe("read");
    expect(call.title).toBe("src/a.ts");
  });

  it("keeps an unknown tool's name and title", () => {
    const call = parseToolCall(
      { name: "spec_split_to_plans", title: "spec_split_to_plans" },
      "fallback",
    );
    expect(call.name).toBe("spec_split_to_plans");
    expect(call.title).toBeUndefined();
  });

  it("labels every built-in tool the same way for Flue and OpenCode", () => {
    const cases: Array<{
      rec: Record<string, unknown>;
      name: string;
      title?: string;
    }> = [
      {
        rec: { title: "bash", rawInput: { command: "ls" } },
        name: "bash",
      },
      {
        rec: { title: "ls", kind: "execute", rawInput: { command: "ls" } },
        name: "bash",
        title: "ls",
      },
      {
        rec: { title: "read", rawInput: { file_path: "a.ts" } },
        name: "read",
      },
      {
        rec: { title: "a.ts", kind: "read", rawInput: { file_path: "a.ts" } },
        name: "read",
        title: "a.ts",
      },
      {
        rec: { title: "grep", rawInput: { pattern: "foo" } },
        name: "grep",
      },
      {
        rec: { title: "foo", kind: "search", rawInput: { pattern: "foo" } },
        name: "grep",
        title: "foo",
      },
      {
        rec: {
          title: "edit",
          rawInput: { path: "a.ts", old_string: "x", new_string: "y" },
        },
        name: "edit",
      },
      {
        rec: {
          title: "a.ts",
          kind: "edit",
          rawInput: { path: "a.ts", old_string: "x", new_string: "y" },
        },
        name: "edit",
        title: "a.ts",
      },
    ];
    for (const { rec, name, title } of cases) {
      const call = parseToolCall({ ...rec, status: "completed" }, "x");
      expect(call.name).toBe(name);
      expect(call.title).toBe(title);
    }
  });

  it("reads the exit code from a completed shell call", () => {
    const call = parseToolCall(
      {
        name: "bash",
        status: "completed",
        rawOutput: { metadata: { exit: 2 } },
      },
      "fallback",
    );
    expect(call.exitCode).toBe(2);
  });

  it("keeps a zero exit code as a success", () => {
    const call = parseToolCall(
      {
        name: "bash",
        status: "completed",
        rawOutput: { metadata: { exit: 0 } },
      },
      "fallback",
    );
    expect(call.exitCode).toBe(0);
  });

  it("keeps the error text of a failed call as its output", () => {
    const call = parseToolCall(
      { name: "bash", status: "failed", error: "command exited with code 1" },
      "fallback",
    );
    expect(call.status).toBe("error");
    expect(call.exitCode).toBe(1);
    expect(call.output).toBe("command exited with code 1");
  });

  it("keeps Claude Code's tool name through updates that carry it only in _meta", () => {
    // claude-agent-acp sends `name` on the first tool_call only; its updates
    // name the tool in `_meta.claudeCode.toolName` next to a title.
    const state = applyUpdates(createSessionState(), [
      {
        sessionUpdate: "tool_call",
        toolCallId: "c1",
        name: "mcp__memory__read",
        title: "mcp__memory__read",
        kind: "other",
        status: "pending",
        rawInput: { path: "index.md" },
        _meta: { claudeCode: { toolName: "mcp__memory__read" } },
      },
      {
        sessionUpdate: "tool_call_update",
        toolCallId: "c1",
        title: "Read memory index",
        status: "completed",
        content: [{ type: "content", content: { type: "text", text: "# Index" } }],
        _meta: { claudeCode: { toolName: "mcp__memory__read" } },
      },
      {
        sessionUpdate: "tool_call_update",
        toolCallId: "c2",
        title: "ls -la",
        kind: "execute",
        status: "completed",
        rawInput: { command: "ls -la" },
        _meta: { claudeCode: { toolName: "Bash" } },
      },
    ]);
    const tools = state.turns[0].entries.flatMap((entry) =>
      entry.kind === "tool" ? [entry.tool] : [],
    );
    expect(tools.map((tool) => [tool.name, tool.title])).toEqual([
      ["mcp__memory__read", "Read memory index"],
      ["bash", "ls -la"],
    ]);
  });
});

describe("session payload translations", () => {
  const base: SessionInfo = { agent: "local", repo: "acme/site" };

  it("reads a context pair array and an object map the same way", () => {
    expect(
      mergeSessionContext(base, { context: [["model", "opus"]] }).context,
    ).toEqual([["model", "opus"]]);
    expect(
      mergeSessionContext(base, { context: { model: "opus" } }).context,
    ).toEqual([["model", "opus"]]);
  });

  it("stringifies a non-string value in a context object map", () => {
    const merged = mergeSessionContext(base, { context: { turns: 3 } });
    expect(merged.context).toEqual([["turns", "3"]]);
  });

  it("leaves the context alone for a malformed payload", () => {
    const seeded: SessionInfo = { ...base, context: [["model", "opus"]] };
    expect(mergeSessionContext(seeded, { context: "nope" }).context).toEqual([
      ["model", "opus"],
    ]);
  });

  it("keeps the fields a context payload omits", () => {
    const merged = mergeSessionContext(base, { branch: "feature/x" });
    expect(merged.agent).toBe("local");
    expect(merged.branch).toBe("feature/x");
  });

  it("maps porcelain codes to the element statuses", () => {
    expect(normalizeGitStatus("A ")).toBe("added");
    expect(normalizeGitStatus("C ")).toBe("added");
    expect(normalizeGitStatus(" M")).toBe("modified");
    expect(normalizeGitStatus("D ")).toBe("deleted");
    expect(normalizeGitStatus("R ")).toBe("renamed");
    expect(normalizeGitStatus("??")).toBe("untracked");
    expect(normalizeGitStatus("!!")).toBe("ignored");
    expect(normalizeGitStatus("XY")).toBe("modified");
  });

  it("accepts the entries, git, and bare-array git payloads", () => {
    const entries = [{ path: "src/one.ts", status: "M" }];
    const expected = {
      git: [{ path: "src/one.ts", status: "modified" }],
      paths: ["src/one.ts"],
    };
    expect(gitEntriesFrom({ entries })).toEqual(expected);
    expect(gitEntriesFrom({ git: entries })).toEqual(expected);
    expect(gitEntriesFrom(entries)).toEqual(expected);
  });

  it("skips a git entry without a path", () => {
    expect(
      gitEntriesFrom([
        { status: "M" },
        { path: "src/one.ts", status: "A" },
      ]),
    ).toEqual({
      git: [{ path: "src/one.ts", status: "added" }],
      paths: ["src/one.ts"],
    });
  });

  it("reconstructs per-file text from a multi-file unified diff", () => {
    const diff = [
      "diff --git a/src/one.ts b/src/one.ts",
      "index 111..222 100644",
      "--- a/src/one.ts",
      "+++ b/src/one.ts",
      "@@ -1,2 +1,2 @@",
      " keep",
      "-old",
      "+new",
      "\\ No newline at end of file",
      "diff --git a/old.ts b/renamed.ts",
      "similarity index 100%",
      "rename from old.ts",
      "rename to renamed.ts",
    ].join("\n");
    expect(parseUnifiedDiff(diff)).toEqual([
      { name: "src/one.ts", old: "keep\nold", new: "keep\nnew" },
      { name: "renamed.ts", old: "", new: "" },
    ]);
  });

  it("reads a structured files payload from the REST diff", () => {
    const merged = mergeRemote(base, { agent: "remote" }, null, {
      files: [{ path: "src/one.ts", oldText: "1", newText: "2" }],
    });
    expect(merged.agent).toBe("remote");
    expect(merged.diffs).toEqual([
      { name: "src/one.ts", old: "1", new: "2" },
    ]);
  });

  it("turns untracked names into empty diffs on the rig route", () => {
    const merged = mergeRigUpdate(base, {
      sessionUpdate: "_rig/file_diff",
      diff: { diff: "", untracked: ["new.ts"] },
    });
    expect(merged.diffs).toEqual([{ name: "new.ts", old: "", new: "" }]);
  });

  it("keeps git status out of the file tree", () => {
    const seeded: SessionInfo = { ...base, paths: ["README.md"] };
    const merged = mergeRigUpdate(seeded, {
      sessionUpdate: "_rig/git_status",
      status: [{ path: "src/one.ts", status: "M" }],
    });
    expect(merged.git).toEqual([{ path: "src/one.ts", status: "modified" }]);
    expect(merged.paths).toEqual(["README.md"]);
  });

  it("returns the same object when a payload carries nothing", () => {
    expect(mergeSessionContext(base, null)).toBe(base);
    expect(mergeRemote(base, null, null, null)).toBe(base);
    expect(
      mergeRigUpdate(base, { sessionUpdate: "_rig/file_diff", diff: "" }),
    ).toBe(base);
    expect(mergeRigUpdate(base, { sessionUpdate: "_rig/unknown" })).toBe(base);
  });
});

describe("context window inputs", () => {
  it("accepts only a well-formed usage reading", () => {
    expect(usageFrom({ used: 10, size: 100 })).toEqual({ used: 10, size: 100 });
    expect(usageFrom({ used: 10, size: 0 })).toBeUndefined();
    expect(usageFrom({ used: -1, size: 100 })).toBeUndefined();
    expect(usageFrom({ used: "10", size: 100 })).toBeUndefined();
    expect(usageFrom(null)).toBeUndefined();
  });

  it("drops a malformed usage from the session context", () => {
    const next = mergeSessionContext({}, { usage: { used: "a" } });
    expect(next.usage).toBeUndefined();
  });

  it("counts sent turns and tool calls, not queued ones", () => {
    const made = makePrompt(createSessionState(), "one", []);
    let state = startPrompt(made.state, made.prompt);
    state = applyUpdate(state, {
      sessionUpdate: "tool_call",
      toolCallId: "t1",
      name: "bash",
    });
    state = applyUpdate(state, {
      sessionUpdate: "tool_call_update",
      toolCallId: "t1",
      status: "completed",
    });
    expect(transcriptStats(state.turns)).toEqual({ turns: 1, tools: 1 });
  });
});

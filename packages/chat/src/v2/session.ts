import type {
  Attachment,
  ChatEntry,
  FileDiff,
  GitEntry,
  PlanStep,
  QueuedPrompt,
  SessionInfo,
  SessionUsage,
  ToolCall,
  ToolDiff,
  ToolLocation,
  ToolStatus,
  Turn,
  TurnState,
} from "./types.ts";
import {
  canonicalToolName,
  inferToolName,
  knownToolName,
  stripVerb,
} from "./tool-label.ts";

export type SessionState = {
  turns: Turn[];
  queue: QueuedPrompt[];
  counter: number;
  /**
   * The internal id of a live echo whose runtime turn id is still unknown.
   *
   * `startPrompt` mints a turn before `session/prompt` resolves, so the echo
   * carries an internal id while the runtime's chunks carry the real one. This
   * is the only turn that may adopt an arriving id; text equality is not turn
   * identity, so a replayed prompt that happens to read the same must not take
   * the echo's place.
   */
  awaitingId?: string;
  /**
   * The text of the prompt whose echo is awaiting its runtime id.
   *
   * The echo's own chunk repeats this text, so adopting an arriving id only
   * when the text matches keeps a replayed prompt with different text from
   * taking the echo's place. A textless prompt (attachments only) matches the
   * empty string, which is the best signal available for that case.
   */
  awaitingText?: string;
};

export function createSessionState(): SessionState {
  return { turns: [], queue: [], counter: 0 };
}

export function makePrompt(
  state: SessionState,
  text: string,
  attachments: Attachment[],
): { state: SessionState; prompt: QueuedPrompt } {
  const next = state.counter + 1;
  const prompt: QueuedPrompt = { id: `p${next}`, text, attachments };
  return { state: { ...state, counter: next }, prompt };
}

function newTurn(
  id: string,
  text: string,
  attachments: Attachment[],
  state: TurnState = "running",
): Turn {
  return { id, text, state, entries: [], attachments };
}

export function startPrompt(
  state: SessionState,
  prompt: QueuedPrompt,
): SessionState {
  return {
    ...state,
    awaitingId: prompt.id,
    awaitingText: prompt.text,
    turns: [...state.turns, newTurn(prompt.id, prompt.text, prompt.attachments)],
  };
}

/**
 * Rename a running turn to the id the runtime gave it.
 *
 * The local echo is minted before `session/prompt` resolves, so it starts with
 * an internal id. The runtime stamps every chunk of the turn — including the
 * prompt chunk and replayed history — with its own turn id, so re-keying the
 * echo when the response arrives lets the live chunks find it by id instead of
 * starting a second turn.
 *
 * A live chunk can arrive before the response (the runtime streams as soon as
 * the turn is admitted), so the target id may already own a turn. In that case
 * the echoed turn is folded into it — the existing turn keeps its entries and
 * the echo contributes its text only if the target has none.
 */
export function renameTurn(
  state: SessionState,
  fromId: string,
  toId: string,
): SessionState {
  if (fromId === toId) {
    return state.awaitingId === fromId ? { ...state, awaitingId: undefined } : state;
  }
  const index = state.turns.findIndex((turn) => turn.id === fromId);
  if (index === -1) return state;
  const turns = state.turns.slice();
  const echoed = turns[index];
  const cleared =
    state.awaitingId === fromId ? { ...state, awaitingId: undefined } : state;
  const existing = turns.findIndex((turn) => turn.id === toId);
  if (existing === -1) {
    turns[index] = { ...echoed, id: toId };
    return { ...cleared, turns };
  }
  const target = turns[existing];
  turns[existing] = {
    ...target,
    text: target.text || echoed.text,
    attachments:
      target.attachments.length > 0 ? target.attachments : echoed.attachments,
  };
  turns.splice(index, 1);
  return { ...cleared, turns };
}

export function enqueuePrompt(
  state: SessionState,
  prompt: QueuedPrompt,
): SessionState {
  return { ...state, queue: [...state.queue, prompt] };
}

export function removeQueued(
  state: SessionState,
  index: number,
): { state: SessionState; restored?: QueuedPrompt } {
  const restored = state.queue[index];
  if (!restored) return { state };
  return {
    state: { ...state, queue: state.queue.filter((_, i) => i !== index) },
    restored,
  };
}

export function flushQueue(
  state: SessionState,
): { state: SessionState; prompt?: QueuedPrompt } {
  if (state.queue.length === 0) return { state };
  const text = state.queue
    .map((q) => q.text)
    .filter(Boolean)
    .join("\n");
  const attachments = state.queue.flatMap((q) => q.attachments);
  const prompt: QueuedPrompt = { id: `p${state.counter + 1}`, text, attachments };
  return {
    state: {
      ...state,
      counter: state.counter + 1,
      queue: [],
      awaitingId: prompt.id,
      awaitingText: prompt.text,
      turns: [...state.turns, newTurn(prompt.id, prompt.text, prompt.attachments)],
    },
    prompt,
  };
}

function targetIndex(state: SessionState, turnId: string | undefined): number {
  if (turnId) {
    const index = state.turns.findIndex((t) => t.id === turnId);
    if (index !== -1) return index;
    // A named turn we do not have is replayed history, not the live turn. The
    // fallback scan would otherwise bind every replayed chunk to the running
    // turn, stacking a second prompt's entries on the first prompt's turn.
    return -1;
  }
  for (let i = state.turns.length - 1; i >= 0; i -= 1) {
    const turn = state.turns[i];
    if (turn.state === "running" || turn.state === "queued") return i;
  }
  return -1;
}

function ensureTurn(
  state: SessionState,
  turnId: string | undefined,
  turnState: TurnState = "running",
): { state: SessionState; index: number } {
  const index = targetIndex(state, turnId);
  if (index !== -1) return { state, index };
  const counter = state.counter + 1;
  const id = turnId ?? `turn-${counter}`;
  const turn = newTurn(id, "", [], turnState);
  return {
    state: { ...state, counter, turns: [...state.turns, turn] },
    index: state.turns.length,
  };
}

function updateTurn(
  state: SessionState,
  index: number,
  fn: (turn: Turn) => Turn,
): SessionState {
  const turns = state.turns.slice();
  turns[index] = fn(turns[index]);
  return { ...state, turns };
}

/** The state a settled turn ends in, as reported by `session/prompt`. */
function settledState(stopReason?: string): TurnState {
  return stopReason === "error" || stopReason === "refusal" ? "error" : "done";
}

export function endTurn(
  state: SessionState,
  turnId: string | undefined,
  stopReason?: string,
): SessionState {
  const index = targetIndex(state, turnId);
  if (index === -1) return state;
  return updateTurn(state, index, (turn) => ({
    ...turn,
    state: settledState(stopReason),
  }));
}

/**
 * End the turn a `session/prompt` response names, else the latest running turn.
 *
 * A response can arrive without a turn id (an older runtime) or with an id the
 * local echo has not adopted yet. Falling back to the last running turn keeps
 * that response from leaving the echo running forever, so this differs from
 * `endTurn`, which treats an unknown id as replayed history and leaves the
 * state alone.
 */
export function finishPromptTurn(
  state: SessionState,
  turnId: string | undefined,
  stopReason: string,
): SessionState {
  const named =
    turnId !== undefined
      ? state.turns.findIndex((turn) => turn.id === turnId)
      : -1;
  const index =
    named !== -1
      ? named
      : state.turns.reduce(
          (acc, turn, i) => (turn.state === "running" ? i : acc),
          -1,
        );
  if (index === -1) return state;
  return updateTurn(state, index, (turn) => ({
    ...turn,
    state: settledState(stopReason),
  }));
}

/**
 * Mark every running turn done.
 *
 * The runtime reports `status: "idle"` when a turn has settled. When that
 * notification arrives without a matching `session/prompt` response (a dropped
 * response, a replayed transcript, a reload), the local turn would stay
 * `running` forever and every later message would queue. Idle is the
 * authoritative end-of-turn signal, so use it.
 */
export function finishRunning(state: SessionState): SessionState {
  if (!state.turns.some((turn) => turn.state === "running")) return state;
  return {
    ...state,
    turns: state.turns.map((turn) =>
      turn.state === "running" ? { ...turn, state: "done" } : turn,
    ),
  };
}

/* ------------------------------------------------------------------ parse */

/** Narrow an unknown wire payload to a plain record. */
export function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function meta(rec: Record<string, unknown>): Record<string, unknown> | null {
  return asRecord(rec._meta);
}

function turnIdOf(update: Record<string, unknown>): string | undefined {
  return str(meta(update)?.turnId) ?? str(update.turnId);
}

function textOf(update: Record<string, unknown>): string | undefined {
  const content = asRecord(update.content);
  if (content && typeof content.text === "string") return content.text;
  if (typeof update.content === "string") return update.content;
  return undefined;
}

function toolStatus(status: unknown): ToolStatus {
  switch (status) {
    case "completed":
    case "cancelled":
    case "canceled":
      return "done";
    case "failed":
    case "error":
      return "error";
    case "in_progress":
    case "in-progress":
    case "pending":
    case "running":
      return "running";
    default:
      return "running";
  }
}

function mapPlanStatus(status: unknown): PlanStep["s"] {
  switch (status) {
    case "completed":
      return "done";
    case "in_progress":
    case "in-progress":
      return "active";
    default:
      return "todo";
  }
}

function diffFrom(value: unknown): ToolDiff | undefined {
  const rec = asRecord(value);
  if (!rec) return undefined;
  const path = str(rec.path) ?? str(rec.name);
  const oldText = typeof rec.oldText === "string" ? rec.oldText : undefined;
  const newText = typeof rec.newText === "string" ? rec.newText : undefined;
  if (!path || oldText === undefined || newText === undefined) return undefined;
  return { path, oldText, newText };
}

function extractDiff(rec: Record<string, unknown>): ToolDiff | undefined {
  const direct =
    diffFrom(rec.diff) ?? diffFrom(meta(rec)?.diff) ?? diffFrom(rec.fileDiff);
  if (direct) return direct;
  const content = rec.content;
  if (Array.isArray(content)) {
    for (const item of content) {
      const itemRec = asRecord(item);
      if (itemRec && itemRec.type === "diff") {
        const diff = diffFrom(itemRec);
        if (diff) return diff;
      }
    }
  }
  return undefined;
}

const DIFF_PATH_KEYS = ["file_path", "filePath", "path", "file", "filename", "file_name"];
const DIFF_OLD_KEYS = ["old_string", "oldString", "old_text", "oldText", "old", "before"];
const DIFF_NEW_KEYS = [
  "new_string",
  "newString",
  "new_text",
  "newText",
  "new",
  "after",
  "content",
  "contents",
];

const EDIT_NAMES = new Set([
  "edit",
  "write",
  "multiedit",
  "multi_edit",
  "patch",
  "apply_patch",
  "applypatch",
  "str_replace",
  "str_replace_editor",
  "strreplace",
  "replace",
  "insert",
  "create",
  "create_file",
  "write_file",
  "edit_file",
]);

function pickString(
  rec: Record<string, unknown>,
  keys: string[],
): string | undefined {
  for (const key of keys) {
    const value = rec[key];
    if (typeof value === "string") return value;
  }
  return undefined;
}

/** Reconstruct a diff from an edit/write tool's structured input. */
function diffFromInput(rec: Record<string, unknown>): ToolDiff | undefined {
  const input = asRecord(rec.rawInput) ?? asRecord(rec.input) ?? asRecord(rec.arguments);
  if (!input) return undefined;
  const path = pickString(input, DIFF_PATH_KEYS);
  if (!path) return undefined;
  const oldText = pickString(input, DIFF_OLD_KEYS);
  const newText = pickString(input, DIFF_NEW_KEYS);
  if (oldText === undefined && newText === undefined) return undefined;
  return { path, oldText: oldText ?? "", newText: newText ?? "" };
}

function extractOutput(rec: Record<string, unknown>): string | undefined {
  const content = rec.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    const texts: string[] = [];
    for (const item of content) {
      const itemRec = asRecord(item);
      if (!itemRec) continue;
      if (typeof itemRec.text === "string") texts.push(itemRec.text);
      const inner = asRecord(itemRec.content);
      if (inner && typeof inner.text === "string") texts.push(inner.text);
    }
    if (texts.length > 0) return texts.join("\n");
  }
  if (typeof rec.output === "string") return rec.output;
  if (typeof rec.result === "string") return rec.result;
  const raw = asRecord(rec.rawOutput) ?? asRecord(rec.raw_output);
  const fromRaw = str(raw?.output) ?? str(asRecord(raw?.metadata)?.output);
  if (fromRaw !== undefined) return fromRaw;
  return errorTextOf(rec);
}

function errorTextOf(rec: Record<string, unknown>): string | undefined {
  const raw = asRecord(rec.rawOutput) ?? asRecord(rec.raw_output);
  return (
    str(rec.error) ??
    str(raw?.error) ??
    str(asRecord(rec.metadata)?.error) ??
    str(asRecord(raw?.metadata)?.error)
  );
}

function asNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    return Number(value.trim());
  }
  return undefined;
}

/**
 * Read the process exit code from the places harnesses put it.
 *
 * OpenCode reports a completed shell call with `rawOutput.metadata.exit`; a
 * harness may also put it at the top level or in `_meta`. A failed call with
 * only text often spells the code out ("command exited with code 2"), so the
 * message is the last resort.
 */
function exitCodeOf(
  rec: Record<string, unknown>,
  output: string | undefined,
): number | undefined {
  const raw = asRecord(rec.rawOutput) ?? asRecord(rec.raw_output);
  const sources = [
    rec,
    raw,
    asRecord(raw?.metadata),
    asRecord(rec.metadata),
    meta(rec),
    asRecord(raw?._meta),
  ];
  for (const source of sources) {
    if (!source) continue;
    for (const key of ["exitCode", "exit_code", "exit"]) {
      const code = asNumber(source[key]);
      if (code !== undefined) return code;
    }
  }
  const texts = [str(rec.error), raw ? str(raw.error) : undefined, output];
  for (const text of texts) {
    if (!text) continue;
    const match = /(?:exited with code|exit code|exit status)\s*[:=]?\s*(-?\d+)/i.exec(
      text,
    );
    if (match) return Number(match[1]);
  }
  return undefined;
}

/**
 * Split an ACP update into a canonical tool label and a target worth showing.
 *
 * The label must not be the title when the title is a human description, and a
 * title equal to the label is not a target. Harnesses disagree here: Flue and
 * OpenCode send `name`, Claude Code's adapter sends `_meta.claudeCode.toolName`
 * (and `name` only on the first `tool_call`), and older OpenCode builds put the
 * command in the title with only a `kind`.
 */
function toolLabel(
  rec: Record<string, unknown>,
  input: unknown,
): { name: string; title?: string } {
  // Claude Code's adapter names the tool only in `_meta.claudeCode.toolName`
  // on its updates; without it the title (a command or a sentence) would
  // replace the name the first `tool_call` gave.
  const rawName =
    str(rec.name) ??
    str(rec.toolName) ??
    str(asRecord(meta(rec)?.claudeCode)?.toolName);
  const kind = str(rec.kind);
  const title = str(rec.title);
  // A title that is one identifier (`memory_write`, `mr-comment`) is the tool's
  // own name, as Flue sends it: trust it over a guess from the input's shape,
  // which would read `{ path, content }` as an edit.
  const titleName =
    title && /^[A-Za-z][\w-]*$/.test(title.trim()) ? canonicalToolName(title) : undefined;
  const name =
    canonicalToolName(rawName, kind) ??
    titleName ??
    inferToolName(asRecord(input)) ??
    knownToolName(title) ??
    title?.trim() ??
    "tool";
  const stripped = stripVerb(title, [rawName, kind, name]) ?? title;
  const clean = stripped?.trim();
  return {
    name,
    title: clean && clean.toLowerCase() !== name.toLowerCase() ? clean : undefined,
  };
}

function extractLocations(value: unknown): ToolLocation[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const out: ToolLocation[] = [];
  for (const item of value) {
    const rec = asRecord(item);
    if (!rec) continue;
    const path = str(rec.path);
    if (!path) continue;
    const line =
      typeof rec.line === "number"
        ? rec.line
        : typeof rec.startLine === "number"
          ? rec.startLine
          : undefined;
    out.push(line === undefined ? { path } : { path, line });
  }
  return out.length > 0 ? out : undefined;
}

export function parseToolCall(
  rec: Record<string, unknown>,
  fallbackId: string,
): ToolCall {
  const id = str(rec.toolCallId) ?? str(rec.id) ?? fallbackId;
  const input = rec.rawInput ?? rec.input;
  const label = toolLabel(rec, input);
  const name = label.name;
  const call: ToolCall = {
    id,
    name,
    status: toolStatus(rec.status),
  };
  const kind = str(rec.kind);
  if (kind) call.kind = kind;
  if (label.title) call.title = label.title;
  if (input !== undefined) call.input = input;
  const output = extractOutput(rec);
  if (output !== undefined) call.output = output;
  const rawOutput = rec.rawOutput ?? rec.raw_output;
  if (rawOutput !== undefined && rawOutput !== null) call.rawOutput = rawOutput;
  const errorText = errorTextOf(rec);
  if (errorText !== undefined) call.errorText = errorText;
  const exitCode = exitCodeOf(rec, output);
  if (exitCode !== undefined) call.exitCode = exitCode;
  const diff = extractDiff(rec);
  if (diff) call.diff = diff;
  else if (EDIT_NAMES.has(name) || (call.kind ? EDIT_NAMES.has(call.kind) : false)) {
    const synthesized = diffFromInput(rec);
    if (synthesized) call.diff = synthesized;
  }
  const locations = extractLocations(rec.locations);
  if (locations) call.locations = locations;
  return call;
}

function lastEntry(turn: Turn): ChatEntry | undefined {
  return turn.entries[turn.entries.length - 1];
}

function appendEntry(turn: Turn, entry: ChatEntry): Turn {
  const last = lastEntry(turn);
  if (
    (entry.kind === "assistant" || entry.kind === "thought") &&
    last?.kind === entry.kind
  ) {
    const entries = turn.entries.slice();
    entries[entries.length - 1] = { ...last, text: last.text + entry.text };
    return { ...turn, entries };
  }
  if (entry.kind === "tool") {
    const index = turn.entries.findIndex(
      (e) => e.kind === "tool" && e.tool.id === entry.tool.id,
    );
    if (index !== -1) {
      const entries = turn.entries.slice();
      const prev = entries[index] as Extract<ChatEntry, { kind: "tool" }>;
      entries[index] = {
        kind: "tool",
        id: prev.id,
        tool: patchTool(prev.tool, entry.tool),
      };
      return { ...turn, entries };
    }
  }
  if (entry.kind === "plan" && last?.kind === "plan") {
    const entries = turn.entries.slice();
    entries[entries.length - 1] = entry;
    return { ...turn, entries };
  }
  return { ...turn, entries: [...turn.entries, entry] };
}

function patchTool(prev: ToolCall, next: ToolCall): ToolCall {
  const name = next.name && next.name !== "tool" ? next.name : prev.name;
  return {
    ...prev,
    ...next,
    name,
    input: next.input ?? prev.input,
    output: next.output ?? prev.output,
    rawOutput: next.rawOutput ?? prev.rawOutput,
    exitCode: next.exitCode ?? prev.exitCode,
    errorText: next.errorText ?? prev.errorText,
    diff: next.diff ?? prev.diff,
    locations: next.locations ?? prev.locations,
    title: next.title ?? prev.title,
    kind: next.kind ?? prev.kind,
  };
}

/**
 * Fold a `user_message_chunk` into the turn it belongs to.
 *
 * Replayed history arrives as exactly these chunks, one per prompt, each
 * stamped with the turn id the runtime gave it. The live path also receives
 * one for the same turn, but the echo still carries its internal id until
 * `session/prompt` resolves, so that window sees two different ids.
 *
 * - The id owns a turn: fill its text only when empty. For a live chunk that
 *   is a no-op; the echo already set it.
 * - The id owns no turn and names the echo `startPrompt` created
 *   (`awaitingId`), whose text is the one we submitted: that is the live turn's
 *   own chunk arriving before the response. Adopt the id onto the echo so the
 *   round trip does not render the prompt twice.
 * - Anything else with an id is replayed history: its own turn, in replay
 *   order, already `done` so a historical turn does not show the busy
 *   affordance forever.
 * - A chunk with no text carries nothing a bubble could show, so drop it
 *   rather than leave an empty turn behind.
 */
function applyUserChunk(
  state: SessionState,
  rec: Record<string, unknown>,
): SessionState {
  const text = textOf(rec);
  if (!text) return state;
  const turnId = turnIdOf(rec);
  if (turnId) {
    if (turnId === state.awaitingId) {
      // A loopback of the echo's own chunk: the text is already there.
      return clearAwaiting(state);
    }
    const mine = state.turns.findIndex((turn) => turn.id === turnId);
    if (mine !== -1) {
      if (state.turns[mine].text) return state;
      return updateTurn(state, mine, (turn) => ({ ...turn, text }));
    }
    // A named id no turn owns is its own turn; the runtime's id sticks. When
    // an echo is waiting, folding it in here is only safe for the chunk that
    // actually is that live turn's prompt. The prompt we sent is the one
    // signal the client owns, so a chunk that repeats it adopts the echo. A
    // replayed prompt that reads the same cannot be told apart at this point,
    // but it also arrives before `session/load` resolves, so it is out of this
    // window: the client does not send `session/prompt` until replay is done.
    const awaiting = state.awaitingId;
    const echoIndex =
      awaiting === undefined
        ? -1
        : state.turns.findIndex((turn) => turn.id === awaiting);
    const adopting = awaiting !== undefined && echoIndex !== -1 && state.awaitingText === text;
    const created = ensureTurn(
      state,
      turnId,
      adopting ? state.turns[echoIndex].state : "done",
    );
    const withText = updateTurn(created.state, created.index, (turn) => ({
      ...turn,
      text,
    }));
    if (adopting && awaiting !== undefined) {
      return renameTurn(withText, awaiting, turnId);
    }
    return withText;
  }
  const running = targetIndex(state, undefined);
  if (running === -1) {
    const created = ensureTurn(state, undefined, "done");
    return updateTurn(created.state, created.index, (turn) => ({ ...turn, text }));
  }
  if (state.turns[running].text) return state;
  return updateTurn(state, running, (turn) => ({ ...turn, text }));
}

function clearAwaiting(state: SessionState): SessionState {
  return { ...state, awaitingId: undefined, awaitingText: undefined };
}

function entryFrom(
  rec: Record<string, unknown>,
  fallbackId: string,
): ChatEntry | undefined {
  const kind = rec.sessionUpdate;
  if (kind === "agent_message_chunk" && meta(rec)?.error) {
    return { kind: "error", id: fallbackId, text: textOf(rec) ?? "" };
  }
  if (kind === "agent_message_chunk") {
    return { kind: "assistant", id: fallbackId, text: textOf(rec) ?? "" };
  }
  if (kind === "agent_thought_chunk") {
    return { kind: "thought", id: fallbackId, text: textOf(rec) ?? "" };
  }
  if (kind === "tool_call" || kind === "tool_call_update") {
    return {
      kind: "tool",
      id: `tool-${fallbackId}`,
      tool: parseToolCall(rec, fallbackId),
    };
  }
  if (kind === "plan") {
    const raw = rec.entries;
    if (!Array.isArray(raw)) return undefined;
    const steps: PlanStep[] = [];
    for (const item of raw) {
      const itemRec = asRecord(item);
      if (!itemRec) continue;
      const text = str(itemRec.content) ?? str(itemRec.text) ?? "";
      steps.push({ s: mapPlanStatus(itemRec.status), t: text });
    }
    return { kind: "plan", id: fallbackId, steps };
  }
  return undefined;
}

export function applyUpdate(
  state: SessionState,
  update: unknown,
): SessionState {
  const rec = asRecord(update);
  if (!rec) return state;
  const kind = rec.sessionUpdate;
  if (typeof kind === "string" && kind.startsWith("_")) return state;
  // Session state, routed by the session feed; it must not open a turn.
  if (kind === "usage_update") return state;
  if (kind === "user_message_chunk") {
    return applyUserChunk(state, rec);
  }
  const ensured = ensureTurn(state, turnIdOf(rec));
  const entry = entryFrom(rec, `e${ensured.state.counter}`);
  // Nothing to show (`available_commands_update`, a kind this chat does not
  // know): it must not open a turn, or the next prompt would queue behind it.
  if (!entry) return state;
  return updateTurn(ensured.state, ensured.index, (turn) =>
    appendEntry(turn, entry),
  );
}

export function applyUpdates(
  state: SessionState,
  update: unknown,
): SessionState {
  if (Array.isArray(update)) {
    return update.reduce<SessionState>((acc, entry) => applyUpdate(acc, entry), state);
  }
  return applyUpdate(state, update);
}

/* -------------------------------------------------------- session payload */

/** Normalize a context payload (pair array or object map) to key/value pairs. */
export function contextPairs(value: unknown): [string, string][] | undefined {
  if (Array.isArray(value)) {
    const pairs = value
      .map((item) => {
        if (Array.isArray(item) && item.length >= 2) {
          return [String(item[0]), String(item[1])] as [string, string];
        }
        const rec = asRecord(item);
        if (rec && typeof rec.key === "string") {
          return [rec.key, String(rec.value ?? "")] as [string, string];
        }
        return null;
      })
      .filter((pair): pair is [string, string] => pair !== null);
    return pairs;
  }
  const rec = asRecord(value);
  if (rec) {
    return Object.entries(rec).map(
      ([key, entry]) =>
        [key, typeof entry === "string" ? entry : JSON.stringify(entry)] as [
          string,
          string,
        ],
    );
  }
  return undefined;
}

/** Map a `git status --porcelain` XY code to the element's GitStatus. */
export function normalizeGitStatus(code: unknown): GitEntry["status"] {
  const value = String(code ?? "");
  if (value.includes("?")) return "untracked";
  if (value.includes("!")) return "ignored";
  const ch = value.trim()[0] ?? "";
  if (ch === "A" || ch === "C") return "added";
  if (ch === "D") return "deleted";
  if (ch === "R") return "renamed";
  if (ch === "M") return "modified";
  return "modified";
}

/** Accept a route/extension git payload (`{entries}` / `{git}` / array). */
export function gitEntriesFrom(
  value: unknown,
): { git: GitEntry[]; paths: string[] } | null {
  const rec = asRecord(value);
  let raw: unknown[] | undefined;
  if (Array.isArray(value)) raw = value;
  else if (rec) {
    if (Array.isArray(rec.entries)) raw = rec.entries;
    else if (Array.isArray(rec.git)) raw = rec.git;
  }
  if (!raw) return null;
  const git: GitEntry[] = [];
  for (const item of raw) {
    const entry = asRecord(item);
    if (!entry) continue;
    const path = typeof entry.path === "string" ? entry.path : undefined;
    if (!path) continue;
    git.push({ path, status: normalizeGitStatus(entry.status) });
  }
  return { git, paths: git.map((entry) => entry.path) };
}

/**
 * Reconstruct per-file old/new text from a unified diff. The runtime returns a
 * single `git diff` string; the Diff/Git panes render `{name, old, new}`.
 */
export function parseUnifiedDiff(text: unknown): FileDiff[] {
  if (typeof text !== "string" || !text.trim()) return [];
  const files: FileDiff[] = [];
  let current: { name: string; old: string[]; new: string[] } | null = null;
  const finalize = () => {
    if (current) {
      files.push({
        name: current.name,
        old: current.old.join("\n"),
        new: current.new.join("\n"),
      });
    }
  };
  for (const line of text.split("\n")) {
    if (line.startsWith("diff --git ")) {
      finalize();
      const match = line.match(/ b\/(.+)$/);
      current = { name: match ? match[1] : line.slice(11), old: [], new: [] };
      continue;
    }
    if (!current) continue;
    if (line.startsWith("@@")) continue;
    if (line.startsWith("--- ") || line.startsWith("+++ ")) continue;
    if (
      /^(index |new file|deleted file|similarity |rename |copy |old mode|new mode)/.test(
        line,
      )
    ) {
      continue;
    }
    if (line.startsWith("\\ No newline")) continue;
    if (line.startsWith("+")) current.new.push(line.slice(1));
    else if (line.startsWith("-")) current.old.push(line.slice(1));
    else if (line.startsWith(" ")) {
      current.old.push(line.slice(1));
      current.new.push(line.slice(1));
    } else if (line.length > 0) {
      current.old.push(line);
      current.new.push(line);
    }
  }
  finalize();
  return files;
}

/**
 * A context-window reading, or undefined when the value is not one.
 *
 * Accepts the ACP `usage_update` shape (`{used, size}`), which is also what a
 * `usage` field in the session context carries. Token counts that are not
 * finite, a negative `used`, or a zero `size` are rejected rather than drawn as
 * an empty or overflowing meter.
 */
export function usageFrom(value: unknown): SessionUsage | undefined {
  const rec = asRecord(value);
  if (!rec) return undefined;
  const { used, size } = rec;
  if (typeof used !== "number" || typeof size !== "number") return undefined;
  if (!Number.isFinite(used) || !Number.isFinite(size)) return undefined;
  if (used < 0 || size <= 0) return undefined;
  return { used, size };
}

/**
 * Turns and tool calls in the transcript, for the Context pane.
 *
 * A queued turn has not reached the agent yet, so it is not counted. A tool
 * call is one entry however many `tool_call_update`s patched it.
 */
export function transcriptStats(turns: Turn[]): { turns: number; tools: number } {
  let count = 0;
  let tools = 0;
  for (const turn of turns) {
    if (turn.state === "queued") continue;
    count += 1;
    for (const entry of turn.entries) if (entry.kind === "tool") tools += 1;
  }
  return { turns: count, tools };
}

/** Fields the runtime may send as plain strings, in merge order. */
const CONTEXT_STRINGS = [
  "agent",
  "status",
  "backend",
  "workdir",
  "base",
  "branch",
  "repo",
] as const;

/**
 * Copy a session-context payload onto a session.
 *
 * The runtime sends the same payload as `_rig/session_context` updates and as
 * the REST `/v1/sessions/:id/context` body, so both paths merge through here
 * and a field added to `SessionInfo` is read once. Fields the payload omits
 * keep their value, and `context` is accepted as a pair array or object map.
 */
export function mergeSessionContext(
  session: SessionInfo,
  value: unknown,
): SessionInfo {
  const rec = asRecord(value);
  if (!rec) return session;
  const patch: Partial<SessionInfo> = {};
  const pairs = contextPairs(rec.context);
  if (pairs) patch.context = pairs;
  if (Array.isArray(rec.paths)) patch.paths = rec.paths as string[];
  const usage = usageFrom(rec.usage);
  if (usage) patch.usage = usage;
  for (const key of CONTEXT_STRINGS) {
    const next = rec[key];
    if (typeof next === "string") patch[key] = next;
  }
  return Object.keys(patch).length > 0 ? { ...session, ...patch } : session;
}

export function mergeRigUpdate(
  session: SessionInfo,
  update: unknown,
): SessionInfo {
  if (!update || typeof update !== "object") return session;
  const rec = update as Record<string, unknown>;
  const kind = rec.sessionUpdate;
  if (kind === "_rig/session_context") {
    return mergeSessionContext(session, rec);
  }
  if (kind === "_rig/git_status") {
    const parsed = gitEntriesFrom(rec.status ?? rec.git ?? rec);
    if (!parsed) return session;
    // git status is the changed-file subset; it must not clobber the file tree,
    // which the Files pane fetches separately.
    return { ...session, git: parsed.git };
  }
  if (kind === "_rig/file_diff") {
    const diffRec = asRecord(rec.diff) ?? rec;
    const diffs = parseUnifiedDiff(diffRec.diff);
    const untracked = Array.isArray(diffRec.untracked)
      ? (diffRec.untracked as string[])
      : [];
    for (const name of untracked) diffs.push({ name, old: "", new: "" });
    if (diffs.length === 0) return session;
    return { ...session, diffs };
  }
  return session;
}

export function mergeRemote(
  session: SessionInfo,
  context: unknown,
  git: unknown,
  diff: unknown,
): SessionInfo {
  let next = mergeSessionContext(session, context);
  const parsedGit = gitEntriesFrom(git);
  // `git` is the changed-file subset; the file tree is fetched separately.
  if (parsedGit) next = { ...next, git: parsedGit.git };

  const diffRec = asRecord(diff);
  const diffs = parseUnifiedDiff(diffRec?.diff);
  // Structured `{files|diffs:[{path,oldText,newText}]}` payloads also accepted.
  const files = Array.isArray(diff)
    ? diff
    : Array.isArray(diffRec?.files)
      ? diffRec.files
      : Array.isArray(diffRec?.diffs)
        ? diffRec.diffs
        : [];
  for (const item of files as unknown[]) {
    const rec = asRecord(item);
    if (!rec) continue;
    const name =
      typeof rec.path === "string"
        ? rec.path
        : typeof rec.name === "string"
          ? rec.name
          : undefined;
    const oldText =
      typeof rec.oldText === "string"
        ? rec.oldText
        : typeof rec.old === "string"
          ? rec.old
          : undefined;
    const newText =
      typeof rec.newText === "string"
        ? rec.newText
        : typeof rec.new === "string"
          ? rec.new
          : undefined;
    if (name && oldText !== undefined && newText !== undefined) {
      diffs.push({ name, old: oldText, new: newText });
    }
  }
  if (diffs.length > 0) next = { ...next, diffs };
  return next;
}


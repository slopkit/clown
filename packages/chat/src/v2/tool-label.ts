import type { ToolCall, ToolStatus } from "./types.js";

/**
 * Harness tool names for the same action.
 *
 * ACP sends a display `name`, a `kind`, or (from older harnesses) only a human
 * `title`. Flue sends the tool name as the title, OpenCode may omit the name
 * and leave only the command in the title, and rig normalizes both. The table
 * lets the transcript fold all of those into one label so rows read the same
 * whichever harness produced them.
 */
const ALIASES: Record<string, string> = {
  read: "read",
  read_file: "read",
  readfile: "read",
  view: "read",
  cat: "read",
  edit: "edit",
  edit_file: "edit",
  write: "edit",
  write_file: "edit",
  multiedit: "edit",
  multi_edit: "edit",
  patch: "edit",
  apply_patch: "edit",
  str_replace: "edit",
  str_replace_editor: "edit",
  bash: "bash",
  shell: "bash",
  terminal: "bash",
  run: "bash",
  run_command: "bash",
  execute: "bash",
  exec: "bash",
  grep: "grep",
  search: "grep",
  glob: "glob",
  list: "glob",
  ls: "glob",
  webfetch: "webfetch",
  web_fetch: "webfetch",
  websearch: "web_search",
  web_search: "web_search",
  todowrite: "todowrite",
  todo_write: "todowrite",
  update_plan: "todowrite",
  task: "task",
  activate_skill: "skill",
  skill: "skill",
  "activate skill": "skill",
  "activate-skill": "skill",
};

const KIND_NAMES: Record<string, string> = {
  read: "read",
  edit: "edit",
  execute: "bash",
  search: "grep",
  fetch: "read",
};

/** ACP `kind` value for a canonical tool name. */
export function kindOfTool(name: string | undefined): string | undefined {
  switch (name) {
    case "edit":
      return "edit";
    case "read":
      return "read";
    case "bash":
      return "execute";
    case "grep":
    case "glob":
      return "search";
    default:
      return undefined;
  }
}

/**
 * Fold a raw tool name or kind into a canonical label.
 *
 * Returns the trimmed original name for tools this module does not know, so a
 * custom or MCP tool keeps the name its harness gave it.
 */
export function canonicalToolName(
  raw: string | undefined,
  kind?: string | undefined,
): string | undefined {
  const name = raw?.trim();
  if (name) {
    const alias = ALIASES[name.toLowerCase()];
    if (alias) return alias;
  }
  const mapped = kind?.trim() ? KIND_NAMES[kind.trim().toLowerCase()] : undefined;
  if (mapped) return mapped;
  return name || undefined;
}

/** The canonical tool name a title or kind implies, if any. */
export function knownToolName(value: string | undefined): string | undefined {
  const name = value?.trim();
  if (!name) return undefined;
  return ALIASES[name.toLowerCase()];
}

const COMMAND_KEYS = ["command", "cmd", "script"];
const PATH_KEYS = [
  "file_path",
  "filePath",
  "path",
  "file",
  "filename",
  "file_name",
];
const PATTERN_KEYS = ["pattern", "query"];

function textAt(
  input: Record<string, unknown> | null,
  keys: string[],
): string | undefined {
  if (!input) return undefined;
  for (const key of keys) {
    const value = input[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return undefined;
}

/**
 * Infer a tool from its structured input when the update carries no usable
 * name or kind.
 *
 * Only strong signals are used. A bare `path` is not enough: read, list, and
 * glob all take one, so the row keeps a generic label instead of guessing.
 */
export function inferToolName(
  input: Record<string, unknown> | null,
): string | undefined {
  if (!input) return undefined;
  if (textAt(input, COMMAND_KEYS)) return "bash";
  const path = textAt(input, PATH_KEYS);
  const oldText =
    textAt(input, ["old_string", "oldString", "old_text", "oldText", "old"]) ??
    textAt(input, ["new_string", "newString", "new_text", "newText", "new", "content", "contents"]);
  if (path && oldText !== undefined) return "edit";
  if (textAt(input, PATTERN_KEYS)) return "grep";
  return undefined;
}

/** Remove a leading tool verb from a human title. */
export function stripVerb(
  title: string | undefined,
  prefixes: Array<string | undefined>,
): string | undefined {
  const trimmed = title?.trim();
  if (!trimmed) return undefined;
  for (const prefix of prefixes) {
    const word = prefix?.trim();
    if (!word) continue;
    if (
      trimmed.length > word.length &&
      trimmed.slice(0, word.length).toLowerCase() === word.toLowerCase() &&
      /[\s:·—-]/.test(trimmed.charAt(word.length))
    ) {
      const rest = trimmed.slice(word.length).trim();
      if (rest) return rest;
    }
  }
  return undefined;
}

/** True when a target adds nothing to the label beside it. */
export function sameLabel(target: string | undefined, name: string): boolean {
  const value = target?.trim();
  if (!value) return true;
  return value.toLowerCase() === name.trim().toLowerCase();
}

/** A tool that failed, including a completed call whose command exited nonzero. */
export function toolFailed(tool: ToolCall): boolean {
  return tool.status === "error" || (tool.exitCode !== undefined && tool.exitCode !== 0);
}

/** The visual state of a tool row. A nonzero exit wins over a completed status. */
export function toolState(tool: ToolCall): ToolStatus {
  return toolFailed(tool) ? "error" : tool.status;
}

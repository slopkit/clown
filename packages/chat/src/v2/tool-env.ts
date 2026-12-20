import { createContext, useContext } from "react";
import type { SessionInfo, ToolCall } from "./types.js";

/**
 * The session a tool row renders in. Cards read the repository link to build
 * merge-request links, and the git status and diffs to say what a file list
 * changed.
 */
export const ToolEnvContext = createContext<SessionInfo | undefined>(undefined);

export function useToolEnv(): SessionInfo | undefined {
  return useContext(ToolEnvContext);
}

/**
 * The bare tool name a card is registered under.
 *
 * OpenCode registers plugin tools by file name (`mr-comment`), Claude Code
 * prefixes MCP tools (`mcp__agency__mr_comment`), and some harnesses keep a
 * server prefix with a dot or slash. All of them fold to `mr_comment`.
 *
 * rig's memory layer serves slopkit/mem over MCP as the `memory` server, whose
 * tools are bare verbs (`mcp__memory__read`). Those fold to `memory_read`, the
 * name Agency's own memory tools use, so both get the memory cards rather than
 * the file-read row.
 */
export function bareToolName(name: string | undefined): string {
  const value = (name ?? "").trim().toLowerCase();
  const parts = value.split("__").flatMap((part) => part.split(/[./]/));
  const last = (parts.pop() ?? value).replace(/-/g, "_");
  const server = parts.pop();
  if ((server === "memory" || server === "mem") && last && !last.startsWith("memory_")) {
    return `memory_${last}`;
  }
  return last;
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

/** Parse a JSON document, or return undefined when the text is not one. */
export function parseJson(text: string | undefined): unknown {
  if (!text) return undefined;
  const trimmed = text.trim();
  if (!/^[[{]/.test(trimmed)) return undefined;
  try {
    return JSON.parse(trimmed);
  } catch {
    return undefined;
  }
}

/** The tool's input as an object, or an empty one. */
export function inputOf(tool: ToolCall): Record<string, unknown> {
  return asRecord(tool.input) ?? {};
}

/**
 * The tool's structured result: the JSON its text output carries, else the
 * harness's `rawOutput` object. Flue and the OpenCode adapters both return
 * the agency tools' result as a JSON string, sometimes under `output`.
 */
export function resultOf(tool: ToolCall): Record<string, unknown> {
  const parsed = asRecord(parseJson(tool.output));
  const raw = parsed ?? asRecord(tool.rawOutput);
  if (!raw) return {};
  const inner = asRecord(raw.output) ?? asRecord(parseJson(str(raw.output)));
  return inner ?? raw;
}

export function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

export function num(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && /^\d+$/.test(value.trim())) return Number(value);
  return undefined;
}

function contextValue(session: SessionInfo | undefined, key: string): string | undefined {
  const pair = session?.context?.find(([name]) => name === key);
  return pair ? str(pair[1]) : undefined;
}

/** The repository's web URL, from the session or its CI context. */
export function projectUrl(session: SessionInfo | undefined): string | undefined {
  const href = str(session?.repoHref);
  if (href) return href.replace(/\/+$/, "");
  const ci = contextValue(session, "CI_PROJECT_URL");
  if (ci) return ci.replace(/\/+$/, "");
  const server = contextValue(session, "CI_SERVER_URL");
  const path = contextValue(session, "CI_PROJECT_PATH") ?? str(session?.repo);
  if (server && path && !/^https?:/.test(path)) {
    return `${server.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
  }
  if (path && /^https?:\/\//.test(path)) return path.replace(/\/+$/, "");
  return undefined;
}

/** The merge request this session works on, when its context names one. */
export function sessionMrIid(session: SessionInfo | undefined): number | undefined {
  return num(contextValue(session, "CI_MERGE_REQUEST_IID"));
}

export function mrUrl(
  session: SessionInfo | undefined,
  iid: number | undefined,
): string | undefined {
  const base = projectUrl(session);
  return base && iid ? `${base}/-/merge_requests/${iid}` : undefined;
}

export function lineCount(text: string): number {
  if (!text) return 0;
  return text.replace(/\n$/, "").split("\n").length;
}

export function byteSize(text: string): string {
  const bytes = new TextEncoder().encode(text).length;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

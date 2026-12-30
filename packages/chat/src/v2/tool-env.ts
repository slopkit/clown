import { createContext, useContext } from "react";
import type { SessionInfo, ToolCall } from "./types.ts";

/**
 * The session a tool row renders in. Cards read the repository and the context
 * to build links, and the git status and diffs to say what a file list changed.
 */
export const ToolEnvContext = createContext<SessionInfo | undefined>(undefined);

export function useToolEnv(): SessionInfo | undefined {
  return useContext(ToolEnvContext);
}

/**
 * The names a card may be registered under for this tool, most specific first.
 *
 * OpenCode registers plugin tools by file name (`web-search`), Claude Code
 * prefixes MCP tools (`mcp__acme__deploy`), and some harnesses keep a server
 * prefix with a dot or slash. A name with a server gives the server and the
 * tool together (`acme_deploy`), for servers whose tools are bare verbs such as
 * `read`, and then the tool alone (`deploy`).
 */
export function toolNames(name: string | undefined): string[] {
  const value = (name ?? "").trim().toLowerCase().replace(/-/g, "_");
  const parts = value.split("__").flatMap((part) => part.split(/[./]/));
  const tool = parts.pop() || value;
  const server = parts.pop();
  return server ? [`${server}_${tool}`, tool] : [tool];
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
 * a tool's result as a JSON string, sometimes under `output`.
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

export function lineCount(text: string): number {
  if (!text) return 0;
  return text.replace(/\n$/, "").split("\n").length;
}

export function byteSize(text: string): string {
  const bytes = new TextEncoder().encode(text).length;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

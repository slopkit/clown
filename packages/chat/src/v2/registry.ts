import type { ComponentType } from "react";
import { toolNames } from "./tool-env.ts";
import type { ChatEntry, ToolCall } from "./types.ts";

export type ToolSingleProps = { tool: ToolCall; dark: boolean };
export type ToolMultiProps = { tools: ToolCall[]; dark: boolean; name: string };

export type ToolRenderers = {
  single: ComponentType<ToolSingleProps>;
  multi?: ComponentType<ToolMultiProps>;
};

export type ToolRendererEntry = {
  name: string;
  renderers: ToolRenderers;
};

const registry: ToolRendererEntry[] = [];

export function toolRenderers(): ToolRendererEntry[] {
  return registry;
}

export function registerTool(name: string, renderers: ToolRenderers): void {
  const index = registry.findIndex((entry) => entry.name === name);
  if (index === -1) registry.push({ name, renderers });
  else registry[index] = { name, renderers };
}

export function unregisterTool(name: string): void {
  const index = registry.findIndex((entry) => entry.name === name);
  if (index !== -1) registry.splice(index, 1);
}

function entryNamed(names: string[]): ToolRendererEntry | undefined {
  for (const name of names) {
    const entry = registry.find((item) => item.name === name);
    if (entry) return entry;
  }
  return undefined;
}

/** What a card calls its tool: the registered name instead of `mcp__server__tool`. */
export function toolCardName(name: string): string {
  if (!name.includes("__")) return name;
  const names = toolNames(name);
  return entryNamed(names)?.name ?? names[names.length - 1];
}

export function resolveRenderer(tool: ToolCall): ToolRendererEntry | undefined {
  return (
    registry.find((entry) => entry.name === tool.name) ??
    entryNamed(toolNames(tool.name)) ??
    (tool.kind ? registry.find((entry) => entry.name === tool.kind) : undefined)
  );
}

export type RenderGroup =
  | { type: "entry"; entry: Exclude<ChatEntry, { kind: "tool" }> }
  | { type: "tools"; name: string; tools: ToolCall[] };

export function groupEntries(entries: ChatEntry[]): RenderGroup[] {
  const out: RenderGroup[] = [];
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (entry.kind !== "tool") {
      out.push({ type: "entry", entry });
      continue;
    }
    const tools: ToolCall[] = [entry.tool];
    while (i + 1 < entries.length) {
      const next = entries[i + 1];
      if (next.kind !== "tool" || next.tool.name !== entry.tool.name) break;
      tools.push(next.tool);
      i += 1;
    }
    out.push({ type: "tools", name: entry.tool.name, tools });
  }
  return out;
}

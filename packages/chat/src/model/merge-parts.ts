import type { ChatItem, ChatPart, ChatTool } from "./types.js";

function patchTool(prev: ChatTool | undefined, next: ChatTool): ChatTool {
  const name =
    next.name && next.name !== "tool" ? next.name : (prev?.name ?? next.name);
  return {
    ...prev,
    ...next,
    name,
    input: next.input ?? prev?.input,
    output: next.output ?? prev?.output,
    errorText: next.errorText ?? prev?.errorText,
  };
}

export function appendPart(items: ChatItem[], part: ChatPart): ChatItem[] {
  const kind = part.kind;
  if (kind === "thought" || kind === "assistant" || kind === "user") {
    const last = items[items.length - 1];
    if (last?.kind === kind) {
      const next = items.slice();
      next[next.length - 1] = { ...last, text: last.text + part.text };
      return next;
    }
  }
  if (kind === "tool" && part.tool?.id) {
    const key = `tool-${part.tool.id}`;
    const index = items.findIndex((item) => item.key === key);
    if (index !== -1) {
      const prev = items[index];
      const next = items.slice();
      next[index] = {
        ...prev,
        tool: patchTool(prev.tool, part.tool),
        text: part.text,
      };
      return next;
    }
    return [...items, { key, kind, text: part.text, tool: part.tool }];
  }
  return [
    ...items,
    {
      key: `text-${items.length}`,
      kind,
      text: part.text,
      ...(part.tool ? { tool: part.tool } : {}),
    },
  ];
}

export function mergeParts(parts: ChatPart[]): ChatItem[] {
  const items: ChatItem[] = [];
  const toolIndex = new Map<string, number>();
  let n = 0;
  for (const part of parts) {
    const kind = part.kind;
    if (kind === "thought" || kind === "assistant" || kind === "user") {
      const last = items[items.length - 1];
      if (last?.kind === kind) {
        last.text += part.text;
        continue;
      }
    }
    if (kind === "tool" && part.tool?.id) {
      const existing = toolIndex.get(part.tool.id);
      if (existing !== undefined) {
        const prev = items[existing];
        items[existing] = {
          ...prev,
          tool: patchTool(prev.tool, part.tool),
          text: part.text,
        };
        continue;
      }
      toolIndex.set(part.tool.id, items.length);
    }
    items.push({
      key: kind === "tool" && part.tool?.id
        ? `tool-${part.tool.id}`
        : `text-${n++}`,
      kind,
      text: part.text,
      ...(part.tool ? { tool: part.tool } : {}),
    });
  }
  return items;
}

import type { ChatItem, UserPrompt } from "./types.js";

const PROMPT_PREVIEW = 80;

function promptPreview(text: string): string {
  const body = text.startsWith("› ") ? text.slice(2) : text;
  const preview = body.replace(/\s+/g, " ").trim();
  if (preview.length <= PROMPT_PREVIEW) return preview;
  return `${preview.slice(0, 77)}…`;
}

export function userPromptNav(items: ChatItem[]): UserPrompt[] {
  return items
    .filter((item) => item.kind === "user")
    .map((item, index) => ({
      id: `prompt-${index}`,
      preview: promptPreview(item.text) || `Prompt ${index + 1}`,
    }));
}

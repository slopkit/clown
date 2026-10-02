import type { ChatItem, ChatStatus } from "../model/index.js";

export type ChatDecode = (raw: unknown) => ChatItem | ChatItem[] | unknown;

export interface ChatSourceHandlers {
  onUpdate(update: ChatItem | unknown): void;
  onStatus(status: ChatStatus): void;
  onError?(error: unknown): void;
}

export type ChatSource = (handlers: ChatSourceHandlers) => () => void;

export function defaultDecode(raw: unknown): unknown {
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as { method?: string; params?: { update?: unknown } };
      if (parsed.method === "session/update") return parsed.params?.update ?? parsed;
      return parsed;
    } catch {
      return raw;
    }
  }
  if (raw && typeof raw === "object" && "params" in raw) {
    const rec = raw as { method?: string; params?: { update?: unknown } };
    if (rec.method === "session/update") return rec.params?.update ?? rec;
  }
  return raw;
}

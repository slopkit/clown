import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { ChatItem } from "../model/types.js";
import { ChatMessage } from "./ChatMessage.js";
import { ChatReasoning } from "./ChatReasoning.js";
import { ChatTool } from "./ChatTool.js";

export type ChatDensity = "comfortable" | "compact";

export type ChatTranscriptProps = {
  items?: ChatItem[];
  renderItem?: (item: ChatItem, index: number) => ReactNode;
  density?: ChatDensity;
  setItems?: (setter: (items: ChatItem[]) => void) => void;
};

const PIN_THRESHOLD = 8;

function renderDefault(item: ChatItem): ReactNode {
  if (item.kind === "tool" && item.tool) {
    return (
      <ChatTool
        name={item.tool.name}
        state={item.tool.state}
        input={item.tool.input}
        output={item.tool.output}
        errorText={item.tool.errorText}
      />
    );
  }
  if (item.kind === "thought") return <ChatReasoning text={item.text} />;
  if (item.kind === "user" || item.kind === "assistant") {
    return <ChatMessage role={item.kind} text={item.text} />;
  }
  return <ChatMessage role="system" text={item.text} />;
}

export function ChatTranscript({
  items,
  renderItem,
  density = "comfortable",
  setItems,
}: ChatTranscriptProps) {
  const [rendered, setRendered] = useState<ChatItem[]>(() => items ?? []);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const pinnedRef = useRef(true);
  const [pinned, setPinned] = useState(true);

  useEffect(() => {
    setItems?.(setRendered);
  }, [setItems]);

  useEffect(() => {
    if (items) setRendered(items);
  }, [items]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !pinnedRef.current) return;
    viewport.scrollTop = viewport.scrollHeight;
  }, [rendered]);

  const handleScroll = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const distance =
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
    const next = distance <= PIN_THRESHOLD;
    pinnedRef.current = next;
    setPinned(next);
  }, []);

  const jumpToLatest = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (typeof viewport.scrollTo === "function") {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
    } else {
      viewport.scrollTop = viewport.scrollHeight;
    }
    pinnedRef.current = true;
    setPinned(true);
  }, []);

  const render = renderItem ?? renderDefault;

  return (
    <div
      ref={viewportRef}
      data-chat-transcript
      data-density={density}
      role="log"
      aria-live="polite"
      onScroll={handleScroll}
      className="relative h-full overflow-y-auto overscroll-contain"
    >
      <div className="flex flex-col gap-1 px-1 py-2">
        {rendered.map((item, index) => (
          <div
            key={item.key}
            data-chat-transcript-item
            className="[content-visibility:auto] [contain-intrinsic-size:auto_3rem]"
          >
            {render(item, index)}
          </div>
        ))}
      </div>
      {pinned ? null : (
        <div className="pointer-events-none sticky bottom-2 z-10 flex justify-center">
          <button
            type="button"
            onClick={jumpToLatest}
            className="pointer-events-auto rounded-full border border-[var(--vk-color-border)] bg-[var(--vk-color-surface)] px-3 py-1 text-xs text-[var(--vk-color-text-secondary)] shadow-sm transition hover:bg-[var(--vk-color-surface-hover)] motion-reduce:transition-none"
          >
            Jump to latest
          </button>
        </div>
      )}
    </div>
  );
}

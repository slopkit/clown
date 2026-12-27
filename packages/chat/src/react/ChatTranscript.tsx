import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { ChatItem } from "../model/types.ts";
import { ChatError } from "./ChatError.tsx";
import { ChatMessage } from "./ChatMessage.tsx";
import { ChatReasoning } from "./ChatReasoning.tsx";
import { ChatTool } from "./ChatTool.tsx";

export type ChatDensity = "comfortable" | "compact";

export type ChatTranscriptProps = {
  items?: ChatItem[];
  renderItem?: (item: ChatItem, index: number) => ReactNode;
  density?: ChatDensity;
  setItems?: (setter: (items: ChatItem[]) => void) => void;
};

export function preferredBehavior(): ScrollBehavior {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "auto";
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

export function scrollToEnd(
  viewport: HTMLElement,
  behavior: ScrollBehavior,
): void {
  if (typeof viewport.scrollTo === "function") {
    viewport.scrollTo({ top: viewport.scrollHeight, behavior });
    return;
  }
  viewport.scrollTop = viewport.scrollHeight;
}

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
  if (item.kind === "error") return <ChatError text={item.text} />;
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
  const sentinelRef = useRef<HTMLDivElement | null>(null);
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
    const sentinel = sentinelRef.current;
    if (!viewport || !sentinel || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        pinnedRef.current = entry.isIntersecting;
        setPinned(entry.isIntersecting);
      },
      { root: viewport, rootMargin: "0px 0px 0px 0px", threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !pinnedRef.current) return;
    scrollToEnd(viewport, "auto");
  }, [rendered]);

  const jumpToLatest = useCallback(() => {
    const viewport = viewportRef.current;
    if (viewport) scrollToEnd(viewport, preferredBehavior());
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
      className="@container relative h-full w-full min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain"
    >
      <div data-chat-transcript-list className="flex flex-col gap-1 px-1 py-2">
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
      <div
        ref={sentinelRef}
        data-chat-transcript-sentinel
        aria-hidden="true"
        className="h-px w-full"
      />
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

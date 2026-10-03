import { useRef, useState, type KeyboardEvent } from "react";
import type { UserPrompt } from "../model/types.js";

export type ChatPromptNavProps = {
  prompts: UserPrompt[];
  onNavigate?: (id: string) => void;
};

export function ChatPromptNav({ prompts, onNavigate }: ChatPromptNavProps) {
  const listRef = useRef<HTMLUListElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const focusIndex = (index: number) => {
    if (prompts.length === 0) return;
    const next = (index + prompts.length) % prompts.length;
    setActiveIndex(next);
    const buttons =
      listRef.current?.querySelectorAll<HTMLButtonElement>("button");
    buttons?.[next]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusIndex(activeIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusIndex(activeIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusIndex(prompts.length - 1);
    }
  };

  return (
    <ul
      ref={listRef}
      role="list"
      aria-label="Prompt history"
      data-chat-prompt-nav
      onKeyDown={handleKeyDown}
      className="flex flex-col gap-1 p-1"
    >
      {prompts.map((prompt, index) => (
        <li key={prompt.id}>
          <button
            type="button"
            aria-current={index === activeIndex ? "true" : undefined}
            onClick={() => onNavigate?.(prompt.id)}
            className="w-full truncate rounded-[var(--vk-radius-sm,var(--vk-radius-md))] px-2 py-1 text-left text-sm text-[var(--vk-color-text-secondary)] transition hover:bg-[var(--vk-color-surface-hover)] motion-reduce:transition-none aria-[current=true]:bg-[var(--vk-color-surface-hover)] aria-[current=true]:text-[var(--vk-color-text)]"
          >
            {prompt.preview}
          </button>
        </li>
      ))}
    </ul>
  );
}

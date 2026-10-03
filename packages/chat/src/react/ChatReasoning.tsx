import { useId, useState } from "react";

export type ChatReasoningProps = {
  text: string;
  streaming?: boolean;
  open?: boolean;
};

export function ChatReasoning({
  text,
  streaming,
  open = false,
}: ChatReasoningProps) {
  const [expanded, setExpanded] = useState(open);
  const regionId = useId();

  return (
    <div className="rounded-[var(--vk-radius-md)] border border-[var(--vk-color-border)] bg-[var(--vk-color-surface)]">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={regionId}
        onClick={() => setExpanded((value) => !value)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-[var(--vk-color-text-secondary)] transition hover:bg-[var(--vk-color-surface-hover)] motion-reduce:transition-none"
      >
        {streaming ? (
          <span
            aria-hidden="true"
            className="h-3 w-3 shrink-0 animate-spin rounded-full border border-current border-t-transparent motion-reduce:animate-none"
          />
        ) : (
          <span
            aria-hidden="true"
            className="shrink-0 text-[var(--vk-color-text-muted)]"
          >
            {expanded ? "▾" : "▸"}
          </span>
        )}
        <span className="font-medium">Reasoning</span>
      </button>
      <div id={regionId} hidden={!expanded}>
        <p className="whitespace-pre-wrap break-words px-3 pb-3 text-sm leading-relaxed text-[var(--vk-color-text-muted)]">
          {text}
        </p>
      </div>
    </div>
  );
}

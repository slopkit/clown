import { useId, useState } from "react";

export type ChatErrorProps = {
  /** The error detail, shown when expanded. */
  text: string;
  /** Start expanded. Defaults to true so the detail is visible. */
  open?: boolean;
};

export function ChatError({ text, open = true }: ChatErrorProps) {
  const [expanded, setExpanded] = useState(open);
  const regionId = useId();

  return (
    <div
      data-chat-error
      role="alert"
      className="rounded-[var(--vk-radius-md)] border border-[var(--vk-color-danger,var(--vk-color-border))] bg-[var(--vk-color-danger-bg,var(--vk-color-surface))]"
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={regionId}
        onClick={() => setExpanded((value) => !value)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition hover:bg-[var(--vk-color-surface-hover)] motion-reduce:transition-none"
      >
        <span
          aria-hidden="true"
          className="shrink-0 font-semibold text-[var(--vk-color-danger,var(--vk-color-text-muted))]"
        >
          !
        </span>
        <span className="min-w-0 flex-1 font-medium text-[var(--vk-color-danger,var(--vk-color-text))]">
          The agent run failed
        </span>
        <span className="shrink-0 text-xs text-[var(--vk-color-text-muted)]">
          {expanded ? "Hide details" : "Show details"}
        </span>
      </button>
      <div id={regionId} hidden={!expanded}>
        <p className="whitespace-pre-wrap break-words px-3 pb-3 text-xs leading-relaxed text-[var(--vk-color-danger,var(--vk-color-text))]">
          {text}
        </p>
      </div>
    </div>
  );
}

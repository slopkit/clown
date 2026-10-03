import type { ChatStatus as ChatStatusValue } from "../model/types.js";

export type ChatStatusProps = {
  state: ChatStatusValue;
  label?: string;
  onRetry?: () => void;
};

const STATE_LABELS: Record<ChatStatusValue, string> = {
  idle: "Idle",
  connecting: "Connecting",
  open: "Connected",
  closed: "Closed",
  error: "Error",
};

const STATE_TONES: Record<ChatStatusValue, string> = {
  idle: "bg-[var(--vk-color-text-muted)]",
  connecting:
    "animate-pulse bg-[var(--vk-color-primary)] motion-reduce:animate-none",
  open: "bg-[var(--vk-color-primary)]",
  closed: "bg-[var(--vk-color-text-muted)]",
  error: "bg-[var(--vk-color-danger,var(--vk-color-text))]",
};

export function ChatStatus({ state, label, onRetry }: ChatStatusProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-1 text-xs">
      <span
        aria-hidden="true"
        className={`h-2 w-2 shrink-0 rounded-full ${STATE_TONES[state]}`}
      />
      <span className="text-[var(--vk-color-text-muted)]">
        {label ?? STATE_LABELS[state]}
      </span>
      {state === "error" ? (
        <button
          type="button"
          onClick={() => onRetry?.()}
          className="rounded-[var(--vk-radius-md)] border border-[var(--vk-color-border)] px-2 py-0.5 text-[var(--vk-color-text-secondary)] transition hover:bg-[var(--vk-color-surface-hover)] motion-reduce:transition-none"
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}

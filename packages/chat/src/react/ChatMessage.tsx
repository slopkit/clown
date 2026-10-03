export type ChatRole = "user" | "assistant" | "system";

export type ChatMessageProps = {
  role: ChatRole;
  text: string;
  timestamp?: string;
  streaming?: boolean;
  onCopy?: (text: string) => void;
};

export function ChatMessage({
  role,
  text,
  timestamp,
  streaming,
  onCopy,
}: ChatMessageProps) {
  return (
    <div
      data-role={role}
      className="group flex w-full items-start gap-3 px-4 py-2"
    >
      <div
        aria-live={role === "assistant" ? "polite" : undefined}
        className="min-w-0 flex-1"
      >
        <p
          className={`${role} whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--vk-color-text)]`}
        >
          {text}
        </p>
        {streaming ? (
          <span
            aria-hidden="true"
            className="mt-1 inline-block h-3 w-3 animate-pulse rounded-full bg-[var(--vk-color-primary)] motion-reduce:animate-none"
          />
        ) : null}
        {timestamp ? (
          <time className="mt-1 block text-xs text-[var(--vk-color-text-muted)]">
            {timestamp}
          </time>
        ) : null}
      </div>
      <button
        type="button"
        aria-label="Copy"
        onClick={() => onCopy?.(text)}
        className="shrink-0 rounded-[var(--vk-radius-md)] border border-[var(--vk-color-border)] px-2 py-1 text-xs text-[var(--vk-color-text-secondary)] transition hover:bg-[var(--vk-color-surface-hover)] motion-reduce:transition-none"
      >
        Copy
      </button>
    </div>
  );
}

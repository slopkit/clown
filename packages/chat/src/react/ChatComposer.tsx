import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

export type ChatComposerProps = {
  value?: string;
  disabled?: boolean;
  readOnly?: boolean;
  running?: boolean;
  onSubmit?: (text: string) => void;
  onStop?: () => void;
};

const MAX_TEXTAREA_HEIGHT = 160;

export function ChatComposer({
  value,
  disabled,
  readOnly,
  running,
  onSubmit,
  onStop,
}: ChatComposerProps) {
  const [text, setText] = useState(() => value ?? "");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (value !== undefined) setText(value);
  }, [value]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    const next = Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT);
    textarea.style.height = `${next}px`;
    textarea.style.overflowY =
      textarea.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  }, [text]);

  const blocked = Boolean(disabled) || Boolean(readOnly);
  const canSend = text.trim().length > 0 && !blocked;

  const submit = useCallback(() => {
    const body = text.trim();
    if (!body || blocked) return;
    onSubmit?.(body);
    if (value === undefined) setText("");
  }, [text, blocked, onSubmit, value]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      if (running) {
        event.preventDefault();
        onStop?.();
      }
      return;
    }
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div
      data-chat-composer
      className="flex items-end gap-2 border-t border-[var(--vk-color-border)] bg-[var(--vk-color-surface,transparent)] p-2"
    >
      <textarea
        ref={textareaRef}
        aria-label="Message"
        rows={1}
        value={text}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        className="min-h-9 w-full resize-none rounded-[var(--vk-radius-md)] border border-[var(--vk-color-border)] bg-[var(--vk-color-surface,transparent)] px-3 py-2 text-sm leading-relaxed text-[var(--vk-color-text)] outline-none transition placeholder:text-[var(--vk-color-text-muted)] focus:border-[var(--vk-color-primary)] disabled:opacity-60 motion-reduce:transition-none"
      />
      <div className="flex shrink-0 items-center gap-2">
        {running ? (
          <button
            type="button"
            onClick={() => onStop?.()}
            className="rounded-[var(--vk-radius-md)] border border-[var(--vk-color-border)] px-3 py-2 text-sm text-[var(--vk-color-text-secondary)] transition hover:bg-[var(--vk-color-surface-hover)] motion-reduce:transition-none"
          >
            Stop
          </button>
        ) : null}
        <button
          type="button"
          onClick={submit}
          disabled={!canSend}
          className="rounded-[var(--vk-radius-md)] bg-[var(--vk-color-primary,var(--vk-color-text))] px-3 py-2 text-sm text-[var(--vk-color-on-primary,white)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
        >
          Send
        </button>
      </div>
    </div>
  );
}

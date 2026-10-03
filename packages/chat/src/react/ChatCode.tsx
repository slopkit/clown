export type ChatCodeProps = {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  onCopy?: (text: string) => void;
};

export function ChatCode({
  code = "",
  language,
  showLineNumbers = false,
  onCopy,
}: ChatCodeProps) {
  const lines = code.split("\n");
  return (
    <div className="group relative">
      <button
        type="button"
        aria-label="Copy"
        onClick={() => onCopy?.(code)}
        className="absolute right-2 top-2 rounded-[var(--vk-radius-md)] border border-[var(--vk-color-border)] bg-[var(--vk-color-surface)] px-2 py-1 text-xs text-[var(--vk-color-text-secondary)] opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none"
      >
        Copy
      </button>
      <pre
        data-language={language}
        className="overflow-x-auto rounded-[var(--vk-radius-md)] bg-[var(--vk-code-bg,var(--vk-color-surface))] p-3 text-sm"
      >
        <code className="flex font-mono">
          {showLineNumbers ? (
            <span
              aria-hidden="true"
              className="select-none whitespace-pre pr-3 text-right text-[var(--vk-color-text-muted)]"
            >
              {lines.map((_, index) => index + 1).join("\n")}
            </span>
          ) : null}
          <span className="whitespace-pre">{code}</span>
        </code>
      </pre>
    </div>
  );
}

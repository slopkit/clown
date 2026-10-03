import { useId, useState } from "react";
import type { ToolState } from "../model/types.js";

export type ChatToolProps = {
  name: string;
  state: ToolState;
  input?: unknown;
  output?: unknown;
  errorText?: string;
  open?: boolean;
  onToggle?: () => void;
};

const STATE_LABELS: Record<ToolState, string> = {
  "input-streaming": "Streaming input",
  "input-available": "Input ready",
  "approval-requested": "Approval requested",
  "approval-responded": "Approval responded",
  "output-available": "Completed",
  "output-error": "Error",
  "output-denied": "Denied",
};

const STATE_TONES: Record<ToolState, string> = {
  "input-streaming": "border-[var(--vk-color-border)] text-[var(--vk-color-text-muted)]",
  "input-available": "border-[var(--vk-color-border)] text-[var(--vk-color-text-muted)]",
  "approval-requested":
    "border-[var(--vk-color-warning,var(--vk-color-border))] text-[var(--vk-color-warning,var(--vk-color-text-muted))]",
  "approval-responded": "border-[var(--vk-color-border)] text-[var(--vk-color-text-muted)]",
  "output-available":
    "border-[var(--vk-color-primary)] text-[var(--vk-color-primary)]",
  "output-error":
    "border-[var(--vk-color-danger,var(--vk-color-border))] text-[var(--vk-color-danger,var(--vk-color-text-muted))]",
  "output-denied":
    "border-[var(--vk-color-danger,var(--vk-color-border))] text-[var(--vk-color-danger,var(--vk-color-text-muted))]",
};

function format(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function ChatTool({
  name,
  state,
  input,
  output,
  errorText,
  open = false,
  onToggle,
}: ChatToolProps) {
  const [expanded, setExpanded] = useState(open);
  const regionId = useId();
  const inputText = format(input);
  const outputText = format(output);

  const handleToggle = () => {
    setExpanded((value) => !value);
    onToggle?.();
  };

  return (
    <div className="rounded-[var(--vk-radius-md)] border border-[var(--vk-color-border)] bg-[var(--vk-color-surface)]">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={regionId}
        onClick={handleToggle}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition hover:bg-[var(--vk-color-surface-hover)] motion-reduce:transition-none"
      >
        <span
          aria-hidden="true"
          className="shrink-0 text-[var(--vk-color-text-muted)]"
        >
          {expanded ? "▾" : "▸"}
        </span>
        <span className="min-w-0 flex-1 truncate font-mono text-[var(--vk-color-text)]">
          {name}
        </span>
        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-xs ${STATE_TONES[state]}`}
        >
          {STATE_LABELS[state]}
        </span>
      </button>
      <div id={regionId} hidden={!expanded}>
        <div className="space-y-2 px-3 pb-3 text-xs">
          {errorText ? (
            <p className="whitespace-pre-wrap break-words text-[var(--vk-color-danger,var(--vk-color-text))]">
              {errorText}
            </p>
          ) : null}
          {inputText ? (
            <div>
              <span className="block font-medium text-[var(--vk-color-text-muted)]">
                Input
              </span>
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-[var(--vk-radius-sm,var(--vk-radius-md))] bg-[var(--vk-code-bg,var(--vk-color-surface-hover))] p-2 text-[var(--vk-color-text)]">
                {inputText}
              </pre>
            </div>
          ) : null}
          {outputText ? (
            <div>
              <span className="block font-medium text-[var(--vk-color-text-muted)]">
                Output
              </span>
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-[var(--vk-radius-sm,var(--vk-radius-md))] bg-[var(--vk-code-bg,var(--vk-color-surface-hover))] p-2 text-[var(--vk-color-text)]">
                {outputText}
              </pre>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

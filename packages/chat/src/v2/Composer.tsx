import { useEffect, useRef } from "react";
import { AttChip } from "./Attachments.js";
import type { Attachment, PickMode, QueuedPrompt } from "./types.js";
import {
  IconClose,
  IconPick,
  IconQueue,
  IconSend,
  IconShot,
  IconStop,
} from "./icons.js";

export type ComposerProps = {
  value: string;
  onChange: (value: string) => void;
  queue: QueuedPrompt[];
  onUnqueue: (index: number) => void;
  running: boolean;
  disabled?: boolean;
  onSubmit: (text: string, attachments: Attachment[]) => void;
  onSendNow: (text: string, attachments: Attachment[]) => void;
  attachments: Attachment[];
  onRemove: (id: string) => void;
  pickMode: PickMode;
  onPick: (mode: PickMode) => void;
};

export function Composer({
  value,
  onChange,
  queue,
  onUnqueue,
  running,
  disabled,
  onSubmit,
  onSendNow,
  attachments,
  onRemove,
  pickMode,
  onPick,
}: ComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [value]);
  const submit = () => onSubmit(value.trim(), attachments);
  const sendNow = () => onSendNow(value.trim(), attachments);
  const hasDraft = Boolean(value.trim()) || attachments.length > 0;
  return (
    <div className="composer">
      {queue.length > 0 ? (
        <div className="queue">
          <div className="queue-head">
            <IconQueue /> Up next · {queue.length} queued
          </div>
          <ol className="queue-list">
            {queue.map((item, index) => (
              <li key={item.id} className="queue-item">
                <span className="qi-n">{index + 1}</span>
                <span className="qi-body">
                  {item.text ? (
                    <span className="qi-t" title={item.text}>
                      {item.text}
                    </span>
                  ) : null}
                  {item.attachments.length > 0 ? (
                    <span className="qi-atts">
                      {item.attachments.map((attachment) => (
                        <span
                          key={attachment.id}
                          className="qi-att"
                          title={
                            attachment.kind === "element"
                              ? attachment.label
                              : `${attachment.w}×${attachment.h}`
                          }
                          data-kind={attachment.kind}
                        >
                          {attachment.kind === "element" ? <IconPick /> : <IconShot />}
                        </span>
                      ))}
                    </span>
                  ) : null}
                </span>
                <button
                  className="qi-x"
                  onClick={() => onUnqueue(index)}
                  title="Move back to input"
                  aria-label="Move back to input"
                >
                  <IconClose />
                </button>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      {pickMode !== "none" ? (
        <div className="pick-bar">
          {pickMode === "element" ? <IconPick /> : <IconShot />}
          <span>
            {pickMode === "element"
              ? "Click an element on the page to attach it"
              : "Drag a region on the page to capture it"}
          </span>
          <button onClick={() => onPick("none")}>Cancel · Esc</button>
        </div>
      ) : null}
      {attachments.length > 0 ? (
        <div className="attachments">
          {attachments.map((attachment) => (
            <AttChip key={attachment.id} a={attachment} onRemove={onRemove} />
          ))}
        </div>
      ) : null}
      <div className="composer-row">
        <div className="composer-tools">
          <button
            data-on={pickMode === "element"}
            title="Pick element"
            aria-label="Pick element"
            disabled={disabled}
            onClick={() => onPick(pickMode === "element" ? "none" : "element")}
          >
            <IconPick />
          </button>
          <button
            data-on={pickMode === "shot"}
            title="Screenshot region"
            aria-label="Screenshot region"
            disabled={disabled}
            onClick={() => onPick(pickMode === "shot" ? "none" : "shot")}
          >
            <IconShot />
          </button>
        </div>
        <textarea
          ref={ref}
          aria-label="Message"
          rows={1}
          value={value}
          disabled={disabled}
          placeholder="Message the agent…"
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              sendNow();
            } else if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
        />
        <button
          className="send"
          disabled={disabled || (!hasDraft && !running)}
          onClick={() => {
            if (hasDraft) submit();
            else if (running) sendNow();
          }}
          title={
            running && !hasDraft ? "Send now (Ctrl+Enter)" : "Send"
          }
        >
          {running && !hasDraft ? <IconStop /> : <IconSend />}
        </button>
      </div>
      <div className="hint">
        <span>
          <kbd>Enter</kbd> queue · <kbd>Ctrl</kbd>+<kbd>Enter</kbd> send now ·{" "}
          <kbd>Shift</kbd>+<kbd>Enter</kbd> newline
        </span>
      </div>
    </div>
  );
}

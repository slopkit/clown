import type { MouseEvent as ReactMouseEvent } from "react";
import type { MinimapMark, MinimapWindow } from "./Transcript.tsx";
import { scrubFraction } from "./minimap.ts";
import { IconLock, IconUnlock } from "./icons.tsx";

function trackRect(el: HTMLElement): { top: number; height: number } {
  const rect = el.getBoundingClientRect();
  return { top: rect.top, height: rect.height };
}

/** Shared pointer/click coordinate shape for track scrubbing. */
type TrackEvent = ReactMouseEvent<HTMLDivElement> & { clientY: number };

export function Minimap({
  marks,
  win,
  onJump,
  onHover,
  onLeave,
  onScrub,
  onScrubEnd,
  autoscroll,
  onToggleAutoscroll,
  streamId,
  scrolled,
}: {
  marks: MinimapMark[];
  win: MinimapWindow;
  onJump: (selector: string) => void;
  onHover: (text: string, el: HTMLElement, kind: "user" | "bot") => void;
  onLeave: () => void;
  onScrub: (fraction: number) => void;
  onScrubEnd: () => void;
  autoscroll: boolean;
  onToggleAutoscroll: () => void;
  streamId?: string;
  scrolled: number;
}) {
  const scrubFrom = (event: TrackEvent) => {
    onScrub(scrubFraction(event.clientY, trackRect(event.currentTarget)));
  };

  return (
    <div className="minimap">
      <div className="mm-track" aria-hidden="true">
        <div
          className="mm-window"
          style={{ top: `${win.top}%`, height: `${Math.max(win.h, 4)}%` }}
        />
      </div>
      <div
        className="mm-hit"
        role="scrollbar"
        aria-orientation="vertical"
        aria-controls={streamId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(scrolled)}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          scrubFrom(event);
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          scrubFrom(event);
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
          onScrubEnd();
        }}
        onPointerCancel={onScrubEnd}
        onLostPointerCapture={onScrubEnd}
        onClick={scrubFrom}
      />
      {marks.map((mark) => (
        <button
          key={mark.id}
          className={mark.kind === "bot" ? "mm-dot mm-bot" : "mm-dot"}
          data-state={mark.state}
          data-kind={mark.kind}
          style={{ top: `${mark.y}%` }}
          aria-label={mark.kind === "bot" ? "Jump to agent message" : "Jump to message"}
          onMouseEnter={(event) => onHover(mark.text, event.currentTarget, mark.kind)}
          onMouseLeave={onLeave}
          onClick={(event) => {
            event.stopPropagation();
            onJump(mark.selector);
          }}
        />
      ))}
      <div className="mm-rail">
        <button
          className="mm-lock"
          data-on={autoscroll}
          aria-pressed={autoscroll}
          aria-label="Lock scroll to latest message"
          title={autoscroll ? "Unlock scroll from latest" : "Lock scroll to latest"}
          onClick={onToggleAutoscroll}
        >
          {autoscroll ? <IconLock /> : <IconUnlock />}
        </button>
      </div>
    </div>
  );
}

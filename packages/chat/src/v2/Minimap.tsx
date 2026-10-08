import type { MinimapMark, MinimapWindow } from "./Transcript.js";
import type { Turn } from "./types.js";

export function Minimap({
  marks,
  win,
  turns,
  onJump,
  onHover,
  onLeave,
}: {
  marks: MinimapMark[];
  win: MinimapWindow;
  turns: Turn[];
  onJump: (id: string) => void;
  onHover: (text: string, el: HTMLElement) => void;
  onLeave: () => void;
}) {
  return (
    <div className="minimap">
      <div
        className="mm-window"
        style={{ top: `${win.top}%`, height: `${Math.max(win.h, 4)}%` }}
      />
      {marks.map((mark) => {
        const turn = turns.find((item) => item.id === mark.id);
        return (
          <button
            key={mark.id}
            className="mm-dot"
            data-state={turn?.state}
            style={{ top: `${mark.y}%` }}
            aria-label="Jump to message"
            onMouseEnter={(event) => {
              if (turn) onHover(turn.text, event.currentTarget);
            }}
            onMouseLeave={onLeave}
            onClick={() => onJump(mark.id)}
          />
        );
      })}
    </div>
  );
}

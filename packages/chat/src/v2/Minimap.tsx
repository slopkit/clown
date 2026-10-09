import type { MinimapMark, MinimapWindow } from "./Transcript.js";

export function Minimap({
  marks,
  win,
  onJump,
  onHover,
  onLeave,
}: {
  marks: MinimapMark[];
  win: MinimapWindow;
  onJump: (selector: string) => void;
  onHover: (text: string, el: HTMLElement, kind: "user" | "bot") => void;
  onLeave: () => void;
}) {
  return (
    <div className="minimap">
      <div
        className="mm-window"
        style={{ top: `${win.top}%`, height: `${Math.max(win.h, 4)}%` }}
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
          onClick={() => onJump(mark.selector)}
        />
      ))}
    </div>
  );
}

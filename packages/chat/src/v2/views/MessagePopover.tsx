/**
 * The message popover a minimap mark opens. Position and text are root state;
 * the two callbacks keep the hover grace in one place — entering the popover
 * cancels the close timer the mark's `mouseleave` started, leaving restarts it.
 */
export type MessagePop = {
  text: string;
  x: number;
  y: number;
  kind: "user" | "bot";
};

export function MessagePopover({
  pop,
  onKeepOpen,
  onLeave,
}: {
  pop: MessagePop;
  onKeepOpen: () => void;
  onLeave: () => void;
}) {
  return (
    <div
      className="rail-pop"
      style={{ left: pop.x, top: pop.y }}
      onMouseEnter={onKeepOpen}
      onMouseLeave={onLeave}
    >
      <div className="rail-pop-head">
        {pop.kind === "bot" ? "Agent message" : "User message"}
      </div>
      <div className="rail-pop-full">{pop.text}</div>
      <div className="rail-pop-acts">
        <button
          onClick={() => {
            void navigator.clipboard?.writeText(pop.text);
          }}
        >
          Copy
        </button>
      </div>
    </div>
  );
}

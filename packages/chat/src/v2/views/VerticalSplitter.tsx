import { clamp } from "../minimap.js";
import { startDrag } from "../drag.js";

/**
 * The vertical splitter between a side pane and the content box.
 *
 * `invert` is the inspector's direction: dragging left widens it, so the same
 * pointer delta is subtracted instead of added. Bounds and the double-click
 * default belong to the shape that places it.
 */
export function VerticalSplitter({
  value,
  onChange,
  min,
  max,
  reset,
  invert = false,
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
  reset: number;
  invert?: boolean;
  label: string;
}) {
  return (
    <div
      className="splitter-v"
      onPointerDown={(event) => {
        const start = value;
        startDrag(event, (dx) =>
          onChange(clamp(start + (invert ? -dx : dx), min, max)),
        );
      }}
      onDoubleClick={() => onChange(reset)}
      role="separator"
      aria-label={label}
    />
  );
}

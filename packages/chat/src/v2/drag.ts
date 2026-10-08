import type { PointerEvent as ReactPointerEvent } from "react";

export function startDrag(
  event: ReactPointerEvent,
  onMove: (dx: number, dy: number) => void,
): void {
  event.preventDefault();
  const startX = event.clientX;
  const startY = event.clientY;
  const move = (ev: PointerEvent) =>
    onMove(ev.clientX - startX, ev.clientY - startY);
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    document.body.classList.remove("dragging");
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  document.body.classList.add("dragging");
}

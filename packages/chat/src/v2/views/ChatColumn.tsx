import type { ComponentProps, RefObject } from "react";
import { Minimap } from "../Minimap.js";
import { Transcript } from "../Transcript.js";
import type { Turn } from "../types.js";

/**
 * The chat surface every shape mounts exactly once: the minimap rail and the
 * transcript. It owns no state — the root owns the stream ref and the turns,
 * and the minimap's hover/scrub callbacks stay in the root so one grace timer
 * closes the message popover.
 */
export function ChatColumn({
  turns,
  dark,
  density,
  streamRef,
  streamId,
  minimap,
}: {
  turns: Turn[];
  dark: boolean;
  density: "comfortable" | "compact";
  streamRef: RefObject<HTMLDivElement | null>;
  streamId: string;
  minimap: ComponentProps<typeof Minimap>;
}) {
  return (
    <div className="chat-grid">
      <Minimap {...minimap} />
      <Transcript
        turns={turns}
        dark={dark}
        streamRef={streamRef}
        density={density}
        id={streamId}
      />
    </div>
  );
}

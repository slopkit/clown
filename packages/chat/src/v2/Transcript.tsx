import {
  useCallback,
  useEffect,
  useState,
  type RefObject,
} from "react";
import { AttCard } from "./Attachments.js";
import { GenericTool, PlanChecklist, ToolMulti } from "./builtins.js";
import { groupEntries, resolveRenderer, type RenderGroup } from "./registry.js";
import type { Attachment, Turn } from "./types.js";
import { IconSpark, IconUser } from "./icons.js";

export function ToolGroupView({
  group,
  dark,
}: {
  group: Extract<RenderGroup, { type: "tools" }>;
  dark: boolean;
}) {
  const first = group.tools[0];
  const resolved = resolveRenderer(first);
  if (group.tools.length === 1) {
    const Single = resolved?.renderers.single ?? GenericTool;
    return <Single tool={first} dark={dark} />;
  }
  const Multi = resolved?.renderers.multi ?? ToolMulti;
  return <Multi tools={group.tools} dark={dark} name={group.name} />;
}

function EntryView({ group, dark }: { group: RenderGroup; dark: boolean }) {
  if (group.type === "tools") return <ToolGroupView group={group} dark={dark} />;
  const entry = group.entry;
  if (entry.kind === "assistant") {
    return (
      <div className="agent-msg">
        <span className="agent-mark" aria-hidden="true">
          <IconSpark />
        </span>
        <p className="msg assistant">{entry.text}</p>
      </div>
    );
  }
  if (entry.kind === "thought") {
    return <p className="msg thought">{entry.text}</p>;
  }
  if (entry.kind === "plan") {
    return <PlanChecklist steps={entry.steps} />;
  }
  return null;
}

function TurnAttachments({ attachments }: { attachments: Attachment[] }) {
  if (attachments.length === 0) return null;
  return (
    <div className="turn-atts">
      {attachments.map((attachment) => (
        <AttCard key={attachment.id} a={attachment} />
      ))}
    </div>
  );
}

export function Transcript({
  turns,
  dark,
  streamRef,
  density = "comfortable",
}: {
  turns: Turn[];
  dark: boolean;
  streamRef?: RefObject<HTMLDivElement | null>;
  density?: "comfortable" | "compact";
}) {
  return (
    <div
      className="stream"
      ref={streamRef}
      data-chat-transcript
      data-density={density}
    >
      {turns.map((turn) => (
        <section
          key={turn.id}
          className={`turn ${turn.state}`}
          data-turn={turn.id}
          data-chat-transcript-item
        >
          <TurnAttachments attachments={turn.attachments} />
          {turn.text ? (
            <div className="user-msg">
              <span className="user-mark" aria-hidden="true">
                <IconUser />
              </span>
              <p className="msg user">{turn.text}</p>
            </div>
          ) : null}
          {groupEntries(turn.entries).map((group, index) => (
            <EntryView key={index} group={group} dark={dark} />
          ))}
        </section>
      ))}
    </div>
  );
}

export type MinimapMark = { id: string; y: number };
export type MinimapWindow = { top: number; h: number };

export function useMinimap(
  streamRef: RefObject<HTMLDivElement | null>,
  turns: Turn[],
) {
  const [marks, setMarks] = useState<MinimapMark[]>([]);
  const [win, setWin] = useState<MinimapWindow>({ top: 0, h: 0 });

  const measure = useCallback(() => {
    const el = streamRef.current;
    if (!el) return;
    const total = el.scrollHeight || 1;
    setMarks(
      turns.map((turn) => {
        const node = el.querySelector<HTMLElement>(`[data-turn="${turn.id}"]`);
        return { id: turn.id, y: ((node ? node.offsetTop : 0) / total) * 100 };
      }),
    );
    setWin({
      top: (el.scrollTop / total) * 100,
      h: (el.clientHeight / total) * 100,
    });
  }, [streamRef, turns]);

  useEffect(() => {
    const el = streamRef.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const Observer = typeof ResizeObserver !== "undefined" ? ResizeObserver : null;
    const observer = Observer ? new Observer(measure) : null;
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [measure, streamRef]);

  return { marks, win, measure };
}

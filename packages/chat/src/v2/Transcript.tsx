import {
  useCallback,
  useEffect,
  useState,
  type RefObject,
} from "react";
import { AttCard } from "./Attachments.tsx";
import { GenericTool, PlanChecklist, ToolMulti } from "./builtins.tsx";
import "./cards.tsx";
import { Markdown } from "./Markdown.tsx";
import { groupEntries, resolveRenderer, type RenderGroup } from "./registry.ts";
import type { Attachment, Turn, TurnState } from "./types.ts";
import { IconSpark, IconUser } from "./icons.tsx";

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
      <div className="agent-msg" data-bot={entry.id}>
        <span className="agent-mark" aria-hidden="true">
          <IconSpark />
        </span>
        <Markdown className="msg assistant" text={entry.text} />
      </div>
    );
  }
  if (entry.kind === "error") {
    return (
      <div className="error-msg" role="alert">
        <span className="error-mark" aria-hidden="true">
          !
        </span>
        <p className="msg error">
          <span className="error-label">Error</span>
          {entry.text}
        </p>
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

function TurnBusy() {
  return (
    <div className="turn-busy" role="status" aria-label="Working">
      <span className="turn-busy-mark" aria-hidden="true">
        <IconSpark />
      </span>
      <span className="turn-busy-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}

export function Transcript({
  turns,
  dark,
  streamRef,
  density = "comfortable",
  id,
}: {
  turns: Turn[];
  dark: boolean;
  streamRef?: RefObject<HTMLDivElement | null>;
  density?: "comfortable" | "compact";
  id?: string;
}) {
  return (
    <div
      className="stream"
      id={id}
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
              <Markdown className="msg user" text={turn.text} />
            </div>
          ) : null}
          {groupEntries(turn.entries).map((group, index) => (
            <EntryView key={index} group={group} dark={dark} />
          ))}
          {turn.state === "running" && turn.entries.length === 0 ? (
            <TurnBusy />
          ) : null}
        </section>
      ))}
    </div>
  );
}

export type MinimapMark = {
  id: string;
  y: number;
  kind: "user" | "bot";
  text: string;
  state?: TurnState;
  selector: string;
};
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
    const next: MinimapMark[] = [];
    for (const turn of turns) {
      const turnNode = el.querySelector<HTMLElement>(`[data-turn="${turn.id}"]`);
      next.push({
        id: turn.id,
        y: ((turnNode ? turnNode.offsetTop : 0) / total) * 100,
        kind: "user",
        text: turn.text,
        state: turn.state,
        selector: `[data-turn="${turn.id}"]`,
      });
      const bots = el.querySelectorAll<HTMLElement>(
        `[data-turn="${turn.id}"] [data-bot]`,
      );
      bots.forEach((node) => {
        const entryId = node.getAttribute("data-bot") ?? "";
        next.push({
          id: `${turn.id}::${entryId}`,
          y: (node.offsetTop / total) * 100,
          kind: "bot",
          text: (node.textContent ?? "").trim().slice(0, 180),
          selector: `[data-turn="${turn.id}"] [data-bot="${entryId}"]`,
        });
      });
    }
    setMarks(next);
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

import type { ReactNode } from "react";
import { ChatTabs, INSPECT_TABS } from "./Chrome.tsx";
import { VerticalSplitter } from "./VerticalSplitter.tsx";
import type { Tab } from "../types.ts";

/**
 * `side="right"`: the content column keeps the slim header and the chat, the
 * inspector strip comes first in the inspector head and the toggle follows it,
 * and the splitter resizes the inspector from its left edge.
 */
export function LayoutRight({
  title,
  toggle,
  inspect,
  onInspect,
  pane,
  chatColumn,
  width,
  onWidth,
}: {
  title: ReactNode;
  toggle: ReactNode;
  inspect: Tab;
  onInspect: (next: Tab) => void;
  pane: ReactNode;
  chatColumn: ReactNode;
  width: number;
  onWidth: (next: number) => void;
}) {
  return (
    <div
      className="layout right"
      style={{ ["--panew" as string]: `${width}px` }}
    >
      <div className="content">
        <header className="topbar slim">
          <div className="topbar-main">{title}</div>
        </header>
        <div className="panes">
          <div className="pane chat-pane">{chatColumn}</div>
        </div>
      </div>
      <VerticalSplitter
        value={width}
        onChange={onWidth}
        min={240}
        max={620}
        reset={380}
        invert
        label="Resize inspector"
      />
      <aside className="pane-side inspector">
        <div className="inspector-head">
          <ChatTabs
            tabs={INSPECT_TABS}
            value={inspect}
            onChange={onInspect}
            className="inspector-nav"
          />
          <div className="tabs-actions">{toggle}</div>
        </div>
        <div className="panes">
          <div className="pane">{pane}</div>
        </div>
      </aside>
    </div>
  );
}

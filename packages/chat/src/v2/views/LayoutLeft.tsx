import type { ReactNode } from "react";
import { ChatTabs, TABS } from "./Chrome.tsx";
import { VerticalSplitter } from "./VerticalSplitter.tsx";
import type { Tab } from "../types.ts";

/**
 * `side="left"`: the toggle and title share the side top, the tab strip sits
 * below them, the splitter resizes the side pane from its right edge.
 */
export function LayoutLeft({
  title,
  toggle,
  tab,
  onTab,
  pane,
  width,
  onWidth,
}: {
  title: ReactNode;
  toggle: ReactNode;
  tab: Tab;
  onTab: (next: Tab) => void;
  pane: ReactNode;
  width: number;
  onWidth: (next: number) => void;
}) {
  return (
    <div
      className="layout left"
      style={{ ["--panew" as string]: `${width}px` }}
    >
      <aside className="pane-side">
        <div className="side-top">
          {toggle}
          {title}
        </div>
        <ChatTabs
          tabs={TABS}
          value={tab}
          onChange={onTab}
          className="side-nav"
        />
      </aside>
      <VerticalSplitter
        value={width}
        onChange={onWidth}
        min={56}
        max={420}
        reset={240}
        label="Resize pane"
      />
      <div className="content">
        <div className="panes">{pane}</div>
      </div>
    </div>
  );
}

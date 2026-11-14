import type { ReactNode } from "react";
import { ChatTabs, TABS } from "./Chrome.js";
import type { Tab } from "../types.js";

/**
 * `side="none"`: one content column, the tab strip in the header, the toggle
 * in the header's action slot after the strip.
 */
export function LayoutNone({
  title,
  toggle,
  tab,
  onTab,
  pane,
}: {
  title: ReactNode;
  toggle: ReactNode;
  tab: Tab;
  onTab: (next: Tab) => void;
  pane: ReactNode;
}) {
  return (
    <div className="content">
      <header className="topbar">
        <div className="topbar-main">{title}</div>
        <div className="tabs-bar">
          <ChatTabs tabs={TABS} value={tab} onChange={onTab} />
          <div className="tabs-actions">{toggle}</div>
        </div>
      </header>
      <div className="panes">{pane}</div>
    </div>
  );
}

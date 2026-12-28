import type { ReactNode, RefObject } from "react";
import {
  IconChat,
  IconDiff,
  IconGit,
  IconLayers,
  IconMenu,
  IconTree,
} from "../icons.tsx";
import type { SessionInfo, Tab } from "../types.ts";

export const TABS: {
  k: Tab;
  label: string;
  icon: (p: { class?: string }) => ReactNode;
}[] = [
  { k: "chat", label: "Chat", icon: IconChat },
  { k: "context", label: "Context", icon: IconLayers },
  { k: "files", label: "Files", icon: IconTree },
  { k: "git", label: "Git", icon: IconGit },
  { k: "diff", label: "Diff", icon: IconDiff },
];

export const INSPECT_TABS = TABS.filter((tab) => tab.k !== "chat");

/**
 * The session line every shape places somewhere: agent · repo branch.
 * It reads the session, but only the three fields it prints.
 */
export function DockTitle({ session }: { session: SessionInfo }) {
  return (
    <div className="dock-title">
      <span className="agent">{session.agent ?? "agent"}</span>
      <span className="dot-sep" />
      <span className="repo">{session.repo ?? "repository"}</span>
      <code>{session.branch ?? "main"}</code>
    </div>
  );
}

/**
 * The button the display popover anchors to. Its ref belongs to the root:
 * only one shape is mounted at a time, so the anchor is always this node.
 */
export function DisplayToggle({
  buttonRef,
  open,
  onToggle,
}: {
  buttonRef: RefObject<HTMLButtonElement | null>;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <span className="layout-switch">
      <button
        ref={buttonRef}
        className="layout-btn"
        onClick={onToggle}
        title="Display settings"
        aria-label="Display settings"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <IconMenu />
      </button>
    </span>
  );
}

/** One tab strip, shared by the top bar, the side nav, and the inspector. */
export function ChatTabs({
  tabs,
  value,
  onChange,
  className = "",
}: {
  tabs: typeof TABS;
  value: Tab;
  onChange: (next: Tab) => void;
  className?: string;
}) {
  return (
    <nav className={`nav ${className}`}>
      {tabs.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.k}
            type="button"
            className="nav-item"
            aria-pressed={value === item.k}
            aria-label={item.label}
            onClick={() => onChange(item.k)}
          >
            <Icon />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

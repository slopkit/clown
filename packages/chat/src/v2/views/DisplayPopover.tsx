import type { ReactNode } from "react";
import {
  IconFullscreen,
  IconMaximize,
  IconMoon,
  IconPaneLeft,
  IconPaneRight,
  IconPaneTop,
  IconSun,
} from "../icons.tsx";
import type { Side, Theme } from "../types.ts";

const LAYOUTS: {
  k: Side;
  label: string;
  hint: string;
  icon: (p: { class?: string }) => ReactNode;
}[] = [
  { k: "none", label: "Top", hint: "Top tabs", icon: IconPaneTop },
  { k: "left", label: "Left", hint: "Left pane", icon: IconPaneLeft },
  { k: "right", label: "Right", hint: "Right inspector", icon: IconPaneRight },
];

/**
 * The display popover body: layout, theme, and fullscreen groups.
 *
 * The `vk-popover` host stays in the root because anchoring, open state, and
 * outside-click dismissal are root effects; this element only fills its
 * `content` slot with the groups and reports every press back.
 */
export function DisplayPopover({
  side,
  dark,
  fill,
  nativeFull,
  onLayout,
  onTheme,
  onFill,
  onNativeFull,
}: {
  side: Side;
  dark: boolean;
  fill: boolean;
  nativeFull: boolean;
  onLayout: (next: Side) => void;
  onTheme: (next: Theme) => void;
  onFill: () => void;
  onNativeFull: () => void;
}) {
  return (
    <div slot="content" className="display-pop">
      <div className="pop-group">
        <span className="pop-group-label">Layout</span>
        <div className="seg" role="group" aria-label="Layout">
          {LAYOUTS.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.k}
                type="button"
                className="seg-btn"
                data-on={side === option.k}
                aria-pressed={side === option.k}
                title={option.hint}
                onClick={() => onLayout(option.k)}
              >
                <Icon />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="pop-group">
        <span className="pop-group-label">Theme</span>
        <div className="seg" role="group" aria-label="Theme">
          <button
            type="button"
            className="seg-btn"
            data-on={!dark}
            aria-pressed={!dark}
            onClick={() => onTheme("light")}
          >
            <IconSun />
            <span>Light</span>
          </button>
          <button
            type="button"
            className="seg-btn"
            data-on={dark}
            aria-pressed={dark}
            onClick={() => onTheme("dark")}
          >
            <IconMoon />
            <span>Dark</span>
          </button>
        </div>
      </div>
      <div className="pop-group">
        <span className="pop-group-label">Fullscreen</span>
        <div className="seg" role="group" aria-label="Fullscreen">
          <button
            type="button"
            className="seg-btn"
            data-on={fill}
            aria-pressed={fill}
            title="Fill the browser window"
            onClick={onFill}
          >
            <IconMaximize />
            <span>Fill window</span>
          </button>
          <button
            type="button"
            className="seg-btn"
            data-on={nativeFull}
            aria-pressed={nativeFull}
            title="Enter true fullscreen"
            onClick={onNativeFull}
          >
            <IconFullscreen />
            <span>Fullscreen</span>
          </button>
        </div>
      </div>
    </div>
  );
}

import {
  Component,
  useEffect,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import type { FileDiff } from "./types.js";
import { IconChevron, IconFold, IconSplit, IconUnfold, IconUnified } from "./icons.js";

type DiffsModule = typeof import("@pierre/diffs/react");

let diffsPromise: Promise<DiffsModule> | undefined;

function loadDiffs(): Promise<DiffsModule> {
  if (!diffsPromise) diffsPromise = import("@pierre/diffs/react");
  return diffsPromise;
}

export function useDiffsModule(): DiffsModule | null {
  const [mod, setMod] = useState<DiffsModule | null>(null);
  useEffect(() => {
    let alive = true;
    loadDiffs().then(
      (loaded) => {
        if (alive) setMod(loaded);
      },
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, []);
  return mod;
}

export class DiffBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {}

  render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export type DiffViewProps = {
  name: string;
  oldText: string;
  newText: string;
  dark?: boolean;
  layout: "unified" | "split";
  hideHeader?: boolean;
};

export function DiffView({
  name,
  oldText,
  newText,
  dark,
  layout,
  hideHeader,
}: DiffViewProps) {
  const mod = useDiffsModule();
  const fallback = <pre className="diff-fallback">{newText}</pre>;
  if (!mod) return <div className="diffwrap diff-loading">{fallback}</div>;
  const MultiFileDiff = mod.MultiFileDiff;
  return (
    <div className="diffwrap">
      <DiffBoundary fallback={fallback}>
        <MultiFileDiff
          key={dark ? "dark" : "light"}
          disableWorkerPool
          oldFile={{ name, contents: oldText }}
          newFile={{ name, contents: newText }}
          options={{
            themeType: dark ? "dark" : "light",
            theme: dark ? "pierre-dark" : "pierre-light",
            diffStyle: layout,
            diffIndicators: "bars",
            lineDiffType: "word",
            overflow: "wrap",
            unsafeCSS: hideHeader ? "[data-diffs-header]{display:none}" : "",
          }}
        />
      </DiffBoundary>
    </div>
  );
}

export function diffStat(oldText: string, newText: string): { adds: number; dels: number } {
  const counts = new Map<string, number>();
  for (const line of oldText.split("\n")) {
    counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  let adds = 0;
  for (const line of newText.split("\n")) {
    const count = counts.get(line) ?? 0;
    if (count > 0) counts.set(line, count - 1);
    else adds += 1;
  }
  let dels = 0;
  for (const count of counts.values()) dels += count;
  return { adds, dels };
}

export function DiffPane({ diffs, dark }: { diffs: FileDiff[]; dark: boolean }) {
  const [layout, setLayout] = useState<"unified" | "split">("unified");
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const toggle = (name: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  return (
    <div className="pane-inner">
      <div className="pane-toolbar">
        <span className="tb-title">{diffs.length} files changed</span>
        <div className="tb-group">
          <button
            data-on={layout === "unified"}
            onClick={() => setLayout("unified")}
            title="Unified"
            aria-label="Unified layout"
          >
            <IconUnified />
            <span>Unified</span>
          </button>
          <button
            data-on={layout === "split"}
            onClick={() => setLayout("split")}
            title="Side by side"
            aria-label="Split layout"
          >
            <IconSplit />
            <span>Split</span>
          </button>
        </div>
        <div className="tb-group">
          <button
            onClick={() => setCollapsed(new Set(diffs.map((d) => d.name)))}
            title="Collapse all"
            aria-label="Collapse all files"
          >
            <IconFold />
            <span>Collapse</span>
          </button>
          <button
            onClick={() => setCollapsed(new Set())}
            title="Expand all"
            aria-label="Expand all files"
          >
            <IconUnfold />
            <span>Expand</span>
          </button>
        </div>
      </div>
      <div className="diff-scroll">
        {diffs.length === 0 ? (
          <p className="git-empty">No changes to show.</p>
        ) : null}
        {diffs.map((diff) => {
          const stat = diffStat(diff.old, diff.new);
          const open = !collapsed.has(diff.name);
          return (
            <section key={diff.name} className="diff-file">
              <header className="diff-file-head">
                <button
                  className="df-toggle"
                  onClick={() => toggle(diff.name)}
                  aria-expanded={open}
                  aria-label={open ? "Collapse diff" : "Expand diff"}
                >
                  <IconChevron class={`chev ${open ? "open" : ""}`} />
                  <span className="df-name">{diff.name}</span>
                </button>
                <span className="df-stat">
                  +{stat.adds} <i>−{stat.dels}</i>
                </span>
              </header>
              {open ? (
                <DiffView
                  name={diff.name}
                  oldText={diff.old}
                  newText={diff.new}
                  dark={dark}
                  layout={layout}
                  hideHeader
                />
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}

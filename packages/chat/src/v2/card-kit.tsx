/**
 * The pieces a tool card is made of, exported as `@slopkit/chat/cards` so that
 * the product that owns a tool can bring its card: the frame with the head row,
 * the raw toggle and the error line, and the sheet's parts.
 */
import { useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { errorBadge, RawSheet, ToolHead, type ToolLink } from "./builtins.tsx";
import { diffStat } from "./Diff.tsx";
import { Markdown } from "./Markdown.tsx";
import { toolCardName } from "./registry.ts";
import { lineCount, str } from "./tool-env.ts";
import { toolFailed } from "./tool-label.ts";
import type { GitStatus, SessionInfo, ToolCall } from "./types.ts";
import { IconCommit } from "./icons.tsx";

type Icon = ComponentType<{ class?: string }>;

export function Card({
  tool,
  icon: IconComponent,
  target,
  link,
  chips,
  error,
  children,
}: {
  tool: ToolCall;
  icon: Icon;
  target?: ReactNode;
  link?: ToolLink;
  chips?: ReactNode;
  /** A failure the result reports in its own `error` field. */
  error?: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const [raw, setRaw] = useState(false);
  const failed = toolFailed(tool) || Boolean(error);
  const state = failed ? "error" : tool.status;
  const errorText = error ?? (toolFailed(tool) ? (tool.errorText ?? undefined) : undefined);
  return (
    <div className="tool card" data-state={state}>
      <ToolHead
        icon={<IconComponent />}
        name={toolCardName(tool.name)}
        target={target}
        link={link}
        state={state}
        badge={error ? undefined : errorBadge(tool)}
        running={state === "running"}
        expandable
        open={open}
        onClick={() => setOpen((value) => !value)}
        chips={chips}
        raw={raw}
        onRaw={() => setRaw((value) => !value)}
      />
      {open ? (
        raw ? (
          <RawSheet tool={tool} />
        ) : (
          <div className="sheet">
            {children}
            {errorText ? <div className="sheet-err">{errorText}</div> : null}
          </div>
        )
      ) : null}
    </div>
  );
}

export function Chip({
  children,
  tone,
  title,
}: {
  children: ReactNode;
  tone?: "ok" | "err";
  title?: string;
}) {
  return (
    <span className="chip" data-tone={tone} title={title}>
      {children}
    </span>
  );
}

export function ShaChip({ sha, href }: { sha: string; href?: string }) {
  if (href) {
    return (
      <a className="chip chip-link" href={href} target="_blank" rel="noopener noreferrer" title={sha}>
        <IconCommit />
        {sha.slice(0, 7)}
      </a>
    );
  }
  return (
    <Chip title={sha}>
      <IconCommit />
      {sha.slice(0, 7)}
    </Chip>
  );
}

export function Meta({ children }: { children: ReactNode }) {
  return <div className="sheet-meta">{children}</div>;
}

export function MetaPair({ k, v }: { k: string; v: ReactNode }) {
  return (
    <span>
      <span className="k">{k}</span> <span className="v">{v}</span>
    </span>
  );
}

/**
 * Long content stops after about six lines and fades; a button below says how
 * long it is and opens the rest. Short content shows whole, with no button.
 */
export function Clamp({
  children,
  lines,
  more = "Show all",
  after,
}: {
  children: ReactNode;
  lines: number;
  more?: string;
  /** Content that stays visible between the clamped body and its button. */
  after?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setOverflows(node.scrollHeight > node.clientHeight + 2);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [children]);
  const clamped = !open;
  return (
    <>
      <div
        ref={ref}
        className="sheet-body"
        data-clamped={clamped ? "" : undefined}
        data-overflows={clamped && overflows ? "" : undefined}
      >
        {children}
      </div>
      {after}
      {overflows || open ? (
        <button
          className="sheet-more"
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Show less" : `${more} · ${lines} ${lines === 1 ? "line" : "lines"}`}
        </button>
      ) : null}
    </>
  );
}

export function MarkdownBody({
  text,
  more,
  after,
}: {
  text: string;
  more?: string;
  after?: ReactNode;
}) {
  return (
    <Clamp lines={lineCount(text)} more={more} after={after}>
      <Markdown text={text} />
    </Clamp>
  );
}

const STATUS_LETTER: Record<GitStatus, string> = {
  added: "A",
  untracked: "A",
  modified: "M",
  renamed: "R",
  deleted: "D",
  ignored: "",
};

export type FileRow = { path: string; status?: string; adds?: number; dels?: number };

/** Look a path up in the session's git status and diffs. */
export function fileRow(session: SessionInfo | undefined, path: string, removed = false): FileRow {
  const clean = path.replace(/^\.\//, "");
  const git = session?.git?.find((entry) => entry.path === clean);
  const diff = session?.diffs?.find((entry) => entry.name === clean);
  const row: FileRow = { path: clean };
  if (removed) row.status = "D";
  else if (git) row.status = STATUS_LETTER[git.status] || undefined;
  if (diff) {
    const stat = diffStat(diff.old, diff.new);
    row.adds = stat.adds;
    row.dels = stat.dels;
  }
  return row;
}

export function FileList({ rows, label }: { rows: FileRow[]; label: string }) {
  if (rows.length === 0) return null;
  return (
    <ul className="sheet-files" aria-label={label}>
      {rows.map((row) => {
        const slash = row.path.lastIndexOf("/");
        return (
          <li key={row.path}>
            <span className="st" data-st={row.status}>
              {row.status ?? ""}
            </span>
            <span className="p" title={row.path}>
              {slash === -1 ? null : row.path.slice(0, slash + 1)}
              <b>{row.path.slice(slash + 1)}</b>
            </span>
            {row.adds !== undefined ? (
              <span className="n">
                +{row.adds}
                <i>−{row.dels}</i>
              </span>
            ) : (
              <span />
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function FilesSummary({ rows }: { rows: FileRow[] }) {
  if (rows.length === 0) return null;
  const counted = rows.filter((row) => row.adds !== undefined);
  const adds = counted.reduce((total, row) => total + (row.adds ?? 0), 0);
  const dels = counted.reduce((total, row) => total + (row.dels ?? 0), 0);
  return (
    <span className="sp">
      {rows.length} {rows.length === 1 ? "file" : "files"}
      {counted.length > 0 ? (
        <>
          {" · "}
          <span className="add">+{adds}</span> <span className="del">−{dels}</span>
        </>
      ) : null}
    </span>
  );
}

export function PathList({ paths }: { paths: string[] }) {
  return (
    <Clamp lines={paths.length}>
      <FileList rows={paths.map((path) => ({ path }))} label="Paths" />
    </Clamp>
  );
}

export function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

export function resultError(result: Record<string, unknown>): string | undefined {
  return str(result.error);
}

export function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CodeBlock } from "./CodeBlock.tsx";
import { diffStat, DiffView } from "./Diff.tsx";
import {
  registerTool,
  resolveRenderer,
  type ToolMultiProps,
  type ToolSingleProps,
} from "./registry.ts";
import { KvTable, RawView } from "./Json.tsx";
import { sameLabel, stripVerb, toolFailed } from "./tool-label.ts";
import type { ToolCall } from "./types.ts";
import {
  IconBraces,
  IconCheck,
  IconExternal,
  IconChevron,
  IconEdit,
  IconFile,
  IconPlan,
  IconTerminal,
  TOOL_ICON,
} from "./icons.tsx";

function asInput(tool: ToolCall): Record<string, unknown> | null {
  const input = tool.input;
  return input && typeof input === "object"
    ? (input as Record<string, unknown>)
    : null;
}

function inputString(
  tool: ToolCall,
  keys: string[],
): string | undefined {
  const input = asInput(tool);
  if (!input) return undefined;
  for (const key of keys) {
    const value = input[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return undefined;
}

/** A title that adds something the row label does not already say. */
function titleTarget(tool: ToolCall): string {
  const title = stripVerb(tool.title, [tool.name, tool.kind]) ?? tool.title;
  return sameLabel(title, tool.name) ? "" : (title?.trim() ?? "");
}

export function targetOf(tool: ToolCall): string {
  if (tool.name === "bash") return commandOf(tool);
  // The framework's `activate_skill` input is `{ name }`; the title is the
  // generic "Activate Skill", so show the skill name instead.
  if (tool.name === "skill") {
    const skill = inputString(tool, ["name", "skill", "skill_name", "skillName"]);
    if (skill) return skill;
  }
  const title = titleTarget(tool);
  if (title) return title;
  const location = tool.locations?.[0];
  if (location) return location.line ? `${location.path}:${location.line}` : location.path;
  const path = pathOf(tool);
  if (path) return path;
  return (
    inputString(tool, ["pattern", "query", "command", "cmd", "script"]) ?? ""
  );
}

/** The file a tool reads or writes, ignoring a human-readable title. */
export function pathOf(tool: ToolCall): string {
  const location = tool.locations?.[0];
  if (location?.path) return location.path;
  return (
    inputString(tool, [
      "file_path",
      "filePath",
      "path",
      "file",
      "filename",
      "file_name",
    ]) ?? ""
  );
}

/** The command a shell tool runs, preferring the literal command over a title. */
export function commandOf(tool: ToolCall): string {
  return (
    inputString(tool, ["command", "cmd", "script"]) ||
    titleTarget(tool) ||
    pathOf(tool)
  );
}

export type ToolLink = { href: string; label: ReactNode; title?: string };

export function ToolHead({
  icon,
  name,
  target,
  link,
  state,
  badge,
  running,
  expandable,
  open,
  onClick,
  shell,
  stat,
  chips,
  raw,
  onRaw,
}: {
  icon: ReactNode;
  name: string;
  target?: ReactNode;
  /** A target that opens elsewhere (an MR, a note, a page): an anchor beside the toggle. */
  link?: ToolLink;
  state: "running" | "done" | "error";
  badge?: string;
  running?: boolean;
  expandable: boolean;
  open: boolean;
  onClick: () => void;
  shell?: boolean;
  stat?: { adds: number; dels: number };
  /** Result chips at the row's end: a state, a commit, a count. */
  chips?: ReactNode;
  /** Whether the raw view is on; omit onRaw for a row with no raw toggle. */
  raw?: boolean;
  onRaw?: () => void;
}) {
  const showTarget =
    !link &&
    (typeof target === "string" ? !sameLabel(target, name) : Boolean(target));
  return (
    <div
      className="tool-row"
      data-state={state}
      data-open={open ? "" : undefined}
      data-expandable={expandable ? "" : undefined}
      data-linked={link ? "" : undefined}
      onClick={(event) => {
        // The row's empty space toggles too; its links and buttons do their own thing.
        if (!expandable) return;
        if ((event.target as Element).closest("a, button")) return;
        onClick();
      }}
    >
      <button
        className="tool-head"
        type="button"
        disabled={!expandable}
        onClick={onClick}
        aria-expanded={expandable ? open : undefined}
        data-state={state}
        data-shell={shell ? "" : undefined}
      >
        <span className="tool-ic">{icon}</span>
        <span className="tool-name">{name}</span>
        {showTarget ? (
          typeof target === "string" ? (
            <ToolTarget text={target} shell={shell} open={open} />
          ) : (
            <span className="tool-target">{target}</span>
          )
        ) : null}
      </button>
      {link ? (
        <a
          className="tool-target tool-link"
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          title={link.title}
        >
          <span>{link.label}</span>
          <IconExternal class="ext" />
        </a>
      ) : null}
      {link ? <span className="tool-fill" /> : null}
      {stat && (stat.adds > 0 || stat.dels > 0) ? (
        <span
          className="tool-stat"
          aria-label={`${stat.adds} added, ${stat.dels} removed`}
        >
          +{stat.adds} <i>−{stat.dels}</i>
        </span>
      ) : null}
      {chips}
      {badge ? <span className="tool-badge">{badge}</span> : null}
      {running ? <span className="tool-live" aria-label="running" /> : null}
      {open && onRaw ? (
        <button
          className="tool-raw"
          type="button"
          aria-pressed={raw ? "true" : "false"}
          title="Show the raw input and output"
          onClick={onRaw}
        >
          <IconBraces />
          raw
        </button>
      ) : null}
      {expandable ? (
        <span className="tool-chev" aria-hidden="true">
          <IconChevron class={`chev ${open ? "open" : ""}`} />
        </span>
      ) : null}
    </div>
  );
}

/**
 * The row's target. A collapsed shell command stays on one line, takes all the
 * room up to the chevron, and fades only when it is actually cut off; an
 * expanded one wraps at its logical operators.
 */
function ToolTarget({
  text,
  shell,
  open,
}: {
  text: string;
  shell?: boolean;
  open: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [clipped, setClipped] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!shell || open || !node) {
      setClipped(false);
      return;
    }
    const measure = () => setClipped(node.scrollWidth > node.clientWidth + 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [shell, open, text]);
  return (
    <span
      ref={ref}
      className="tool-target"
      data-clipped={clipped ? "" : undefined}
    >
      <TargetText text={text} wrap={Boolean(shell && open)} />
    </span>
  );
}

/**
 * An expanded shell command breaks before `&&`, `||`, and `;`. A zero-width
 * `<wbr>` creates only those break points; words stay whole. Collapsed rows get
 * none: browsers honour `<wbr>` even under `white-space: nowrap`, which would
 * cut the command at its first operator.
 */
function TargetText({ text, wrap }: { text: string; wrap: boolean }) {
  if (!wrap) return <>{text}</>;
  const parts = text.split(/(?=\s*(?:&&|\|\||;))/);
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 ? <wbr /> : null}
          {part}
        </Fragment>
      ))}
    </>
  );
}

export function CompactTool({ tool }: ToolSingleProps) {
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState(false);
  const expandable = Boolean(tool.output) || hasInput(tool);
  const Icon = TOOL_ICON[tool.name] ?? IconFile;
  const state = toolFailed(tool) ? "error" : tool.status;
  return (
    <div className="tool" data-state={state}>
      <ToolHead
        icon={<Icon />}
        name={tool.name}
        target={targetOf(tool)}
        state={state}
        badge={errorBadge(tool)}
        running={state === "running"}
        expandable={expandable}
        open={open}
        onClick={() => setOpen((value) => !value)}
        raw={raw}
        onRaw={() => setRaw((value) => !value)}
      />
      {open ? (
        raw ? (
          <RawSheet tool={tool} />
        ) : tool.output ? (
          <pre className="out">{tool.output}</pre>
        ) : (
          <InputSheet tool={tool} />
        )
      ) : null}
    </div>
  );
}

export function TerminalTool({ tool }: ToolSingleProps) {
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState(false);
  const command = commandOf(tool);
  const expandable = Boolean(tool.output) || hasInput(tool);
  const state = toolFailed(tool) ? "error" : tool.status;
  return (
    <div className="tool" data-state={state}>
      <ToolHead
        icon={<IconTerminal />}
        name={tool.name}
        target={command}
        state={state}
        badge={errorBadge(tool)}
        running={state === "running"}
        expandable={expandable}
        open={open}
        onClick={() => setOpen((value) => !value)}
        shell
        raw={raw}
        onRaw={() => setRaw((value) => !value)}
      />
      {open ? (
        raw ? (
          <RawSheet tool={tool} />
        ) : tool.output ? (
          <pre className="out">{tool.output}</pre>
        ) : null
      ) : null}
    </div>
  );
}

export function CodeTool({ tool, dark }: ToolSingleProps) {
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState(false);
  const expandable = Boolean(tool.output) || hasInput(tool);
  const Icon = TOOL_ICON[tool.name] ?? IconFile;
  const path = pathOf(tool);
  const state = toolFailed(tool) ? "error" : tool.status;
  return (
    <div className="tool" data-state={state}>
      <ToolHead
        icon={<Icon />}
        name={tool.name}
        target={path || targetOf(tool)}
        state={state}
        badge={errorBadge(tool)}
        running={state === "running"}
        expandable={expandable}
        open={open}
        onClick={() => setOpen((value) => !value)}
        raw={raw}
        onRaw={() => setRaw((value) => !value)}
      />
      {open && raw ? <RawSheet tool={tool} /> : null}
      {open && !raw && tool.output ? (
        <div className="tool-code">
          <CodeBlock code={tool.output} name={path} dark={dark} lineNumbers />
        </div>
      ) : null}
    </div>
  );
}

export function DiffTool({ tool, dark }: ToolSingleProps) {
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState(false);
  const Icon = TOOL_ICON[tool.name] ?? IconEdit;
  const target = tool.diff?.path || pathOf(tool) || targetOf(tool);
  const state = toolFailed(tool) ? "error" : tool.status;
  const stat = tool.diff
    ? diffStat(tool.diff.oldText, tool.diff.newText)
    : undefined;
  return (
    <div className="tool" data-state={state}>
      <ToolHead
        icon={<Icon />}
        name={tool.name}
        target={target}
        state={state}
        badge={errorBadge(tool)}
        running={state === "running"}
        expandable={Boolean(tool.diff)}
        open={open}
        onClick={() => setOpen((value) => !value)}
        stat={stat}
        raw={raw}
        onRaw={() => setRaw((value) => !value)}
      />
      {open && raw ? <RawSheet tool={tool} /> : null}
      {open && !raw && tool.diff ? (
        <div className="tool-diff">
          <DiffView
            name={tool.diff.path}
            oldText={tool.diff.oldText}
            newText={tool.diff.newText}
            dark={dark}
            layout="unified"
          />
        </div>
      ) : null}
    </div>
  );
}

/**
 * Any tool with no card of its own: the head row, and when open its input as a
 * key-value table and its output beside it.
 */
export function GenericTool({ tool }: ToolSingleProps) {
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState(false);
  const expandable = Boolean(tool.output) || hasInput(tool);
  const state = toolFailed(tool) ? "error" : tool.status;
  return (
    <div className="tool" data-state={state}>
      <ToolHead
        icon={<IconPlan />}
        name={tool.name}
        target={targetOf(tool)}
        state={state}
        badge={errorBadge(tool)}
        running={state === "running"}
        expandable={expandable}
        open={open}
        onClick={() => setOpen((value) => !value)}
        raw={raw}
        onRaw={() => setRaw((value) => !value)}
      />
      {open ? (
        raw ? (
          <RawSheet tool={tool} />
        ) : (
          <>
            <InputSheet tool={tool} />
            {tool.output ? <pre className="out">{tool.output}</pre> : null}
          </>
        )
      ) : null}
    </div>
  );
}

function hasInput(tool: ToolCall): boolean {
  const input = asInput(tool);
  return Boolean(input && Object.keys(input).length > 0);
}

/** The input's first level as a key-value table, in the card's sheet. */
export function InputSheet({ tool }: { tool: ToolCall }) {
  const input = asInput(tool);
  if (!input || Object.keys(input).length === 0) return null;
  return (
    <div className="sheet">
      <KvTable value={input} label="Input" />
    </div>
  );
}

/** The raw input and output, in the card's sheet. */
export function RawSheet({ tool }: { tool: ToolCall }) {
  return (
    <div className="sheet">
      <RawView tool={tool} />
    </div>
  );
}

export function errorBadge(tool: ToolCall): string | undefined {
  if (!toolFailed(tool)) return undefined;
  return tool.exitCode !== undefined && tool.exitCode !== 0
    ? `exit ${tool.exitCode}`
    : "failed";
}

export function ToolMulti({ tools, dark, name }: ToolMultiProps) {
  const [open, setOpen] = useState(true);
  const running = tools.some(
    (tool) => !toolFailed(tool) && tool.status === "running",
  );
  const failed = tools.some(toolFailed);
  const state = running ? "running" : failed ? "error" : "done";
  const stat = tools.reduce(
    (total, tool) => {
      if (!tool.diff) return total;
      const next = diffStat(tool.diff.oldText, tool.diff.newText);
      return { adds: total.adds + next.adds, dels: total.dels + next.dels };
    },
    { adds: 0, dels: 0 },
  );
  const Icon = TOOL_ICON[name] ?? IconPlan;
  return (
    <div className="tool tool-multi" data-state={state}>
      <ToolHead
        icon={<Icon />}
        name={name}
        target={`${tools.length} calls`}
        state={state}
        badge={failed ? "failed" : undefined}
        running={running}
        expandable
        open={open}
        onClick={() => setOpen((value) => !value)}
        stat={stat.adds || stat.dels ? stat : undefined}
      />
      {open ? (
        <div className="multi-body">
          {tools.map((tool) => {
            const Single = resolveRenderer(tool)?.renderers.single ?? CompactTool;
            return <Single key={tool.id} tool={tool} dark={dark} />;
          })}
        </div>
      ) : null}
    </div>
  );
}

export function PlanChecklist({
  steps,
}: {
  steps: { s: "done" | "active" | "todo"; t: string }[];
}) {
  return (
    <div className="plan">
      {steps.map((step, index) => (
        <div key={index} className="step" data-s={step.s}>
          <span className="m">
            {step.s === "done" ? <IconCheck /> : step.s === "active" ? "◐" : "○"}
          </span>
          <span>{step.t}</span>
        </div>
      ))}
    </div>
  );
}

for (const name of ["edit", "write", "multiedit", "patch"]) {
  registerTool(name, { single: DiffTool, multi: ToolMulti });
}
for (const name of ["read", "view", "cat"]) {
  registerTool(name, { single: CodeTool, multi: ToolMulti });
}
for (const name of ["glob", "grep", "list", "search"]) {
  registerTool(name, { single: CompactTool, multi: ToolMulti });
}
for (const name of ["bash", "terminal"]) {
  registerTool(name, { single: TerminalTool, multi: ToolMulti });
}
registerTool("plan", { single: GenericTool, multi: ToolMulti });

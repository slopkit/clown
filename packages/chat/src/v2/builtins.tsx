import { Fragment, useState, type ReactNode } from "react";
import { CodeBlock } from "./CodeBlock.js";
import { diffStat, DiffView } from "./Diff.js";
import {
  registerTool,
  resolveRenderer,
  type ToolMultiProps,
  type ToolSingleProps,
} from "./registry.js";
import { sameLabel, stripVerb, toolFailed } from "./tool-label.js";
import type { ToolCall } from "./types.js";
import {
  IconCheck,
  IconChevron,
  IconEdit,
  IconFile,
  IconPlan,
  IconTerminal,
  TOOL_ICON,
} from "./icons.js";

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

function ToolHead({
  icon,
  name,
  target,
  state,
  badge,
  running,
  expandable,
  open,
  onClick,
  shell,
  stat,
}: {
  icon: ReactNode;
  name: string;
  target: string;
  state: "running" | "done" | "error";
  badge?: string;
  running?: boolean;
  expandable: boolean;
  open: boolean;
  onClick: () => void;
  shell?: boolean;
  stat?: { adds: number; dels: number };
}) {
  const showTarget = !sameLabel(target, name);
  return (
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
        <span className="tool-target">
          <TargetText text={target} shell={shell} />
        </span>
      ) : null}
      {stat && (stat.adds > 0 || stat.dels > 0) ? (
        <span
          className="tool-stat"
          aria-label={`${stat.adds} added, ${stat.dels} removed`}
        >
          +{stat.adds} <i>−{stat.dels}</i>
        </span>
      ) : null}
      {badge ? <span className="tool-badge">{badge}</span> : null}
      {running ? <span className="tool-live" aria-label="running" /> : null}
      {expandable ? (
        <IconChevron class={`chev ${open ? "open" : ""}`} />
      ) : null}
    </button>
  );
}

/**
 * A shell command breaks before `&&`, `||`, and `;` when the row is expanded.
 * A zero-width `<wbr>` creates only those break points; words stay whole.
 */
function TargetText({ text, shell }: { text: string; shell?: boolean }) {
  if (!shell) return <>{text}</>;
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
  const expandable = Boolean(tool.output);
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
      />
      {open && tool.output ? <pre className="out">{tool.output}</pre> : null}
    </div>
  );
}

export function TerminalTool({ tool }: ToolSingleProps) {
  const [open, setOpen] = useState(false);
  const command = commandOf(tool);
  const expandable = Boolean(tool.output);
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
      />
      {open && tool.output ? <pre className="out">{tool.output}</pre> : null}
    </div>
  );
}

export function CodeTool({ tool, dark }: ToolSingleProps) {
  const [open, setOpen] = useState(false);
  const expandable = Boolean(tool.output);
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
      />
      {open && tool.output ? (
        <div className="tool-code">
          <CodeBlock code={tool.output} name={path} dark={dark} lineNumbers />
        </div>
      ) : null}
    </div>
  );
}

export function DiffTool({ tool, dark }: ToolSingleProps) {
  const [open, setOpen] = useState(false);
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
      />
      {open && tool.diff ? (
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

export function GenericTool({ tool }: ToolSingleProps) {
  const [open, setOpen] = useState(false);
  const expandable = Boolean(tool.output);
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
      />
      {open && tool.output ? <pre className="out">{tool.output}</pre> : null}
    </div>
  );
}

function errorBadge(tool: ToolCall): string | undefined {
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

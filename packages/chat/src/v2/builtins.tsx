import { useState, type ReactNode } from "react";
import { CodeBlock } from "./CodeBlock.js";
import { DiffView } from "./Diff.js";
import { registerTool, type ToolMultiProps, type ToolSingleProps } from "./registry.js";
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

export function targetOf(tool: ToolCall): string {
  if (tool.title) return tool.title;
  const location = tool.locations?.[0];
  if (location) return location.line ? `${location.path}:${location.line}` : location.path;
  const input = tool.input;
  if (input && typeof input === "object") {
    const rec = input as Record<string, unknown>;
    for (const key of ["path", "file", "filePath", "pattern", "command"]) {
      if (typeof rec[key] === "string") return rec[key] as string;
    }
  }
  return "";
}

/** The file a tool reads or writes, ignoring a human-readable title. */
export function pathOf(tool: ToolCall): string {
  const location = tool.locations?.[0];
  if (location?.path) return location.path;
  const input = asInput(tool);
  if (input) {
    for (const key of ["file_path", "filePath", "path", "file", "filename"]) {
      const value = input[key];
      if (typeof value === "string") return value;
    }
  }
  return "";
}

/** The command a shell tool runs, preferring the literal command over a title. */
export function commandOf(tool: ToolCall): string {
  const input = asInput(tool);
  if (input) {
    for (const key of ["command", "cmd", "script"]) {
      const value = input[key];
      if (typeof value === "string") return value;
    }
  }
  return targetOf(tool);
}

function ToolHead({
  icon,
  name,
  target,
  running,
  expandable,
  open,
  onClick,
}: {
  icon: ReactNode;
  name: string;
  target: string;
  running?: boolean;
  expandable: boolean;
  open: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className="tool-head"
      disabled={!expandable}
      onClick={onClick}
      aria-expanded={open}
    >
      <span className="tool-ic">{icon}</span>
      <span className="tool-name">{name}</span>
      {target ? <span className="tool-target">{target}</span> : null}
      {running ? <span className="tool-live" aria-label="running" /> : null}
      {expandable ? (
        <IconChevron class={`chev ${open ? "open" : ""}`} />
      ) : null}
    </button>
  );
}

export function CompactTool({ tool }: ToolSingleProps) {
  const [open, setOpen] = useState(false);
  const expandable = Boolean(tool.output);
  const Icon = TOOL_ICON[tool.name] ?? IconFile;
  return (
    <div className="tool" data-state={tool.status}>
      <ToolHead
        icon={<Icon />}
        name={tool.name}
        target={targetOf(tool)}
        running={tool.status === "running"}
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
  return (
    <div className="tool" data-state={tool.status}>
      <ToolHead
        icon={<IconTerminal />}
        name={tool.name}
        target={command}
        running={tool.status === "running"}
        expandable={expandable}
        open={open}
        onClick={() => setOpen((value) => !value)}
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
  return (
    <div className="tool" data-state={tool.status}>
      <ToolHead
        icon={<Icon />}
        name={tool.name}
        target={path || targetOf(tool)}
        running={tool.status === "running"}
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
  const target = tool.diff?.path ?? targetOf(tool);
  return (
    <div className="tool" data-state={tool.status}>
      <ToolHead
        icon={<Icon />}
        name={tool.name}
        target={target}
        running={tool.status === "running"}
        expandable={Boolean(tool.diff)}
        open={open}
        onClick={() => setOpen((value) => !value)}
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
  return (
    <div className="tool" data-state={tool.status}>
      <ToolHead
        icon={<IconPlan />}
        name={tool.name}
        target={targetOf(tool)}
        running={tool.status === "running"}
        expandable={expandable}
        open={open}
        onClick={() => setOpen((value) => !value)}
      />
      {open && tool.output ? <pre className="out">{tool.output}</pre> : null}
    </div>
  );
}

export function ToolMulti({ tools, dark, name }: ToolMultiProps) {
  const [open, setOpen] = useState(false);
  const running = tools.some((tool) => tool.status === "running");
  const Icon = TOOL_ICON[name] ?? IconPlan;
  return (
    <div className="tool tool-multi" data-state={running ? "running" : "done"}>
      <button
        className="tool-head"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span className="tool-ic">
          <Icon />
        </span>
        <span className="tool-name">{name}</span>
        <span className="tool-target">{tools.length} calls</span>
        <IconChevron class={`chev ${open ? "open" : ""}`} />
      </button>
      {open ? (
        <div className="multi-body">
          {tools.map((tool) => (
            <CompactTool key={tool.id} tool={tool} dark={dark} />
          ))}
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

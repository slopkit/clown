/**
 * Cards for the agency tools and the coding agents' planning, web and
 * subagent tools: the head row, and a sheet that shows the call's actual
 * parameters (the comment, the memory file, the draft's files) instead of the
 * tool's name alone. Every card keeps the raw toggle.
 */
import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";
import { errorBadge, RawSheet, ToolHead, type ToolLink } from "./builtins.tsx";
import { diffStat } from "./Diff.tsx";
import { Markdown } from "./Markdown.tsx";
import { registerTool, type ToolSingleProps } from "./registry.ts";
import {
  asRecord,
  bareToolName,
  byteSize,
  inputOf,
  lineCount,
  mrUrl,
  num,
  resultOf,
  sessionMrIid,
  str,
  useToolEnv,
} from "./tool-env.ts";
import { toolFailed } from "./tool-label.ts";
import type { GitStatus, SessionInfo, ToolCall } from "./types.ts";
import {
  IconAgent,
  IconCheck,
  IconComment,
  IconCommit,
  IconFolder,
  IconGlobe,
  IconMemoryWrite,
  IconMerge,
  IconNote,
  IconPlan,
  IconQuestion,
  IconSearch,
  IconSplitPlans,
  IconTag,
} from "./icons.tsx";

type Icon = ComponentType<{ class?: string }>;

/* ---------- shared pieces ---------- */

function Card({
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
        name={tool.name.includes("__") ? bareToolName(tool.name) : tool.name}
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

function Chip({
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

function ShaChip({ sha, href }: { sha: string; href?: string }) {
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

function Meta({ children }: { children: ReactNode }) {
  return <div className="sheet-meta">{children}</div>;
}

function MetaPair({ k, v }: { k: string; v: ReactNode }) {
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
function Clamp({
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

function MarkdownBody({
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

const LABEL_TONES: Record<string, string> = {
  "in-review": "blue",
  review: "blue",
  "ready-for-review": "blue",
  "changes-requested": "orange",
  "needs-changes": "orange",
  approved: "green",
  "deploy-approved": "green",
  merged: "green",
  done: "green",
  question: "purple",
  "needs-human": "purple",
  blocked: "red",
  failed: "red",
  "in-progress": "teal",
  doing: "teal",
  draft: "gray",
};
const TONE_CYCLE = ["blue", "teal", "orange", "purple", "green", "red"];

function toneOf(value: string): string {
  const known = LABEL_TONES[value.toLowerCase()];
  if (known) return known;
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TONE_CYCLE[hash % TONE_CYCLE.length];
}

/** A GitLab scoped label: the scope and the value in two segments. */
export function ScopedLabel({ label }: { label: string }) {
  const at = label.lastIndexOf("::");
  if (at === -1) {
    return (
      <span className="slabel" data-tone={toneOf(label)}>
        <span className="lv">{label}</span>
      </span>
    );
  }
  const scope = label.slice(0, at);
  const value = label.slice(at + 2);
  return (
    <span className="slabel" data-tone={toneOf(value)} title={label}>
      <span className="ls">{scope}</span>
      <span className="lv">{value}</span>
    </span>
  );
}

/** The MR or PR number at the end of a link to one. */
function iidFromUrl(url: string | undefined): number | undefined {
  const match = url?.match(/\/(?:merge_requests|pull)\/(\d+)/);
  return match ? Number(match[1]) : undefined;
}

function scoped(value: string, scope = "status"): string {
  return value.includes("::") ? value : `${scope}::${value}`;
}

/**
 * `!42`, linked. The tool's own URL wins (agency returns `webUrl`, `noteUrl`);
 * without one the link is rebuilt from the session's project, if it knows it.
 */
function mrLink(
  session: SessionInfo | undefined,
  iid: number | undefined,
  label: ReactNode,
  suffix = "",
  url?: string,
): ToolLink | undefined {
  if (url) return { href: url, label };
  const href = mrUrl(session, iid);
  return href ? { href: href + suffix, label } : undefined;
}

const STATUS_LETTER: Record<GitStatus, string> = {
  added: "A",
  untracked: "A",
  modified: "M",
  renamed: "R",
  deleted: "D",
  ignored: "",
};

type FileRow = { path: string; status?: string; adds?: number; dels?: number };

/** Look a path up in the session's git status and diffs. */
function fileRow(session: SessionInfo | undefined, path: string, removed = false): FileRow {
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

function FileList({ rows, label }: { rows: FileRow[]; label: string }) {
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

function FilesSummary({ rows }: { rows: FileRow[] }) {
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

function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function resultError(result: Record<string, unknown>): string | undefined {
  return str(result.error);
}

function sessionNoun(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/* ---------- merge request tools ---------- */

function MrCommentCard({ tool }: ToolSingleProps) {
  const session = useToolEnv();
  const input = inputOf(tool);
  const result = resultOf(tool);
  const iid = num(result.mrIid) || num(input.mrIid) || sessionMrIid(session);
  const noteId = num(result.noteId);
  const commit = str(result.commitSha);
  const body = str(input.body) ?? "";
  const images = Array.isArray(input.images) ? input.images : [];
  const label = commit
    ? `commit ${commit.slice(0, 7)}`
    : iid
      ? `!${iid}${noteId ? ` · note ${noteId}` : ""}`
      : undefined;
  const commitUrl = str(result.commitUrl);
  const link = commit
    ? commitUrl
      ? { href: commitUrl, label: label ?? "" }
      : undefined
    : iid
      ? mrLink(
          session,
          iid,
          label,
          noteId ? `#note_${noteId}` : "",
          str(result.noteUrl) ?? str(result.webUrl),
        )
      : undefined;
  const shotList = images.length > 0 ? (
        <ul className="sheet-shots" aria-label="Images">
          {images.map((image, index) => {
            const rec = asRecord(image);
            const path = str(rec?.path) ?? "";
            const caption = str(rec?.caption);
            return (
              <li key={index} title={path}>
                <IconFile />
                <span>{caption ?? path.split("/").pop()}</span>
              </li>
            );
          })}
        </ul>
      ) : null;
  return (
    <Card
      tool={tool}
      icon={IconComment}
      target={link ? undefined : label}
      link={link}
      chips={result.posted === true ? <Chip tone="ok">posted</Chip> : null}
      error={resultError(result)}
    >
      {body ? (
        <MarkdownBody text={body} after={shotList} />
      ) : (
        shotList
      )}
    </Card>
  );
}

function IconFile() {
  return <IconNote />;
}

const SECTIONS = ["plan", "execution", "body"];

function MrDescriptionCard({ tool }: ToolSingleProps) {
  const session = useToolEnv();
  const input = inputOf(tool);
  const result = resultOf(tool);
  const iid =
    num(input.mrIid) || iidFromUrl(str(result.webUrl)) || sessionMrIid(session);
  const section = str(result.section) ?? str(input.section) ?? "";
  const markdown = str(input.markdown) ?? str(input.description) ?? "";
  const label = iid ? `!${iid}${section ? ` · ${section}` : ""}` : section || "description";
  const link = mrLink(session, iid, label, "", str(result.webUrl));
  const characters = num(result.characters);
  return (
    <Card
      tool={tool}
      icon={IconPlan}
      target={link ? undefined : label}
      link={link}
      chips={result.updated === true ? <Chip tone="ok">updated</Chip> : null}
      error={resultError(result)}
    >
      {section ? (
        <Meta>
          <span className="sections" aria-label={`Section replaced: ${section}`}>
            {(SECTIONS.includes(section) ? SECTIONS : [section]).map((name) => (
              <span key={name} data-on={name === section ? "" : undefined}>
                {name}
              </span>
            ))}
          </span>
          {characters !== undefined ? (
            <span className="sp">description now {characters.toLocaleString("en")} chars</span>
          ) : null}
        </Meta>
      ) : null}
      {markdown ? <MarkdownBody text={markdown} /> : null}
    </Card>
  );
}

function MrOpenDraftCard({ tool }: ToolSingleProps) {
  const session = useToolEnv();
  const input = inputOf(tool);
  const result = resultOf(tool);
  const iid = num(result.mrIid);
  const title = str(input.title) ?? str(input.slug) ?? "";
  const webUrl = str(result.webUrl) ?? str(result.web_url);
  const label = iid ? `!${iid} ${title}`.trim() : title;
  const link = webUrl ? { href: webUrl, label } : mrLink(session, iid, label);
  const branch = str(result.sourceBranch) ?? str(input.sourceBranch);
  const paths = [...strings(input.paths)];
  const plan = str(input.planPath);
  if (plan && !paths.includes(plan)) paths.unshift(plan);
  const rows = paths.map((path) => fileRow(session, path));
  const description = str(input.description) ?? "";
  return (
    <Card
      tool={tool}
      icon={IconMerge}
      target={link ? undefined : label}
      link={link}
      chips={<Chip>{input.preview === true ? "preview" : "draft"}</Chip>}
      error={resultError(result)}
    >
      <Meta>
        {str(input.kind) ? <MetaPair k="kind" v={str(input.kind)} /> : null}
        {branch ? <MetaPair k="branch" v={branch} /> : null}
        <FilesSummary rows={rows} />
      </Meta>
      <FileList rows={rows} label="Files" />
      {description ? <MarkdownBody text={description} more="Show description" /> : null}
    </Card>
  );
}

function MrSetStatusCard({ tool }: ToolSingleProps) {
  const session = useToolEnv();
  const input = inputOf(tool);
  const result = resultOf(tool);
  const iid =
    num(input.mrIid) || iidFromUrl(str(result.webUrl)) || sessionMrIid(session);
  const from = str(result.from);
  const to = str(result.to) ?? str(input.to);
  const link = mrLink(session, iid, iid ? `!${iid}` : "merge request", "", str(result.webUrl));
  return (
    <Card
      tool={tool}
      icon={IconTag}
      target={link ? undefined : iid ? `!${iid}` : undefined}
      link={link}
      error={resultError(result)}
    >
      <div className="sheet-flow">
        {from ? (
          <>
            <ScopedLabel label={scoped(from)} />
            <span className="arrow" aria-label="to">
              →
            </span>
          </>
        ) : null}
        {to ? <ScopedLabel label={scoped(to)} /> : null}
      </div>
    </Card>
  );
}

function MrMergeCard({ tool }: ToolSingleProps) {
  const session = useToolEnv();
  const input = inputOf(tool);
  const result = resultOf(tool);
  const iid =
    num(input.mrIid) || iidFromUrl(str(result.webUrl)) || sessionMrIid(session);
  const webUrl = str(result.webUrl) ?? str(result.web_url);
  const label = iid ? `!${iid}` : "merge request";
  const link = webUrl ? { href: webUrl, label } : mrLink(session, iid, label);
  const merged = result.merged === true;
  const reason = str(result.reason) ?? str(result.state);
  return (
    <Card
      tool={tool}
      icon={IconMerge}
      target={link ? undefined : label}
      link={link}
      chips={
        merged ? (
          <Chip tone="ok">merged</Chip>
        ) : result.merged === false ? (
          <Chip tone="err">not merged</Chip>
        ) : null
      }
      error={resultError(result)}
    >
      {reason ? (
        <Meta>
          <MetaPair k={merged ? "note" : "reason"} v={reason.replace(/_/g, " ")} />
        </Meta>
      ) : null}
    </Card>
  );
}

function MrAskHumanCard({ tool }: ToolSingleProps) {
  const session = useToolEnv();
  const input = inputOf(tool);
  const result = resultOf(tool);
  const iid = num(result.mrIid) || num(input.mrIid) || sessionMrIid(session);
  const noteId = num(result.noteId);
  const link = mrLink(
    session,
    iid,
    `!${iid}`,
    noteId ? `#note_${noteId}` : "",
    str(result.noteUrl) ?? str(result.webUrl),
  );
  const label = str(result.label);
  return (
    <Card
      tool={tool}
      icon={IconQuestion}
      target={link ? undefined : iid ? `!${iid}` : undefined}
      link={link}
      error={resultError(result)}
    >
      {str(input.question) ? <MarkdownBody text={str(input.question) ?? ""} /> : null}
      {label || result.asked === true ? (
        <div className="sheet-meta sheet-meta-foot">
          {label ? <ScopedLabel label={label} /> : null}
          <span className="sp">{result.asked === true ? "waiting for a reply" : ""}</span>
        </div>
      ) : null}
    </Card>
  );
}

function MrRetypeCard({ tool }: ToolSingleProps) {
  const session = useToolEnv();
  const input = inputOf(tool);
  const result = resultOf(tool);
  const iid =
    num(input.mrIid) || iidFromUrl(str(result.webUrl)) || sessionMrIid(session);
  const link = mrLink(session, iid, iid ? `!${iid}` : "merge request", "", str(result.webUrl));
  const from = str(result.from);
  const to = str(input.kind) ?? str(input.to) ?? str(result.to);
  return (
    <Card
      tool={tool}
      icon={IconTag}
      target={link ? undefined : iid ? `!${iid}` : undefined}
      link={link}
      error={resultError(result)}
    >
      <div className="sheet-flow">
        {from ? (
          <>
            <ScopedLabel label={scoped(from, "kit")} />
            <span className="arrow">→</span>
          </>
        ) : null}
        {to ? <ScopedLabel label={scoped(to, "kit")} /> : null}
      </div>
    </Card>
  );
}

function MrAnnounceCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const result = resultOf(tool);
  const text = str(input.body) ?? str(input.message) ?? str(input.text) ?? "";
  return (
    <Card tool={tool} icon={IconComment} error={resultError(result)}>
      {text ? <MarkdownBody text={text} /> : null}
    </Card>
  );
}

function GitPushCard({ tool }: ToolSingleProps) {
  const session = useToolEnv();
  const input = inputOf(tool);
  const result = resultOf(tool);
  const branch = str(input.branch) ?? str(result.branch) ?? session?.branch;
  const sha = str(result.sha) ?? str(result.commitSha);
  const message = str(input.commitMessage) ?? "";
  const [subject, ...rest] = message.split("\n");
  const bodyText = rest.join("\n").trim();
  const rows = [
    ...strings(input.paths).map((path) => fileRow(session, path)),
    ...strings(input.removals).map((path) => fileRow(session, path, true)),
  ];
  const branchUrl = str(result.branchUrl);
  return (
    <Card
      tool={tool}
      icon={IconCommit}
      target={branchUrl ? undefined : branch}
      link={branchUrl && branch ? { href: branchUrl, label: branch } : undefined}
      chips={sha ? <ShaChip sha={sha} href={str(result.commitUrl)} /> : null}
      error={resultError(result)}
    >
      {message ? (
        <div className="sheet-commit">
          <b>{subject}</b>
          {bodyText ? `\n\n${bodyText}` : null}
        </div>
      ) : null}
      <FileList rows={rows} label="Files" />
    </Card>
  );
}

type PlanItem = { kind: string; slug: string; title: string; parentSlug?: string };

function SplitPlansCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const result = resultOf(tool);
  const items: PlanItem[] = (Array.isArray(input.items) ? input.items : [])
    .map((item) => asRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item) => ({
      kind: str(item.kind) ?? "",
      slug: str(item.slug) ?? "",
      title: str(item.title) ?? "",
      parentSlug: str(item.parentSlug),
    }));
  const depth = (item: PlanItem): number => {
    let level = 0;
    let parent = item.parentSlug;
    const seen = new Set<string>();
    while (parent && !seen.has(parent) && level < 4) {
      seen.add(parent);
      level += 1;
      parent = items.find((other) => other.slug === parent)?.parentSlug;
    }
    return level;
  };
  const spec = str(input.specSlug);
  const count = sessionNoun(items.length, "plan", "plans");
  return (
    <Card
      tool={tool}
      icon={IconSplitPlans}
      target={spec ? `${spec} → ${count}` : count}
      chips={result.committed === true ? <Chip tone="ok">committed</Chip> : null}
      error={resultError(result)}
    >
      <ul className="sheet-tree">
        {items.map((item) => (
          <li key={item.slug} style={{ "--depth": depth(item) } as CSSProperties}>
            <span className="k">{item.kind}</span>
            <span className="t" title={item.slug}>
              <b>{item.title}</b> · {item.slug}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ---------- memory ---------- */

function memoryTarget(input: Record<string, unknown>, path?: string): string {
  return [str(input.scope), path].filter(Boolean).join(" · ");
}

function MemoryWriteCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const result = resultOf(tool);
  // slopkit/mem replies in text: `wrote <path>`, then `mem: redacted <kinds>`.
  const reply = memText(tool, result);
  const path = str(result.path) ?? reply.match(/^wrote (.+)$/m)?.[1] ?? str(input.path);
  const redacted = reply.match(/^mem: redacted (.+)$/m)?.[1];
  const content = str(input.content) ?? "";
  const sha = str(result.sha);
  const error = resultError(result);
  const fileUrl = str(result.fileUrl);
  const target = memoryTarget(input, path);
  return (
    <Card
      tool={tool}
      icon={IconMemoryWrite}
      target={fileUrl ? undefined : target}
      link={fileUrl ? { href: fileUrl, label: target } : undefined}
      chips={
        <>
          {redacted ? <Chip>redacted {redacted}</Chip> : null}
          {sha ? (
            <ShaChip sha={sha} href={str(result.commitUrl)} />
          ) : result.committed === false || error ? (
            <Chip tone="err">not committed</Chip>
          ) : null}
        </>
      }
      error={error}
    >
      {content ? (
        <>
          <Meta>
            <span className="sp">
              {sessionNoun(lineCount(content), "line", "lines")} · {byteSize(content)}
            </span>
          </Meta>
          <MarkdownBody text={content} />
        </>
      ) : null}
    </Card>
  );
}

function MemoryReadCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const result = resultOf(tool);
  const content =
    str(result.content) ?? (Object.keys(result).length === 0 ? (tool.output ?? "") : "");
  const paths = strings(result.paths);
  return (
    <Card
      tool={tool}
      icon={IconNote}
      target={memoryTarget(input, str(input.path) ?? str(input.query))}
      error={resultError(result)}
    >
      {content ? <MarkdownBody text={content} /> : null}
      {!content && paths.length > 0 ? <PathList paths={paths} /> : null}
    </Card>
  );
}

type Hit = { path: string; line?: number; text: string };

/**
 * The text of a reply that is not JSON: slopkit/mem's MCP tools answer in
 * plain text, which `resultOf` leaves as an empty record.
 */
function memText(tool: ToolCall, result: Record<string, unknown>): string {
  return Object.keys(result).length === 0 ? (tool.output ?? "") : "";
}

/** slopkit/mem's grep reply: one `path:line:text` per match. */
function textHits(text: string): Hit[] {
  const hits: Hit[] = [];
  for (const line of text.split("\n")) {
    const match = /^([^:\n]+\.md):(\d+):(.*)$/.exec(line);
    if (match) hits.push({ path: match[1], line: Number(match[2]), text: match[3] });
  }
  return hits;
}

function hitsOf(result: Record<string, unknown>): Hit[] {
  const raw = Array.isArray(result.hits)
    ? result.hits
    : Array.isArray(result.results)
      ? result.results
      : [];
  return raw
    .map((item) => asRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item) => ({
      path: str(item.path) ?? str(item.file) ?? "",
      line: num(item.line),
      text: str(item.text) ?? str(item.snippet) ?? str(item.excerpt) ?? str(item.content) ?? "",
    }));
}

function matcher(pattern: string): RegExp | undefined {
  if (!pattern) return undefined;
  try {
    return new RegExp(pattern, "gi");
  } catch {
    return new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  }
}

function Highlight({ text, re }: { text: string; re?: RegExp }) {
  if (!re) return <>{text}</>;
  const parts: ReactNode[] = [];
  let last = 0;
  re.lastIndex = 0;
  for (const match of text.matchAll(re)) {
    const index = match.index ?? 0;
    if (!match[0]) break;
    if (index > last) parts.push(text.slice(last, index));
    parts.push(<mark key={index}>{match[0]}</mark>);
    last = index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function MemoryGrepCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const result = resultOf(tool);
  const pattern = str(input.pattern) ?? str(input.query) ?? "";
  const structured = hitsOf(result);
  const reply = memText(tool, result);
  const hits = structured.length > 0 ? structured : textHits(reply);
  const more = reply.match(/^… (\d+) more matches/m)?.[1];
  const re = matcher(pattern);
  const byPath = new Map<string, Hit[]>();
  for (const hit of hits) byPath.set(hit.path, [...(byPath.get(hit.path) ?? []), hit]);
  const scope = str(input.scope);
  const target = [str(input.pattern) ? `/${pattern}/` : pattern ? `“${pattern}”` : "", scope]
    .filter(Boolean)
    .join(" · ");
  const done = tool.status !== "running";
  return (
    <Card
      tool={tool}
      icon={IconSearch}
      target={target}
      chips={
        done ? (
          <Chip>
            {sessionNoun(hits.length + Number(more ?? 0), "hit", "hits")}
            {more ? `, ${hits.length} shown` : ""}
          </Chip>
        ) : null
      }
      error={resultError(result)}
    >
      {hits.length > 0 ? (
        <Clamp lines={hits.length + byPath.size} more="Show all">
          <ul className="sheet-grep">
            {[...byPath].map(([path, group]) => (
              <Fragment key={path}>
                <li className="f">{path}</li>
                {group.map((hit, index) => (
                  <li key={`${path}:${hit.line ?? index}`}>
                    <span className="ln">{hit.line ?? ""}</span>
                    <span className="tx">
                      <Highlight text={hit.text} re={re} />
                    </span>
                  </li>
                ))}
              </Fragment>
            ))}
          </ul>
        </Clamp>
      ) : done ? (
        <p className="sheet-empty">No matches.</p>
      ) : null}
    </Card>
  );
}

function PathList({ paths }: { paths: string[] }) {
  return (
    <Clamp lines={paths.length}>
      <FileList rows={paths.map((path) => ({ path }))} label="Paths" />
    </Clamp>
  );
}

function MemoryListCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const result = resultOf(tool);
  let paths = strings(result.paths);
  if (paths.length === 0) {
    const firstList = Object.values(result).find(
      (value) => Array.isArray(value) && strings(value).length > 0,
    );
    paths = strings(firstList);
  }
  if (paths.length === 0) {
    // slopkit/mem: one page per line, or `(no pages)`.
    paths = memText(tool, result)
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && line !== "(no pages)");
  }
  const target = [str(input.scope), str(input.prefix) ?? str(input.project)]
    .filter(Boolean)
    .join(" · ");
  const done = tool.status !== "running";
  return (
    <Card
      tool={tool}
      icon={IconFolder}
      target={target}
      chips={done ? <Chip>{sessionNoun(paths.length, "file", "files")}</Chip> : null}
      error={resultError(result)}
    >
      {paths.length > 0 ? <PathList paths={paths} /> : done ? <p className="sheet-empty">Empty.</p> : null}
    </Card>
  );
}

/* ---------- web, planning, subagents ---------- */

type SearchResult = { title: string; url: string; description: string };

function searchResults(tool: ToolCall): SearchResult[] {
  const result = resultOf(tool);
  const list = Array.isArray(result.results)
    ? result.results
    : Array.isArray(result.web)
      ? result.web
      : [];
  return list
    .map((item) => asRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item) => ({
      title: str(item.title) ?? str(item.url) ?? "",
      url: str(item.url) ?? str(item.link) ?? "",
      description: str(item.description) ?? str(item.snippet) ?? "",
    }))
    .filter((item) => item.url);
}

function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function WebSearchCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const result = resultOf(tool);
  const query = str(input.query) ?? str(input.q) ?? "";
  const results = searchResults(tool);
  const text = results.length === 0 && Object.keys(result).length === 0 ? tool.output : undefined;
  return (
    <Card
      tool={tool}
      icon={IconGlobe}
      target={query ? `“${query}”` : undefined}
      chips={results.length > 0 ? <Chip>{sessionNoun(results.length, "result", "results")}</Chip> : null}
      error={resultError(result)}
    >
      {results.length > 0 ? (
        <Clamp lines={results.length * 3}>
          <ul className="sheet-links">
            {results.map((item) => (
              <li key={item.url}>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.title}
                </a>
                <div className="u">{displayUrl(item.url)}</div>
                {item.description ? <div className="s">{item.description}</div> : null}
              </li>
            ))}
          </ul>
        </Clamp>
      ) : text ? (
        <MarkdownBody text={text} />
      ) : null}
    </Card>
  );
}

function WebFetchCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const url = str(input.url) ?? str(input.uri) ?? "";
  const format = str(input.format);
  const text = tool.output ?? "";
  return (
    <Card
      tool={tool}
      icon={IconGlobe}
      link={url ? { href: url, label: displayUrl(url), title: url } : undefined}
    >
      {format || text ? (
        <Meta>
          {format ? <MetaPair k="format" v={format} /> : null}
          {str(input.prompt) ? <MetaPair k="prompt" v={str(input.prompt)} /> : null}
          {text ? <span className="sp">{byteSize(text)}</span> : null}
        </Meta>
      ) : null}
      {text ? <MarkdownBody text={text} /> : null}
    </Card>
  );
}

type Todo = { text: string; state: "done" | "active" | "todo" };

function todosOf(input: Record<string, unknown>): Todo[] {
  const list = Array.isArray(input.todos)
    ? input.todos
    : Array.isArray(input.plan)
      ? input.plan
      : Array.isArray(input.items)
        ? input.items
        : [];
  return list
    .map((item) => asRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item) => {
      const status = (str(item.status) ?? "").toLowerCase();
      return {
        text: str(item.content) ?? str(item.step) ?? str(item.text) ?? str(item.title) ?? "",
        state:
          status === "completed" || status === "done"
            ? "done"
            : status === "in_progress" || status === "active" || status === "in-progress"
              ? "active"
              : "todo",
      } satisfies Todo;
    });
}

function TodoCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const todos = todosOf(input);
  const done = todos.filter((todo) => todo.state === "done").length;
  return (
    <Card tool={tool} icon={IconPlan} target={todos.length ? `${done} of ${todos.length} done` : undefined}>
      <div className="sheet-plan">
        {todos.map((todo, index) => (
          <div key={index} data-s={todo.state}>
            <span className="m" aria-label={todo.state}>
              {todo.state === "done" ? <IconCheck /> : todo.state === "active" ? "◐" : "○"}
            </span>
            <span>{todo.text}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function TaskCard({ tool }: ToolSingleProps) {
  const input = inputOf(tool);
  const description = str(input.description) ?? str(input.title);
  const agent = str(input.subagent_type) ?? str(input.subagentType) ?? str(input.agent);
  const prompt = str(input.prompt) ?? "";
  return (
    <Card tool={tool} icon={IconAgent} target={description ?? agent}>
      {agent ? (
        <Meta>
          <MetaPair k="agent" v={agent} />
        </Meta>
      ) : null}
      {prompt ? <MarkdownBody text={prompt} /> : null}
    </Card>
  );
}

/* ---------- registration ---------- */

const CARDS: Record<string, ComponentType<ToolSingleProps>> = {
  mr_comment: MrCommentCard,
  mr_update_description: MrDescriptionCard,
  mr_open_draft: MrOpenDraftCard,
  mr_set_status: MrSetStatusCard,
  mr_merge: MrMergeCard,
  mr_ask_human: MrAskHumanCard,
  mr_retype: MrRetypeCard,
  mr_announce: MrAnnounceCard,
  git_push_branch: GitPushCard,
  spec_split_to_plans: SplitPlansCard,
  memory_write: MemoryWriteCard,
  memory_read: MemoryReadCard,
  memory_recall: MemoryReadCard,
  memory_grep: MemoryGrepCard,
  memory_search: MemoryGrepCard,
  memory_list: MemoryListCard,
  memory_project_list: MemoryListCard,
  web_search: WebSearchCard,
  websearch: WebSearchCard,
  webfetch: WebFetchCard,
  web_fetch: WebFetchCard,
  todowrite: TodoCard,
  todo_write: TodoCard,
  update_plan: TodoCard,
  task: TaskCard,
  agent: TaskCard,
};

for (const [name, single] of Object.entries(CARDS)) {
  registerTool(name, { single });
}

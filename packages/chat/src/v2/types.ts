export type Attachment =
  | {
      id: string;
      kind: "element";
      label: string;
      selector: string;
      html: string;
      w: number;
      h: number;
    }
  | {
      id: string;
      kind: "shot";
      w: number;
      h: number;
      elements: { label: string; selector: string }[];
    }
  | {
      id: string;
      kind: "file";
      name: string;
      path: string;
      size?: number;
    };

export type QueuedPrompt = {
  id: string;
  text: string;
  attachments: Attachment[];
};

export type ToolStatus = "running" | "done" | "error";

export type ToolDiff = { path: string; oldText: string; newText: string };

export type ToolLocation = { path: string; line?: number };

export type ToolCall = {
  id: string;
  name: string;
  kind?: string;
  title?: string;
  status: ToolStatus;
  input?: unknown;
  output?: string;
  /** The harness's structured result, when it sends one beside the text. */
  rawOutput?: unknown;
  /** Process exit code, when the harness reports one. */
  exitCode?: number;
  /** Harness error text for a failed call with no content block. */
  errorText?: string;
  diff?: ToolDiff;
  locations?: ToolLocation[];
};

export type PlanStep = { s: "done" | "active" | "todo"; t: string };

export type ChatEntry =
  | { kind: "user"; id: string; text: string }
  | { kind: "assistant"; id: string; text: string }
  | { kind: "error"; id: string; text: string }
  | { kind: "thought"; id: string; text: string }
  | { kind: "plan"; id: string; steps: PlanStep[] }
  | { kind: "tool"; id: string; tool: ToolCall };

export type TurnState = "queued" | "running" | "done" | "error";

export type Turn = {
  id: string;
  text: string;
  state: TurnState;
  entries: ChatEntry[];
  attachments: Attachment[];
};

export type SessionUsage = { used: number; size: number };

export type SessionLayer = { name: string; href?: string; role?: string };

export type GitStatus =
  "added" | "modified" | "deleted" | "renamed" | "untracked" | "ignored";

export type GitEntry = { path: string; status: GitStatus };

export type FileDiff = { name: string; old: string; new: string };

export type SessionInfo = {
  agent?: string;
  agentHref?: string;
  status?: string;
  sessionId?: string;
  /** Human uptime of the runtime session, e.g. `14h 40m`. */
  uptime?: string;
  /** Agent image reference, shown in Context → Session. */
  image?: string;
  branch?: string;
  branchHref?: string;
  repo?: string;
  repoHref?: string;
  backend?: string;
  workdir?: string;
  base?: string;
  baseHref?: string;
  baseRef?: string;
  usage?: SessionUsage;
  turns?: number;
  tools?: number;
  layers?: SessionLayer[];
  context?: [string, string][];
  paths?: string[];
  git?: GitEntry[];
  diffs?: FileDiff[];
  /** How the Files and Git panes read the session's files. */
  files?: SessionFiles;
};

/** Reads the host answers. Each gives null when it fails, and is asked again later. */
export type SessionFiles = {
  /**
   * The paths of the repository, or with `root` of everything the agent has
   * around it. Asked once a pane needs it; an empty list is an answer.
   */
  list: (query: { root: boolean }) => Promise<string[] | null>;
  read: (path: string) => Promise<FilePreview | null>;
};

export type Tab = "chat" | "context" | "files" | "git" | "diff";

/** One file's text, or a marker that it is not text. */
export type FilePreview = {
  content?: string;
  binary?: boolean;
  truncated?: boolean;
  size?: number;
};

export type Side = "none" | "left" | "right";
export type Theme = "light" | "dark";
export type PickMode = "none" | "element" | "shot";

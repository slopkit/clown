import {
  createElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useId,
  type ReactNode,
} from "react";
import "../../../components/overlay/vk-popover.js";
import type { ChatItem } from "../model/types.js";
import type { ChatSource } from "../transport/index.js";
import type { ChatStatus } from "../model/types.js";
import { ContextPane } from "./Context.js";
import { Composer } from "./Composer.js";
import { DiffPane } from "./Diff.js";
import { FilesPane, GitPane } from "./Tree.js";
import { Minimap } from "./Minimap.js";
import { Transcript, useMinimap } from "./Transcript.js";
import { startDrag } from "./drag.js";
import { clamp } from "./minimap.js";
import {
  applyUpdates,
  createSessionState,
  finishRunning,
  makePrompt,
  removeQueued,
  renameTurn,
  startPrompt,
  type SessionState,
} from "./session.js";
import type { ToolRendererEntry } from "./registry.js";
import type {
  Attachment,
  FileDiff,
  GitEntry,
  PickMode,
  SessionInfo,
  Side,
  Tab,
  Theme,
  Turn,
} from "./types.js";
import {
  IconChat,
  IconDiff,
  IconFullscreen,
  IconGit,
  IconLayers,
  IconMaximize,
  IconMenu,
  IconMoon,
  IconPaneLeft,
  IconPaneRight,
  IconPaneTop,
  IconSun,
  IconTree,
} from "./icons.js";

export type AcpPromptResultLike = { stopReason: string; turnId?: string };

type VkPopoverElement = HTMLElement & {
  open: boolean;
  placement: string;
  dismissible: boolean;
  anchorElement: Element | null;
  reposition: () => void;
};

export type AcpChatLike = {
  source: ChatSource;
  prompt: (text: string) => Promise<AcpPromptResultLike>;
  cancel: () => Promise<void> | void;
};

export type ChatV2Handle = {
  connect: (input: ChatSource | AcpChatLike) => void;
  disconnect: () => void;
  setSession: (patch: Partial<SessionInfo>) => void;
  getSession: () => SessionInfo;
  setItems: (items: ChatItem[]) => void;
  appendUpdate: (update: unknown) => void;
  clear: () => void;
  setTheme: (theme: Theme) => void;
  setLayout: (side: Side) => void;
  addAttachment: (attachment: Attachment) => void;
  finishTurn: (turnId?: string) => void;
  getAutoscroll: () => boolean;
  setAutoscroll: (on: boolean) => void;
};

export type ChatV2Props = {
  session?: SessionInfo;
  density?: "comfortable" | "compact";
  disabled?: boolean;
  /**
   * Hide the dock title when the embedding page renders the session name and
   * image in its own chrome. The inner gutter stays so the header, transcript,
   * and composer keep one inset.
   */
  flush?: boolean;
  theme?: Theme;
  side?: Side;
  toolRenderers?: ToolRendererEntry[];
  onPrompt?: (text: string, attachments: Attachment[]) => void;
  onStop?: () => void;
  onCancel?: (turnId: string) => void;
  onLayout?: (side: Side) => void;
  onTab?: (tab: Tab) => void;
  onTheme?: (theme: Theme) => void;
  onAttachment?: (attachment: Attachment) => void;
  onPickRequest?: (mode: PickMode) => void;
  onShotRequest?: () => void;
  onFileRequest?: () => void;
  onReady?: (handle: ChatV2Handle) => void;
};

const TABS: {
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
const INSPECT_TABS = TABS.filter((tab) => tab.k !== "chat");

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

const PREFS_KEY = "slopkit.chat.prefs";

type Prefs = {
  pane?: Side;
  sidew?: number;
  inspw?: number;
  theme?: Theme;
  tab?: Tab;
  insp?: Tab;
};

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? (JSON.parse(raw) as Prefs) : {};
  } catch {
    return {};
  }
}

function savePrefs(prefs: Prefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* ignore */
  }
}

/** Fallback when `--vk-breakpoint-sm` is unreadable (matches vk-breakpoints-init). */
const PHONE_BREAKPOINT_FALLBACK = 640;

/**
 * Read `--vk-breakpoint-sm` off `:root` and parse it to a number of pixels.
 * The token is not present inside the shadow tree, so the element reads it in
 * JS; parsing also avoids feeding a bare `px` string to `matchMedia`.
 */
function readPhoneBreakpoint(): number {
  if (typeof document === "undefined") return PHONE_BREAKPOINT_FALLBACK;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue("--vk-breakpoint-sm")
    .trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : PHONE_BREAKPOINT_FALLBACK;
}

type FileAttachment = Extract<Attachment, { kind: "file" }>;

/**
 * Attachments that carry a path in the session (uploaded files) travel to the
 * agent as prompt text. The element has no binary channel in ACP, so the path
 * is the contract, exactly like pasting it by hand.
 */
function promptText(text: string, atts: Attachment[]): string {
  const files = atts.filter((a): a is FileAttachment => a.kind === "file");
  if (files.length === 0) return text;
  const listing = files.map((file) => `- ${file.path}`).join("\n");
  return `${text}\n\nAttached files (read them from these paths):\n${listing}`.trim();
}

function turnsFromItems(items: ChatItem[]): Turn[] {  const turns: Turn[] = [];
  let current: Turn | null = null;
  let n = 0;
  for (const item of items) {
    if (item.kind === "user") {
      current = {
        id: `item-${n++}`,
        text: item.text.replace(/^›\s*/, ""),
        state: "done",
        entries: [],
        attachments: [],
      };
      turns.push(current);
      continue;
    }
    if (!current) {
      current = {
        id: `item-${n++}`,
        text: "",
        state: "done",
        entries: [],
        attachments: [],
      };
      turns.push(current);
    }
    if (item.kind === "tool" && item.tool) {
      current.entries.push({
        kind: "tool",
        id: item.key,
        tool: {
          id: item.tool.id ?? item.key,
          name: item.tool.name,
          status:
            item.tool.state === "output-error"
              ? "error"
              : item.tool.state === "output-available"
                ? "done"
                : "running",
          ...(item.tool.input !== undefined ? { input: item.tool.input } : {}),
          ...(typeof item.tool.output === "string"
            ? { output: item.tool.output }
            : {}),
        },
      });
      continue;
    }
    if (
      item.kind === "assistant" ||
      item.kind === "thought" ||
      item.kind === "error"
    ) {
      current.entries.push({ kind: item.kind, id: item.key, text: item.text });
    }
  }
  return turns;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

/** Normalize a context payload (pair array or object map) to key/value pairs. */
function contextPairs(value: unknown): [string, string][] | undefined {
  if (Array.isArray(value)) {
    const pairs = value
      .map((item) => {
        if (Array.isArray(item) && item.length >= 2) {
          return [String(item[0]), String(item[1])] as [string, string];
        }
        const rec = asRecord(item);
        if (rec && typeof rec.key === "string") {
          return [rec.key, String(rec.value ?? "")] as [string, string];
        }
        return null;
      })
      .filter((pair): pair is [string, string] => pair !== null);
    return pairs;
  }
  const rec = asRecord(value);
  if (rec) {
    return Object.entries(rec).map(
      ([key, entry]) =>
        [key, typeof entry === "string" ? entry : JSON.stringify(entry)] as [
          string,
          string,
        ],
    );
  }
  return undefined;
}

/** Map a `git status --porcelain` XY code to the element's GitStatus. */
function normalizeGitStatus(code: unknown): GitEntry["status"] {
  const value = String(code ?? "");
  if (value.includes("?")) return "untracked";
  if (value.includes("!")) return "ignored";
  const ch = value.trim()[0] ?? "";
  if (ch === "A" || ch === "C") return "added";
  if (ch === "D") return "deleted";
  if (ch === "R") return "renamed";
  if (ch === "M") return "modified";
  return "modified";
}

/** Accept a route/extension git payload (`{entries}` / `{git}` / array). */
function gitEntriesFrom(
  value: unknown,
): { git: GitEntry[]; paths: string[] } | null {
  const rec = asRecord(value);
  let raw: unknown[] | undefined;
  if (Array.isArray(value)) raw = value;
  else if (rec) {
    if (Array.isArray(rec.entries)) raw = rec.entries;
    else if (Array.isArray(rec.git)) raw = rec.git;
  }
  if (!raw) return null;
  const git: GitEntry[] = [];
  for (const item of raw) {
    const entry = asRecord(item);
    if (!entry) continue;
    const path = typeof entry.path === "string" ? entry.path : undefined;
    if (!path) continue;
    git.push({ path, status: normalizeGitStatus(entry.status) });
  }
  return { git, paths: git.map((entry) => entry.path) };
}

/**
 * Reconstruct per-file old/new text from a unified diff. The runtime returns a
 * single `git diff` string; the Diff/Git panes render `{name, old, new}`.
 */
function parseUnifiedDiff(text: unknown): FileDiff[] {
  if (typeof text !== "string" || !text.trim()) return [];
  const files: FileDiff[] = [];
  let current: { name: string; old: string[]; new: string[] } | null = null;
  const finalize = () => {
    if (current) {
      files.push({
        name: current.name,
        old: current.old.join("\n"),
        new: current.new.join("\n"),
      });
    }
  };
  for (const line of text.split("\n")) {
    if (line.startsWith("diff --git ")) {
      finalize();
      const match = line.match(/ b\/(.+)$/);
      current = { name: match ? match[1] : line.slice(11), old: [], new: [] };
      continue;
    }
    if (!current) continue;
    if (line.startsWith("@@")) continue;
    if (line.startsWith("--- ") || line.startsWith("+++ ")) continue;
    if (
      /^(index |new file|deleted file|similarity |rename |copy |old mode|new mode)/.test(
        line,
      )
    ) {
      continue;
    }
    if (line.startsWith("\\ No newline")) continue;
    if (line.startsWith("+")) current.new.push(line.slice(1));
    else if (line.startsWith("-")) current.old.push(line.slice(1));
    else if (line.startsWith(" ")) {
      current.old.push(line.slice(1));
      current.new.push(line.slice(1));
    } else if (line.length > 0) {
      current.old.push(line);
      current.new.push(line);
    }
  }
  finalize();
  return files;
}

function mergeRigUpdate(session: SessionInfo, update: unknown): SessionInfo {
  if (!update || typeof update !== "object") return session;
  const rec = update as Record<string, unknown>;
  const kind = rec.sessionUpdate;
  if (kind === "_rig/session_context") {
    const pairs = contextPairs(rec.context);
    return {
      ...session,
      ...(pairs ? { context: pairs } : {}),
      ...(Array.isArray(rec.paths) ? { paths: rec.paths as string[] } : {}),
      ...(rec.usage ? { usage: rec.usage as SessionInfo["usage"] } : {}),
      ...(typeof rec.agent === "string" ? { agent: rec.agent } : {}),
      ...(typeof rec.status === "string" ? { status: rec.status } : {}),
      ...(typeof rec.backend === "string" ? { backend: rec.backend } : {}),
      ...(typeof rec.workdir === "string" ? { workdir: rec.workdir } : {}),
      ...(typeof rec.base === "string" ? { base: rec.base } : {}),
      ...(typeof rec.branch === "string" ? { branch: rec.branch } : {}),
      ...(typeof rec.repo === "string" ? { repo: rec.repo } : {}),
    };
  }
  if (kind === "_rig/git_status") {
    const parsed = gitEntriesFrom(rec.status ?? rec.git ?? rec);
    if (!parsed) return session;
    // git status is the changed-file subset; it must not clobber the file tree,
    // which the Files pane fetches separately.
    return { ...session, git: parsed.git };
  }
  if (kind === "_rig/file_diff") {
    const diffRec = asRecord(rec.diff) ?? rec;
    const diffs = parseUnifiedDiff(diffRec.diff);
    const untracked = Array.isArray(diffRec.untracked)
      ? (diffRec.untracked as string[])
      : [];
    for (const name of untracked) diffs.push({ name, old: "", new: "" });
    if (diffs.length === 0) return session;
    return { ...session, diffs };
  }
  return session;
}

function mergeRemote(
  session: SessionInfo,
  context: unknown,
  git: unknown,
  diff: unknown,
): SessionInfo {
  let next = session;
  const ctx = asRecord(context);
  if (ctx) {
    const pairs = contextPairs(ctx.context);
    if (pairs) next = { ...next, context: pairs };
    if (Array.isArray(ctx.paths))
      next = { ...next, paths: ctx.paths as string[] };
    if (ctx.usage) next = { ...next, usage: ctx.usage as SessionInfo["usage"] };
    if (typeof ctx.agent === "string") next = { ...next, agent: ctx.agent };
    if (typeof ctx.branch === "string") next = { ...next, branch: ctx.branch };
    if (typeof ctx.repo === "string") next = { ...next, repo: ctx.repo };
    if (typeof ctx.status === "string") next = { ...next, status: ctx.status };
    if (typeof ctx.backend === "string")
      next = { ...next, backend: ctx.backend };
    if (typeof ctx.workdir === "string")
      next = { ...next, workdir: ctx.workdir };
    if (typeof ctx.base === "string") next = { ...next, base: ctx.base };
  }
  const parsedGit = gitEntriesFrom(git);
  // `git` is the changed-file subset; the file tree is fetched separately.
  if (parsedGit) next = { ...next, git: parsedGit.git };

  const diffRec = asRecord(diff);
  const diffs = parseUnifiedDiff(diffRec?.diff);
  // Structured `{files|diffs:[{path,oldText,newText}]}` payloads also accepted.
  const files = Array.isArray(diff)
    ? diff
    : Array.isArray(diffRec?.files)
      ? diffRec.files
      : Array.isArray(diffRec?.diffs)
        ? diffRec.diffs
        : [];
  for (const item of files as unknown[]) {
    const rec = asRecord(item);
    if (!rec) continue;
    const name =
      typeof rec.path === "string"
        ? rec.path
        : typeof rec.name === "string"
          ? rec.name
          : undefined;
    const oldText =
      typeof rec.oldText === "string"
        ? rec.oldText
        : typeof rec.old === "string"
          ? rec.old
          : undefined;
    const newText =
      typeof rec.newText === "string"
        ? rec.newText
        : typeof rec.new === "string"
          ? rec.new
          : undefined;
    if (name && oldText !== undefined && newText !== undefined) {
      diffs.push({ name, old: oldText, new: newText });
    }
  }
  if (diffs.length > 0) next = { ...next, diffs };
  return next;
}

export function ChatV2({
  session: sessionProp,
  density = "comfortable",
  disabled,
  flush,
  theme: themeProp,
  side: sideProp,
  onPrompt,
  onStop,
  onCancel,
  onLayout,
  onTab,
  onTheme,
  onAttachment,
  onPickRequest,
  onShotRequest,
  onFileRequest,
  onReady,
}: ChatV2Props) {
  const saved = useRef<Prefs>(loadPrefs()).current;
  const [side, setSide] = useState<Side>(sideProp ?? saved.pane ?? "none");
  const [paneW, setPaneW] = useState(Number(saved.sidew ?? 240));
  const [inspW, setInspW] = useState(Number(saved.inspw ?? 380));
  const [theme, setTheme] = useState<Theme>(
    themeProp ?? saved.theme ?? "light",
  );
  const [tab, setTab] = useState<Tab>(saved.tab ?? "chat");
  const [inspect, setInspect] = useState<Tab>(saved.insp ?? "diff");
  const [session, setSessionState] = useState<SessionInfo>(sessionProp ?? {});
  const [state, setState] = useState<SessionState>(createSessionState);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [pickMode, setPickMode] = useState<PickMode>("none");
  const [autoscroll, setAutoscroll] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [fill, setFill] = useState(false);
  const [nativeFull, setNativeFull] = useState(false);
  const [pop, setPop] = useState<{
    text: string;
    x: number;
    y: number;
    kind: "user" | "bot";
  } | null>(null);
  // The workdir file tree is fetched lazily, only once a pane that needs it is
  // shown, so a huge repository never rides along with the session context.
  const [files, setFiles] = useState<string[] | null>(null);
  const [rootFiles, setRootFiles] = useState<string[] | null>(null);
  const filesRequestedRef = useRef(false);
  const rootFilesRequestedRef = useRef(false);
  const layoutBtnRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<VkPopoverElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [phone, setPhone] = useState(false);
  const streamRef = useRef<HTMLDivElement>(null);
  const acpRef = useRef<AcpChatLike | null>(null);
  const disposeRef = useRef<(() => void) | null>(null);
  const stateRef = useRef(state);
  const sessionRef = useRef(session);
  const autoscrollRef = useRef(autoscroll);
  autoscrollRef.current = autoscroll;
  const hideTimer = useRef<number | null>(null);
  stateRef.current = state;
  sessionRef.current = session;
  const dark = theme === "dark";

  const running = state.turns.some((turn) => turn.state === "running");
  const { marks, win } = useMinimap(streamRef, state.turns);
  const streamId = `chat-stream-${useId()}`;

  const scrubTo = useCallback((fraction: number) => {
    const el = streamRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    el.scrollTop = clamp(fraction, 0, 1) * max;
  }, []);

  const toggleAutoscroll = useCallback(() => {
    const next = !autoscrollRef.current;
    setAutoscroll(next);
    if (next) {
      const el = streamRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    }
  }, []);

  // Follow new content while the lock is on and the user is not scrubbing.
  useEffect(() => {
    if (didInitialScroll.current === false) return;
    if (!autoscroll || dragging) return;
    const el = streamRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        if (autoscrollRef.current) el.scrollTop = el.scrollHeight;
      });
    }
  }, [state.turns, autoscroll, dragging]);

  // On first open, land at the latest message instead of the top of history.
  const didInitialScroll = useRef(false);
  useEffect(() => {
    if (didInitialScroll.current || state.turns.length === 0) return;
    const el = streamRef.current;
    if (!el) return;
    didInitialScroll.current = true;
    el.scrollTop = el.scrollHeight;
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight;
      });
    }
  }, [state.turns.length]);

  // The element answers its own width: container queries only reach
  // descendants, so a phone rule keyed to the element's width has to be a
  // `data-*` attribute on `.sk-chat`. Measure once before paint (the observer
  // misses the initial size — and jsdom has no ResizeObserver at all), then let
  // the observer handle later resizes.
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    // A width of 0 means "not laid out yet" (jsdom reports 0, and a detached or
    // display:none stage would too), so it leaves the attribute unset rather
    // than calling the element a phone; the observer sets it on the first real
    // box. A real browser therefore paints desktop and corrects on the first
    // observer frame for a genuinely phone-width stage.
    const apply = (width: number) => {
      setPhone(width > 0 && width < readPhoneBreakpoint());
    };
    apply(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      apply(entry ? entry.contentRect.width : el.getBoundingClientRect().width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (themeProp) setTheme(themeProp);
  }, [themeProp]);
  useEffect(() => {
    if (sideProp) setSide(sideProp);
  }, [sideProp]);
  useEffect(() => {
    if (sessionProp) setSessionState(sessionProp);
  }, [sessionProp]);

  useEffect(() => {
    const base = session.baseUrl;
    const id = session.sessionId;
    if (!base || !id || typeof fetch !== "function") return;
    let alive = true;
    const headers: Record<string, string> = {};
    if (session.token) headers.authorization = `Bearer ${session.token}`;
    const get = (path: string): Promise<unknown> =>
      fetch(`${base}${path}`, { headers })
        .then((response) => (response.ok ? response.json() : null))
        .catch(() => null);
    void Promise.all([
      get(`/v1/sessions/${id}/context`),
      get(`/v1/sessions/${id}/git/status`),
      get(`/v1/sessions/${id}/git/diff`),
    ]).then(([context, git, diff]) => {
      if (!alive) return;
      setSessionState((prev) => mergeRemote(prev, context, git, diff));
    });
    return () => {
      alive = false;
    };
  }, [session.baseUrl, session.sessionId, session.token]);

  // A new session invalidates the cached trees.
  useEffect(() => {
    filesRequestedRef.current = false;
    rootFilesRequestedRef.current = false;
    setFiles(null);
    setRootFiles(null);
  }, [session.sessionId]);

  // The Git pane needs the repository tree; the Files pane browses the agent
  // chroot from `/` (the materialized home plus the workdir). Fetch each on
  // demand and keep them separate so git status never paints home files.
  const filesVisible = side === "right" ? inspect === "git" : tab === "git";
  const rootVisible = side === "right" ? inspect === "files" : tab === "files";
  const requestFiles = useCallback(
    (
      path: string,
      requested: { current: boolean },
      set: (next: string[] | null) => void,
    ) => {
      const base = session.baseUrl;
      const id = session.sessionId;
      if (!base || !id || typeof fetch !== "function" || requested.current)
        return;
      requested.current = true;
      const headers: Record<string, string> = {};
      if (session.token) headers.authorization = `Bearer ${session.token}`;
      void fetch(`${base}${path}`, { headers })
        .then((response) => (response.ok ? response.json() : null))
        .then((body: { files?: string[] } | null) => {
          if (body && Array.isArray(body.files)) set(body.files);
          else requested.current = false;
        })
        .catch(() => {
          requested.current = false;
        });
    },
    [session.baseUrl, session.sessionId, session.token],
  );
  useEffect(() => {
    if (filesVisible)
      requestFiles(
        `/v1/sessions/${session.sessionId}/files`,
        filesRequestedRef,
        setFiles,
      );
  }, [filesVisible, requestFiles, session.sessionId]);
  useEffect(() => {
    if (rootVisible)
      requestFiles(
        `/v1/sessions/${session.sessionId}/files?root=1`,
        rootFilesRequestedRef,
        setRootFiles,
      );
  }, [rootVisible, requestFiles, session.sessionId]);

  const readFile = useCallback(async (path: string) => {
    const base = sessionRef.current.baseUrl;
    const id = sessionRef.current.sessionId;
    if (!base || !id || typeof fetch !== "function") return null;
    const headers: Record<string, string> = {};
    if (sessionRef.current.token) {
      headers.authorization = `Bearer ${sessionRef.current.token}`;
    }
    const response = await fetch(
      `${base}/v1/sessions/${id}/file?path=${encodeURIComponent(path)}`,
      { headers },
    ).catch(() => null);
    if (!response?.ok) return null;
    return (await response.json().catch(() => null)) as {
      content?: string;
      binary?: boolean;
      truncated?: boolean;
      size?: number;
    } | null;
  }, []);

  useEffect(() => {
    savePrefs({
      pane: side,
      sidew: paneW,
      inspw: inspW,
      theme,
      tab,
      insp: inspect,
    });
  }, [side, paneW, inspW, theme, tab, inspect]);

  useEffect(() => {
    onTheme?.(theme);
  }, [theme, onTheme]);

  const setSideAndEmit = useCallback(
    (next: Side) => {
      setSide(next);
      onLayout?.(next);
    },
    [onLayout],
  );
  const setTabAndEmit = useCallback(
    (next: Tab) => {
      setTab(next);
      onTab?.(next);
    },
    [onTab],
  );

  const handleUpdate = useCallback((update: unknown) => {
    const rec =
      update && typeof update === "object"
        ? (update as Record<string, unknown>)
        : undefined;
    if (
      rec &&
      typeof rec.sessionUpdate === "string" &&
      rec.sessionUpdate.startsWith("_rig/")
    ) {
      setSessionState((prev) => mergeRigUpdate(prev, update));
      // The runtime sends `_rig/session_context` after a turn settles. When the
      // `session/prompt` response is lost, this idle status is the only signal
      // that the turn ended; without it every later message queues.
      if (
        rec.sessionUpdate === "_rig/session_context" &&
        rec.status === "idle"
      ) {
        setState((prev) => finishRunning(prev));
      }
      return;
    }
    setState((prev) => applyUpdates(prev, update));
  }, []);

  const send = useCallback(
    (text: string, atts: Attachment[]) => {
      const base = makePrompt(stateRef.current, text, atts);
      const prompt = base.prompt;
      setState(startPrompt(base.state, prompt));
      onPrompt?.(text, atts);
      const acp = acpRef.current;
      if (acp) {
        acp
          .prompt(promptText(text, atts))
          .then((result) => {
            setState((prev) =>
              finish(
                result.turnId
                  ? renameTurn(prev, prompt.id, result.turnId)
                  : prev,
                result.turnId ?? prompt.id,
                result.stopReason,
              ),
            );
          })
          .catch(() => {
            setState((prev) => finish(prev, prompt.id, "error"));
          });
      }
    },
    [onPrompt],
  );

  const flushNext = useCallback(() => {
    const queued = stateRef.current.queue;
    if (queued.length === 0) return;
    const [next, ...rest] = queued;
    const prompt = next;
    setState((prev) => startPrompt({ ...prev, queue: rest }, prompt));
    onPrompt?.(prompt.text, prompt.attachments);
    acpRef.current
      ?.prompt(promptText(prompt.text, prompt.attachments))
      .then((result) => {
        setState((prev) =>
          finish(
            result.turnId ? renameTurn(prev, prompt.id, result.turnId) : prev,
            result.turnId ?? prompt.id,
            result.stopReason,
          ),
        );
      })
      .catch(() => {
        setState((prev) => finish(prev, prompt.id, "error"));
      });
  }, [onPrompt]);

  useEffect(() => {
    if (!running && state.queue.length > 0) flushNext();
  }, [running, state.queue, flushNext]);

  const onSubmit = useCallback(
    (text: string, atts: Attachment[]) => {
      if (!text && atts.length === 0) return;
      if (running) {
        const base = makePrompt(stateRef.current, text, atts);
        setState((prev) => ({ ...prev, queue: [...prev.queue, base.prompt] }));
      } else {
        send(text, atts);
      }
      setDraft("");
      setAttachments([]);
    },
    [running, send],
  );

  const markRunningDone = useCallback(() => {
    setState((prev) => ({
      ...prev,
      turns: prev.turns.map((turn) =>
        turn.state === "running" ? { ...turn, state: "done" } : turn,
      ),
    }));
  }, []);

  const onSendNow = useCallback(
    (text: string, atts: Attachment[]) => {
      const activeTurn = stateRef.current.turns.find(
        (turn) => turn.state === "running",
      );
      if (activeTurn) {
        onCancel?.(activeTurn.id);
        onStop?.();
      }
      void acpRef.current?.cancel();
      const hasDraft = Boolean(text) || atts.length > 0;
      if (hasDraft) {
        markRunningDone();
        send(text, atts);
        setDraft("");
        setAttachments([]);
        return;
      }
      const queued = stateRef.current.queue;
      if (queued.length === 0) return;
      markRunningDone();
      const joined = queued
        .map((item) => item.text)
        .filter(Boolean)
        .join("\n");
      const merged = queued.flatMap((item) => item.attachments);
      setState((prev) => ({ ...prev, queue: [] }));
      send(joined, merged);
    },
    [markRunningDone, send, onCancel, onStop],
  );

  const onUnqueue = useCallback((index: number) => {
    const { state: next, restored } = removeQueued(stateRef.current, index);
    setState(next);
    if (restored) {
      if (restored.text) {
        setDraft((prev) =>
          prev ? `${prev}\n${restored.text}` : restored.text,
        );
      }
      if (restored.attachments.length > 0) {
        setAttachments((prev) => [...prev, ...restored.attachments]);
      }
    }
  }, []);

  const onPick = useCallback(
    (mode: PickMode) => {
      setPickMode(mode);
      // "shot" is a region drag; "element" and "none" flow through the same
      // request so a cancel stops whatever the host started.
      if (mode === "shot") onShotRequest?.();
      else onPickRequest?.(mode);
    },
    [onPickRequest, onShotRequest],
  );

  useEffect(() => {
    if (pickMode === "none") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onPick("none");
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [pickMode, onPick]);

  const scrollTop = useCallback((selector: string) => {
    const el = streamRef.current;
    const node = el?.querySelector<HTMLElement>(selector);
    if (el && node) el.scrollTo({ top: node.offsetTop, behavior: "smooth" });
  }, []);

  const showPop = useCallback(
    (text: string, el: HTMLElement, kind: "user" | "bot") => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
      const rect = el.getBoundingClientRect();
      setPop({
        text: text || "(no message)",
        x: Math.max(8, Math.min(rect.right + 10, window.innerWidth - 296)),
        y: rect.top - 6,
        kind,
      });
    },
    [],
  );
  const hidePop = useCallback(() => {
    hideTimer.current = window.setTimeout(() => setPop(null), 160);
  }, []);

  useEffect(() => {
    if (!layoutOpen) return;
    const onDoc = (event: MouseEvent) => {
      // The event is retargeted to the shadow host by the time it reaches
      // `document`, so inspect the composed path to see whether the press
      // started inside the trigger or the popover.
      const path =
        typeof event.composedPath === "function" ? event.composedPath() : [];
      const inside = path.some(
        (node) =>
          node instanceof Element &&
          (node === popoverRef.current || node.closest(".layout-switch")),
      );
      if (inside) return;
      setLayoutOpen(false);
    };
    document.addEventListener("mousedown", onDoc, true);
    return () => document.removeEventListener("mousedown", onDoc, true);
  }, [layoutOpen]);

  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;
    const close = () => setLayoutOpen(false);
    el.addEventListener("vk-close", close);
    return () => el.removeEventListener("vk-close", close);
  }, []);

  // Re-anchor after a layout switch so the popover follows the menu button.
  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;
    el.anchorElement = layoutBtnRef.current;
    el.open = layoutOpen;
    if (layoutOpen) el.reposition();
  }, [layoutOpen, side]);

  // Fill-the-window mode promotes the chat root to the top layer with the
  // Popover API. Unlike `position: fixed`, that escapes transformed ancestors
  // such as the dock panel's intro animation.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !fill) return;
    if (typeof el.showPopover !== "function") return;
    el.setAttribute("popover", "manual");
    try {
      el.showPopover();
    } catch {
      el.removeAttribute("popover");
    }
    return () => {
      try {
        el.hidePopover();
      } catch {
        /* already closed */
      }
      el.removeAttribute("popover");
    };
  }, [fill]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onChange = () => {
      const full = document.fullscreenElement;
      const ours = !!full && (full === el || el.contains(full));
      setNativeFull(ours);
      if (ours) setFill(false);
    };
    onChange();
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!fill || layoutOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFill(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [fill, layoutOpen]);

  const toggleFill = useCallback(() => {
    if (nativeFull && typeof document.exitFullscreen === "function") {
      void document.exitFullscreen().catch(() => {});
    }
    setFill((value) => !value);
  }, [nativeFull]);

  const toggleNativeFull = useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    if (nativeFull) {
      if (typeof document.exitFullscreen === "function") {
        void document.exitFullscreen().catch(() => {});
      }
      return;
    }
    setFill(false);
    if (typeof el.hidePopover === "function") {
      try {
        el.hidePopover();
      } catch {
        /* not open */
      }
    }
    el.removeAttribute("popover");
    if (typeof el.requestFullscreen === "function") {
      void el.requestFullscreen().catch(() => {});
    }
  }, [nativeFull]);

  const handle = useMemo<ChatV2Handle>(() => {
    return {
      connect: (input) => {
        disposeRef.current?.();
        const isAcp =
          typeof input === "object" &&
          input !== null &&
          typeof (input as AcpChatLike).source === "function";
        const source = isAcp
          ? (input as AcpChatLike).source
          : (input as ChatSource);
        acpRef.current = isAcp ? (input as AcpChatLike) : null;
        if (!source) return;
        disposeRef.current = source({
          onUpdate: handleUpdate,
          onStatus: setStatus,
          onError: () => {},
        });
      },
      disconnect: () => {
        disposeRef.current?.();
        disposeRef.current = null;
      },
      setSession: (patch) => {
        setSessionState((prev) => ({ ...prev, ...patch }));
      },
      getSession: () => sessionRef.current,
      setItems: (items) => {
        setState((prev) => ({ ...prev, turns: turnsFromItems(items) }));
      },
      appendUpdate: handleUpdate,
      clear: () => setState(createSessionState()),
      setTheme: (next) => setTheme(next),
      setLayout: (next) => setSideAndEmit(next),
      addAttachment: (attachment) => {
        setAttachments((prev) => [...prev, attachment]);
        setPickMode("none");
        onAttachment?.(attachment);
      },
      finishTurn: (turnId) => {
        setState((prev) => finish(prev, turnId, "end_turn"));
      },
      getAutoscroll: () => autoscrollRef.current,
      setAutoscroll: (on) => {
        setAutoscroll(on);
        if (on) {
          const el = streamRef.current;
          if (el) el.scrollTop = el.scrollHeight;
        }
      },
    };
  }, [handleUpdate, setSideAndEmit, onAttachment]);

  const readyRef = useRef(false);
  useEffect(() => {
    if (readyRef.current) return;
    readyRef.current = true;
    onReady?.(handle);
  }, [handle, onReady]);

  useEffect(() => () => disposeRef.current?.(), []);

  const titleBlock = (
    <div className="dock-title">
      <span className="agent">{session.agent ?? "agent"}</span>
      <span className="dot-sep" />
      <span className="repo">{session.repo ?? "repository"}</span>
      <code>{session.branch ?? "main"}</code>
    </div>
  );

  const toggles = (
    <span className="layout-switch">
      <button
        ref={layoutBtnRef}
        className="layout-btn"
        onClick={() => setLayoutOpen((value) => !value)}
        title="Display settings"
        aria-label="Display settings"
        aria-haspopup="dialog"
        aria-expanded={layoutOpen}
      >
        <IconMenu />
      </button>
    </span>
  );

  const nav = (
    tabs: typeof TABS,
    value: Tab,
    set: (next: Tab) => void,
    cls = "",
  ) => (
    <nav className={`nav ${cls}`}>
      {tabs.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.k}
            className="nav-item"
            aria-selected={value === item.k}
            onClick={() => set(item.k)}
          >
            <Icon />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  const chatColumn = (
    <div className="chat-grid">
      <Minimap
        marks={marks}
        win={win}
        onJump={scrollTop}
        onHover={showPop}
        onLeave={hidePop}
        onScrub={(fraction) => {
          setDragging(true);
          scrubTo(fraction);
        }}
        onScrubEnd={() => setDragging(false)}
        autoscroll={autoscroll}
        onToggleAutoscroll={toggleAutoscroll}
        streamId={streamId}
        scrolled={win.top}
      />
      <Transcript
        turns={state.turns}
        dark={dark}
        streamRef={streamRef}
        density={density}
        id={streamId}
      />
    </div>
  );

  const paneFor = (value: Tab) => {
    if (value === "context") return <ContextPane session={session} />;
    if (value === "files")
      return (
        <FilesPane
          paths={rootFiles ?? []}
          loading={rootFiles === null}
          readFile={readFile}
          rootLabel="/"
          dark={dark}
        />
      );
    if (value === "git")
      return (
        <GitPane
          paths={files ?? (session.git ?? []).map((entry) => entry.path)}
          git={session.git ?? []}
          diffs={session.diffs ?? []}
          baseHref={session.baseHref}
          dark={dark}
        />
      );
    if (value === "diff")
      return <DiffPane diffs={session.diffs ?? []} dark={dark} />;
    return null;
  };

  const paneEl = (value: Tab) =>
    value === "chat" ? (
      <div className="pane chat-pane">{chatColumn}</div>
    ) : (
      <div className="pane">{paneFor(value)}</div>
    );

  const composer = (
    <div className="composer-wrap dock-foot">
      <Composer
        value={draft}
        onChange={setDraft}
        queue={state.queue}
        onUnqueue={onUnqueue}
        running={running}
        disabled={disabled}
        onSubmit={onSubmit}
        onSendNow={onSendNow}
        attachments={attachments}
        onRemove={(id) =>
          setAttachments((prev) => prev.filter((item) => item.id !== id))
        }
        pickMode={pickMode}
        onPick={onPick}
        onFile={() => onFileRequest?.()}
      />
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={flush ? "sk-chat flush" : "sk-chat"}
      data-theme={theme}
      data-side={side}
      data-status={status}
      data-fill={fill ? "" : undefined}
      data-vk-phone={phone ? "" : undefined}
    >
      {side === "none" ? (
        <div className="content">
          <header className="topbar">
            <div className="topbar-main">{titleBlock}</div>
            <div className="tabs-bar">
              {nav(TABS, tab, setTabAndEmit)}
              <div className="tabs-actions">{toggles}</div>
            </div>
          </header>
          <div className="panes">{paneEl(tab)}</div>
        </div>
      ) : null}

      {side === "left" ? (
        <div
          className="layout left"
          style={{ ["--panew" as string]: `${paneW}px` }}
        >
          <aside className="pane-side">
            <div className="side-top">
              {toggles}
              {titleBlock}
            </div>
            {nav(TABS, tab, setTabAndEmit, "side-nav")}
          </aside>
          <div
            className="splitter-v"
            onPointerDown={(event) => {
              const start = paneW;
              startDrag(event, (dx) => setPaneW(clamp(start + dx, 56, 420)));
            }}
            onDoubleClick={() => setPaneW(240)}
            role="separator"
            aria-label="Resize pane"
          />
          <div className="content">
            <div className="panes">{paneEl(tab)}</div>
          </div>
        </div>
      ) : null}

      {side === "right" ? (
        <div
          className="layout right"
          style={{ ["--panew" as string]: `${inspW}px` }}
        >
          <div className="content">
            <header className="topbar slim">
              <div className="topbar-main">{titleBlock}</div>
            </header>
            <div className="panes">
              <div className="pane chat-pane">{chatColumn}</div>
            </div>
          </div>
          <div
            className="splitter-v"
            onPointerDown={(event) => {
              const start = inspW;
              startDrag(event, (dx) => setInspW(clamp(start - dx, 240, 620)));
            }}
            onDoubleClick={() => setInspW(380)}
            role="separator"
            aria-label="Resize inspector"
          />
          <aside className="pane-side inspector">
            <div className="inspector-head">
              {nav(INSPECT_TABS, inspect, setInspect, "inspector-nav")}
              <div className="tabs-actions">{toggles}</div>
            </div>
            <div className="panes">
              <div className="pane">{paneFor(inspect)}</div>
            </div>
          </aside>
        </div>
      ) : null}

      <div
        className="splitter-h dock-foot"
        role="separator"
        aria-label="Resize input"
      />
      {composer}

      {createElement(
        "vk-popover",
        {
          ref: popoverRef,
          arrow: "",
          placement: "bottom-end",
          dismissible: "false",
          "aria-label": "Display settings",
        },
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
                    onClick={() => setSideAndEmit(option.k)}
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
                onClick={() => setTheme("light")}
              >
                <IconSun />
                <span>Light</span>
              </button>
              <button
                type="button"
                className="seg-btn"
                data-on={dark}
                aria-pressed={dark}
                onClick={() => setTheme("dark")}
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
                onClick={toggleFill}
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
                onClick={toggleNativeFull}
              >
                <IconFullscreen />
                <span>Fullscreen</span>
              </button>
            </div>
          </div>
        </div>,
      )}

      {pop ? (
        <div
          className="rail-pop"
          style={{ left: pop.x, top: pop.y }}
          onMouseEnter={() => {
            if (hideTimer.current) window.clearTimeout(hideTimer.current);
          }}
          onMouseLeave={hidePop}
        >
          <div className="rail-pop-head">
            {pop.kind === "bot" ? "Agent message" : "User message"}
          </div>
          <div className="rail-pop-full">{pop.text}</div>
          <div className="rail-pop-acts">
            <button
              onClick={() => {
                void navigator.clipboard?.writeText(pop.text);
              }}
            >
              Copy
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function finish(
  state: SessionState,
  turnId: string | undefined,
  stopReason: string,
): SessionState {
  const index =
    turnId !== undefined
      ? state.turns.findIndex((turn) => turn.id === turnId)
      : -1;
  const target =
    index !== -1
      ? index
      : state.turns.reduce(
          (acc, turn, i) => (turn.state === "running" ? i : acc),
          -1,
        );
  if (target === -1) return state;
  const turns = state.turns.slice();
  turns[target] = {
    ...turns[target],
    state:
      stopReason === "error" || stopReason === "refusal" ? "error" : "done",
  };
  return { ...state, turns };
}

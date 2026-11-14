import type { ChatItem } from "../model/types.js";
import type { ChatSource } from "../transport/source.js";
import "../v2/builtins.js";
import {
  ChatV2,
  type AcpChatLike,
  type ChatV2Handle,
  type ChatV2Props,
} from "../v2/ChatV2.js";
import {
  registerTool,
  toolRenderers as getToolRenderers,
  type ToolRenderers,
} from "../v2/registry.js";
import type {
  Attachment,
  PickMode,
  SessionInfo,
  Side,
  Tab,
  Theme,
} from "../v2/types.js";
import v2Css from "../v2/styles.css?inline";
import { defineReactElement } from "./define-element.js";

const TAG = "slopkit-chat";

type ChatInput = ChatSource | AcpChatLike;

type HandleName = keyof ChatV2Handle;
type HandleArgs<K extends HandleName> = Parameters<ChatV2Handle[K]>;

/** Work replayed on the handle once `onReady` hands it over. */
type Replay = (handle: ChatV2Handle) => void;

/**
 * What a pre-mount call leaves for `onReady`: a replay queued in call order, a
 * replay kept in the method's single slot (`latest`), or nothing.
 */
type Pending = { replay: Replay; latest?: true } | null;

/**
 * Element state that exists only to serve calls made before React mounts.
 * `mapProps` reads the theme and side attributes back as props; everything else
 * here is either replayed on the handle or answered by an accessor.
 */
type BridgeState = {
  handle?: ChatV2Handle;
  pendingSource?: ChatInput;
  /** One slot per method, so a repeated pre-mount call settles on the last one. */
  pendingLatest: Map<HandleName, Replay>;
  /** Replays in call order, for methods whose calls accumulate. */
  pendingCalls: Replay[];
  _attachments: Attachment[];
  _autoscroll?: boolean;
  _theme?: Theme;
  _side?: Side;
};

type BridgeElement = HTMLElement & BridgeState;

/**
 * One handle method the element exposes. The signature comes from
 * `ChatV2Handle`, so a renamed or reshaped method fails the typecheck here
 * instead of drifting away from the element.
 */
type HandleEntry<K extends HandleName = HandleName> = {
  readonly name: K;
  /**
   * Element state this call keeps on every path, before and after mount: the
   * accessors read it, so it follows the call rather than the mount.
   */
  readonly keep?: (el: BridgeElement, args: HandleArgs<K>) => void;
  /**
   * The arguments the handle sees, when the element resolves one from state it
   * keeps: a bare `connect()` reuses the source the element already holds, the
   * way it did before the delegate was generated.
   */
  readonly args?: (el: BridgeElement, args: HandleArgs<K>) => HandleArgs<K>;
  /**
   * What a call with no handle yet leaves behind: the replays `onReady` runs,
   * held in one slot per method (`latest: true`) or queued in call order, or
   * `null` when element state settles it instead — `connect` records the
   * source for `onAttach`, `disconnect` clears it.
   *
   * Omitting the hook queues the call with its own arguments.
   */
  readonly beforeMount?: (
    el: BridgeElement,
    args: HandleArgs<K>,
  ) => Pending;
  /**
   * Runs when `onReady` hands over a handle, in list order and before the
   * replays. `connect` resolves the source the element kept, so a host that
   * moves the element gets its stream back and the source starts once per
   * attach rather than once per call.
   */
  readonly onAttach?: (el: BridgeElement, handle: ChatV2Handle) => void;
};

/** Ties an entry to its handle method, so `name` and the args share one key. */
function handleEntry<K extends HandleName>(
  entry: HandleEntry<K>,
): HandleEntry<K> {
  return entry;
}

/**
 * Every handle method the element exposes. `ChatV2Handle` has 13; the element
 * leaves out `getSession` and reaches `getAutoscroll` through the `autoscroll`
 * accessor as well. Exposing another method is one line here, and its mounted
 * delegate is generated from the name.
 */
const HANDLE_ENTRIES = [
  handleEntry({
    name: "connect",
    keep: (el, [input]) => {
      if (input) el.pendingSource = input;
    },
    // The stored source is what the handle sees, so a bare `connect()` after
    // mount reaches the handle with no source once `disconnect` cleared it.
    args: (el) => [el.pendingSource as ChatInput],
    // Pre-mount the call only records the source; `onAttach` starts it, which
    // is what keeps a pre-mount `disconnect` from starting anything.
    beforeMount: () => null,
    onAttach: (el, handle) => {
      if (el.pendingSource) handle.connect(el.pendingSource);
    },
  }),
  handleEntry({
    name: "disconnect",
    keep: (el) => {
      el.pendingSource = undefined;
    },
    // Never replayed: it only clears the source that `connect` resolves.
    beforeMount: () => null,
  }),
  handleEntry({ name: "setSession" }),
  handleEntry({ name: "setItems" }),
  handleEntry({ name: "appendUpdate" }),
  handleEntry({ name: "clear" }),
  handleEntry({
    name: "addAttachment",
    keep: (el, [attachment]) => {
      el._attachments = [...el._attachments, attachment];
    },
    beforeMount: (_el, [attachment]) => ({
      replay: (handle) => handle.addAttachment(attachment),
    }),
  }),
  handleEntry({ name: "finishTurn" }),
  handleEntry({
    name: "setAutoscroll",
    keep: (el, [on]) => {
      el._autoscroll = on;
    },
    beforeMount: (el) => ({
      latest: true,
      replay: (handle) => {
        if (el._autoscroll !== undefined) handle.setAutoscroll(el._autoscroll);
      },
    }),
  }),
  handleEntry({
    name: "setTheme",
    keep: (el, [theme]) => {
      el._theme = theme;
    },
    beforeMount: (el, [theme]) => {
      // The attribute is what `mapProps` reads, so the pre-mount value reaches
      // React as a prop as well as through the replay. A mounted call leaves it
      // alone: the attribute is the host's, and the prop beats the stored prefs.
      el.setAttribute("theme", theme);
      return {
        latest: true,
        replay: (handle) => {
          if (el._theme) handle.setTheme(el._theme);
        },
      };
    },
  }),
  handleEntry({
    name: "setLayout",
    keep: (el, [side]) => {
      el._side = side;
    },
    beforeMount: (el, [side]) => {
      el.setAttribute("side", side);
      return {
        latest: true,
        replay: (handle) => {
          if (el._side) handle.setLayout(el._side);
        },
      };
    },
  }),
];

type ExposedName = (typeof HANDLE_ENTRIES)[number]["name"];

type ChatElement = BridgeElement &
  Pick<ChatV2Handle, ExposedName> & {
    readonly toolRenderers: ReturnType<typeof getToolRenderers>;
    readonly attachments: Attachment[];
    theme: Theme;
    layout: Side;
    autoscroll: boolean;
  };

function bridge(element: HTMLElement, name: string, detail?: unknown): void {
  element.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, composed: true }),
  );
}

function themeAttr(element: HTMLElement): Theme | undefined {
  const value = element.getAttribute("theme");
  return value === "light" || value === "dark" ? value : undefined;
}

function sideAttr(element: HTMLElement): Side | undefined {
  const value = element.getAttribute("side");
  return value === "none" || value === "left" || value === "right"
    ? value
    : undefined;
}

/** The handle seen as a map of callables, so a generic `K` can call one. */
type CallableHandle = {
  [K in HandleName]: (...args: HandleArgs<K>) => void;
};

function invoke<K extends HandleName>(
  handle: ChatV2Handle,
  name: K,
  args: HandleArgs<K>,
): void {
  // Type-only view: TS will not call `handle[name]` with a generic `K`, because
  // it cannot relate an indexed function type to its own parameters.
  const callable: CallableHandle = handle;
  callable[name](...args);
}

/**
 * Installs one delegate: mounted calls go straight to the handle; calls made
 * before it exists leave their replay behind and the handle sees them on
 * `onReady`.
 */
function installDelegate<K extends HandleName>(
  el: ChatElement,
  entry: HandleEntry<K>,
): void {
  const delegate = (...args: HandleArgs<K>): void => {
    entry.keep?.(el, args);
    if (el.handle) {
      invoke(el.handle, entry.name, entry.args ? entry.args(el, args) : args);
      return;
    }
    const pending = entry.beforeMount
      ? entry.beforeMount(el, args)
      : { replay: (handle: ChatV2Handle) => invoke(handle, entry.name, args) };
    if (!pending) return;
    if (pending.latest) el.pendingLatest.set(entry.name, pending.replay);
    else el.pendingCalls.push(pending.replay);
  };
  (el as unknown as Record<string, unknown>)[entry.name] = delegate;
}

/**
 * Hands the mounted handle to the element and replays what was called before
 * it arrived: the single-slot entries first (they read the element state as it
 * stands), then the queued calls in the order they were made.
 */
function attachHandle(el: ChatElement, handle: ChatV2Handle): void {
  el.handle = handle;
  for (const entry of HANDLE_ENTRIES) entry.onAttach?.(el, handle);
  const latest = [...el.pendingLatest.values()];
  el.pendingLatest.clear();
  const calls = el.pendingCalls;
  el.pendingCalls = [];
  for (const replay of latest) replay(handle);
  for (const replay of calls) replay(handle);
}

defineReactElement<ChatV2Props>(TAG, ChatV2, {
  observed: ["density", "disabled", "flush", "readonly", "theme", "side"],
  styles: v2Css,
  mapProps: (element) => {
    const el = element as ChatElement;
    const density = element.getAttribute("density");
    const theme = themeAttr(element);
    const side = sideAttr(element);
    return {
      density:
        density === "compact" || density === "comfortable"
          ? density
          : undefined,
      disabled:
        element.hasAttribute("disabled") ||
        element.hasAttribute("readonly") ||
        undefined,
      flush: element.hasAttribute("flush") || undefined,
      ...(theme ? { theme } : {}),
      ...(side ? { side } : {}),
      onReady: (handle) => attachHandle(el, handle),
      onPrompt: (text, attachments) =>
        bridge(element, "prompt", { text, attachments }),
      onStop: () => bridge(element, "stop"),
      onCancel: (turnId: string) => bridge(element, "cancel", { turnId }),
      onLayout: (next: Side) => {
        el._side = next;
        bridge(element, "layout", { side: next });
      },
      onTab: (tab: Tab) => bridge(element, "tab", { tab }),
      onTheme: (next: Theme) => {
        el._theme = next;
      },
      onAttachment: (attachment: Attachment) =>
        bridge(element, "attachment", { attachment }),
      onPickRequest: (mode: PickMode) =>
        bridge(element, "pick-request", { mode }),
      onShotRequest: () => bridge(element, "shot-request"),
      onFileRequest: () => bridge(element, "file-request"),
    };
  },
  extend: (element) => {
    const el = element as ChatElement;
    el.pendingLatest = new Map();
    el.pendingCalls = [];
    el._attachments = [];
    for (const entry of HANDLE_ENTRIES) installDelegate(el, entry);
    Object.defineProperty(el, "toolRenderers", {
      get: () => getToolRenderers(),
      configurable: true,
    });
    Object.defineProperty(el, "attachments", {
      get: () => el._attachments,
      configurable: true,
    });
    Object.defineProperty(el, "theme", {
      get: () => el._theme ?? themeAttr(el) ?? "light",
      set: (next: Theme) => el.setTheme(next),
      configurable: true,
    });
    Object.defineProperty(el, "layout", {
      get: () => el._side ?? sideAttr(el) ?? "none",
      set: (next: Side) => el.setLayout(next),
      configurable: true,
    });
    Object.defineProperty(el, "autoscroll", {
      get: () => el.handle?.getAutoscroll() ?? el._autoscroll ?? true,
      set: (next: boolean) => el.setAutoscroll(next),
      configurable: true,
    });
  },
});

type SlopKitChatStatic = {
  registerTool: (name: string, renderers: ToolRenderers) => void;
  toolRenderers: () => ReturnType<typeof getToolRenderers>;
};

(globalThis as unknown as { SlopKitChat?: SlopKitChatStatic }).SlopKitChat = {
  registerTool,
  toolRenderers: getToolRenderers,
};

export { registerTool };
export type { ToolRenderers };

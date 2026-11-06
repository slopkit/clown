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

type ChatElement = HTMLElement & {
  handle?: ChatV2Handle;
  pendingSource?: ChatInput;
  pendingActions?: Array<(handle: ChatV2Handle) => void>;
  _attachments: Attachment[];
  _theme?: Theme;
  _side?: Side;
  connect: (input?: ChatInput) => void;
  disconnect: () => void;
  setSession: (patch: Partial<SessionInfo>) => void;
  setItems: (items: ChatItem[]) => void;
  appendUpdate: (update: unknown) => void;
  clear: () => void;
  addAttachment: (attachment: Attachment) => void;
  finishTurn: (turnId?: string) => void;
  setAutoscroll: (on: boolean) => void;
  setTheme: (theme: Theme) => void;
  setLayout: (side: Side) => void;
  readonly toolRenderers: ReturnType<typeof getToolRenderers>;
  readonly attachments: Attachment[];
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
      onReady: (handle) => {
        el.handle = handle;
        if (el.pendingSource) handle.connect(el.pendingSource);
        if (el._theme) handle.setTheme(el._theme);
        if (el._side) handle.setLayout(el._side);
        const pending = el.pendingActions ?? [];
        el.pendingActions = [];
        for (const action of pending) action(handle);
      },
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
    el.pendingActions = [];
    el._attachments = [];
    const run = (action: (handle: ChatV2Handle) => void) => {
      if (el.handle) action(el.handle);
      else el.pendingActions!.push(action);
    };
    el.connect = (input?: ChatInput) => {
      if (input) el.pendingSource = input;
      if (el.handle) el.handle.connect(el.pendingSource as ChatInput);
    };
    el.disconnect = () => {
      el.pendingSource = undefined;
      el.handle?.disconnect();
    };
    el.setSession = (patch) => run((handle) => handle.setSession(patch));
    el.setItems = (items) => run((handle) => handle.setItems(items));
    el.appendUpdate = (update) => run((handle) => handle.appendUpdate(update));
    el.clear = () => run((handle) => handle.clear());
    el.addAttachment = (attachment) => {
      el._attachments = [...el._attachments, attachment];
      run((handle) => handle.addAttachment(attachment));
    };
    el.finishTurn = (turnId) => run((handle) => handle.finishTurn(turnId));
    el.setAutoscroll = (on) => run((handle) => handle.setAutoscroll(on));
    el.setTheme = (next) => {
      el._theme = next;
      if (el.handle) el.handle.setTheme(next);
      else el.setAttribute("theme", next);
    };
    el.setLayout = (next) => {
      el._side = next;
      if (el.handle) el.handle.setLayout(next);
      else el.setAttribute("side", next);
    };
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
      get: () => el.handle?.getAutoscroll() ?? true,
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

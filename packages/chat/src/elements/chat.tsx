import type { ChatItem, ChatStatus } from "../model/types.js";
import type { ChatSource } from "../transport/source.js";
import { type ChatHandle, type ChatProps, Chat } from "../react/Chat.js";
import { defineReactElement } from "./define-element.js";

const TAG = "slopkit-chat";

type ChatElement = HTMLElement & {
  handle?: ChatHandle;
  pendingSource?: ChatSource;
  pendingActions?: Array<(handle: ChatHandle) => void>;
  connect: (source?: ChatSource) => void;
  setItems: (items: ChatItem[]) => void;
  appendUpdate: (update: unknown) => void;
  clear: () => void;
};

function bridge(element: HTMLElement, name: string, detail?: unknown): void {
  element.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, composed: true }),
  );
}

defineReactElement<ChatProps>(TAG, Chat, {
  observed: ["density", "disabled", "readonly"],
  mapProps: (element) => {
    const el = element as ChatElement;
    const density = element.getAttribute("density");
    return {
      density:
        density === "compact" || density === "comfortable" ? density : undefined,
      disabled:
        element.hasAttribute("disabled") ||
        element.hasAttribute("readonly") ||
        undefined,
      onReady: (handle) => {
        el.handle = handle;
        if (el.pendingSource) handle.connect(el.pendingSource);
        const pending = el.pendingActions ?? [];
        el.pendingActions = [];
        for (const action of pending) action(handle);
      },
      onPrompt: (text: string) => bridge(element, "prompt", { text }),
      onStop: () => bridge(element, "stop"),
      onStatus: (status: ChatStatus) => bridge(element, "status", { status }),
      onNavigate: (id: string) => bridge(element, "navigate", { id }),
    };
  },
  extend: (element) => {
    const el = element as ChatElement;
    el.pendingActions = [];
    const run = (action: (handle: ChatHandle) => void) => {
      if (el.handle) action(el.handle);
      else el.pendingActions!.push(action);
    };
    el.connect = (next?: ChatSource) => {
      if (next) el.pendingSource = next;
      if (el.handle) el.handle.connect(el.pendingSource);
    };
    el.setItems = (items) => run((handle) => handle.setItems(items));
    el.appendUpdate = (update) => run((handle) => handle.appendUpdate(update));
    el.clear = () => run((handle) => handle.clear());
  },
});

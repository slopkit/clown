import type { ChatStatus } from "../model/types.js";
import type { ChatSource } from "../transport/source.js";
import { type ChatHandle, type ChatProps, Chat } from "../react/Chat.js";
import { defineReactElement } from "./define-element.js";

const TAG = "slopkit-chat";

type ChatElement = HTMLElement & {
  handle?: ChatHandle;
  pendingSource?: ChatSource;
  connect: (source?: ChatSource) => void;
};

function bridge(element: HTMLElement, name: string, detail?: unknown): void {
  element.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, composed: true }),
  );
}

defineReactElement<ChatProps>(TAG, Chat, {
  observed: ["density"],
  mapProps: (element) => {
    const el = element as ChatElement;
    const density = element.getAttribute("density");
    return {
      density:
        density === "compact" || density === "comfortable" ? density : undefined,
      onReady: (handle) => {
        el.handle = handle;
        if (el.pendingSource) handle.connect(el.pendingSource);
      },
      onPrompt: (text: string) => bridge(element, "prompt", { text }),
      onStop: () => bridge(element, "stop"),
      onStatus: (status: ChatStatus) => bridge(element, "status", { status }),
      onNavigate: (id: string) => bridge(element, "navigate", { id }),
    };
  },
  extend: (element) => {
    const el = element as ChatElement;
    el.connect = (next?: ChatSource) => {
      if (next) el.pendingSource = next;
      if (el.handle) el.handle.connect(el.pendingSource);
    };
  },
});

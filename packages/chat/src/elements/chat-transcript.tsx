import type { ChatItem, ChatPart } from "../model/types.js";
import { mergeParts } from "../model/merge-parts.js";
import { sessionPartFromAcp } from "../model/session-part.js";
import {
  ChatTranscript,
  type ChatTranscriptProps,
} from "../react/ChatTranscript.js";
import { defineReactElement } from "./define-element.js";

const TAG = "slopkit-chat-transcript";

type TranscriptElement = HTMLElement & {
  items?: ChatItem[];
  parts?: ChatPart[];
  applyItems?: (items: ChatItem[]) => void;
  setItems: (items: ChatItem[]) => void;
  appendUpdate: (update: unknown) => void;
  clear: () => void;
  scrollToLatest: () => void;
};

defineReactElement<ChatTranscriptProps>(TAG, ChatTranscript, {
  observed: ["density"],
  mapProps: (element) => {
    const density = element.getAttribute("density");
    return {
      items: (element as TranscriptElement).items ?? [],
      density:
        density === "compact" || density === "comfortable" ? density : undefined,
      setItems: (setter) => {
        (element as TranscriptElement).applyItems = setter;
      },
    };
  },
});

const TranscriptElementConstructor = customElements.get(TAG) as
  | (CustomElementConstructor & { prototype: TranscriptElement })
  | undefined;

if (TranscriptElementConstructor) {
  const proto = TranscriptElementConstructor.prototype;

  proto.setItems = function setItems(this: TranscriptElement, items: ChatItem[]) {
    this.items = items;
    this.parts = [];
    this.applyItems?.(items);
  };

  proto.appendUpdate = function appendUpdate(
    this: TranscriptElement,
    update: unknown,
  ) {
    const parts = [...(this.parts ?? []), sessionPartFromAcp(update)];
    this.parts = parts;
    const items = mergeParts(parts);
    this.items = items;
    this.applyItems?.(items);
  };

  proto.clear = function clear(this: TranscriptElement) {
    this.parts = [];
    this.items = [];
    this.applyItems?.([]);
  };

  proto.scrollToLatest = function scrollToLatest(this: TranscriptElement) {
    const viewport = this.shadowRoot?.querySelector<HTMLElement>(
      "[data-chat-transcript]",
    );
    if (!viewport) return;
    if (typeof viewport.scrollTo === "function") {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
      return;
    }
    viewport.scrollTop = viewport.scrollHeight;
  };
}

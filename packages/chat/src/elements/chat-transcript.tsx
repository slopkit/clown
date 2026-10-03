import type { ChatItem } from "../model/types.js";
import { appendPart } from "../model/merge-parts.js";
import { sessionPartFromAcp } from "../model/session-part.js";
import {
  ChatTranscript,
  preferredBehavior,
  type ChatTranscriptProps,
} from "../react/ChatTranscript.js";
import { defineReactElement } from "./define-element.js";

const TAG = "slopkit-chat-transcript";

type TranscriptElement = HTMLElement & {
  items: ChatItem[];
  applyItems?: (items: ChatItem[]) => void;
  setItems: (items: ChatItem[]) => void;
  appendUpdate: (update: unknown) => void;
  clear: () => void;
  scrollToLatest: () => void;
};

defineReactElement<ChatTranscriptProps>(TAG, ChatTranscript, {
  observed: ["density"],
  mapProps: (element) => {
    const el = element as TranscriptElement;
    const density = element.getAttribute("density");
    return {
      items: el.items,
      density:
        density === "compact" || density === "comfortable" ? density : undefined,
      setItems: (setter) => {
        el.applyItems = setter;
      },
    };
  },
  extend: (element) => {
    const el = element as TranscriptElement;
    el.items = [];
    el.setItems = (items) => {
      el.items = items;
      el.applyItems?.(items);
    };
    el.appendUpdate = (update) => {
      el.items = appendPart(el.items, sessionPartFromAcp(update));
      el.applyItems?.(el.items);
    };
    el.clear = () => {
      el.items = [];
      el.applyItems?.([]);
    };
    el.scrollToLatest = () => {
      const sentinel = el.shadowRoot?.querySelector<HTMLElement>(
        "[data-chat-transcript-sentinel]",
      );
      sentinel?.scrollIntoView?.({
        behavior: preferredBehavior(),
        block: "end",
      });
    };
  },
});

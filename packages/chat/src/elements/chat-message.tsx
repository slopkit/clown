import { ChatMessage, type ChatMessageProps } from "../react/ChatMessage.tsx";
import { defineReactElement } from "./define-element.tsx";

defineReactElement<ChatMessageProps>("slopkit-chat-message", ChatMessage, {
  observed: [],
  props: ["role", "text", "timestamp", "streaming"],
  mapProps: (element) => ({
    onCopy: (text: string) =>
      element.dispatchEvent(
        new CustomEvent("copy", {
          detail: { text },
          bubbles: true,
          composed: true,
        }),
      ),
  }),
});

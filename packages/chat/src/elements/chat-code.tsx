import { ChatCode, type ChatCodeProps } from "../react/ChatCode.tsx";
import { defineReactElement } from "./define-element.tsx";

defineReactElement<ChatCodeProps>("slopkit-chat-code", ChatCode, {
  observed: [],
  props: ["code", "language", "showLineNumbers"],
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

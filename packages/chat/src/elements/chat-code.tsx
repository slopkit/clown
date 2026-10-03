import { ChatCode, type ChatCodeProps } from "../react/ChatCode.js";
import { defineReactElement } from "./define-element.js";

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

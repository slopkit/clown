import { ChatTool, type ChatToolProps } from "../react/ChatTool.js";
import { defineReactElement } from "./define-element.js";

defineReactElement<ChatToolProps>("slopkit-chat-tool", ChatTool, {
  observed: [],
  props: ["name", "state", "input", "output", "errorText", "open"],
  mapProps: (element) => ({
    onToggle: () =>
      element.dispatchEvent(
        new CustomEvent("toggle", {
          bubbles: true,
          composed: true,
        }),
      ),
  }),
});

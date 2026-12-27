import { ChatTool, type ChatToolProps } from "../react/ChatTool.tsx";
import { defineReactElement } from "./define-element.tsx";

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

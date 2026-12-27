import { ChatStatus, type ChatStatusProps } from "../react/ChatStatus.tsx";
import { defineReactElement } from "./define-element.tsx";

defineReactElement<ChatStatusProps>("slopkit-chat-status", ChatStatus, {
  observed: [],
  props: ["state", "label"],
  mapProps: (element) => ({
    onRetry: () =>
      element.dispatchEvent(
        new CustomEvent("retry", {
          bubbles: true,
          composed: true,
        }),
      ),
  }),
});

import {
  ChatReasoning,
  type ChatReasoningProps,
} from "../react/ChatReasoning.tsx";
import { defineReactElement } from "./define-element.tsx";

defineReactElement<ChatReasoningProps>("slopkit-chat-reasoning", ChatReasoning, {
  observed: [],
  props: ["text", "streaming", "open"],
});

import {
  ChatReasoning,
  type ChatReasoningProps,
} from "../react/ChatReasoning.js";
import { defineReactElement } from "./define-element.js";

defineReactElement<ChatReasoningProps>("slopkit-chat-reasoning", ChatReasoning, {
  observed: [],
  props: ["text", "streaming", "open"],
});

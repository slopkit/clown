import type { UserPrompt } from "../model/types.js";
import {
  type ChatPromptNavProps,
  ChatPromptNav,
} from "../react/ChatPromptNav.js";
import { defineReactElement } from "./define-element.js";

type PromptNavElement = HTMLElement & {
  prompts: UserPrompt[];
  setPrompts: (prompts: UserPrompt[]) => void;
  setProps: (patch: Record<string, unknown>) => void;
};

defineReactElement<ChatPromptNavProps>("slopkit-chat-prompt-nav", ChatPromptNav, {
  mapProps: (element) => {
    const el = element as PromptNavElement;
    return {
      prompts: el.prompts,
      onNavigate: (id: string) =>
        el.dispatchEvent(
          new CustomEvent("navigate", {
            detail: { id },
            bubbles: true,
            composed: true,
          }),
        ),
    };
  },
  extend: (element) => {
    const el = element as PromptNavElement;
    el.prompts = [];
    el.setPrompts = (prompts) => {
      el.prompts = prompts;
      el.setProps({ prompts });
    };
  },
});

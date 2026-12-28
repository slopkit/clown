import { type ChatComposerProps, ChatComposer } from "../react/ChatComposer.tsx";
import { defineReactElement } from "./define-element.tsx";

type ComposerElement = HTMLElement & {
  value?: string;
  disabled: boolean;
  readOnly: boolean;
  running: boolean;
};

function reflect(element: HTMLElement, name: string, on: boolean): void {
  if (on) element.setAttribute(name, "");
  else element.removeAttribute(name);
}

defineReactElement<ChatComposerProps>("slopkit-chat-composer", ChatComposer, {
  observed: ["value", "disabled", "read-only", "running"],
  mapProps: (element) => {
    const el = element as ComposerElement;
    return {
      value: el.value,
      disabled: el.disabled,
      readOnly: el.readOnly,
      running: el.running,
      onSubmit: (text: string) =>
        el.dispatchEvent(
          new CustomEvent("prompt-submit", {
            detail: { text },
            bubbles: true,
            composed: true,
          }),
        ),
      onStop: () =>
        el.dispatchEvent(
          new CustomEvent("stop", { bubbles: true, composed: true }),
        ),
    };
  },
  extend: (element) => {
    Object.defineProperties(element, {
      value: {
        configurable: true,
        get: () => element.getAttribute("value") ?? undefined,
        set: (next: string | undefined) => {
          if (next === undefined) element.removeAttribute("value");
          else element.setAttribute("value", next);
        },
      },
      disabled: {
        configurable: true,
        get: () => element.hasAttribute("disabled"),
        set: (next: boolean) => {
          reflect(element, "disabled", next);
        },
      },
      readOnly: {
        configurable: true,
        get: () => element.hasAttribute("read-only"),
        set: (next: boolean) => {
          reflect(element, "read-only", next);
        },
      },
      running: {
        configurable: true,
        get: () => element.hasAttribute("running"),
        set: (next: boolean) => {
          reflect(element, "running", next);
        },
      },
    });
  },
});

import { createElement, type ComponentType } from "react";
import { createRoot, type Root } from "react-dom/client";
import css from "../styles/chat.css?inline";

export type ElementProps = Record<string, unknown>;

export type ElementOptions<P extends ElementProps = ElementProps> = {
  observed?: string[];
  props?: string[];
  mapProps?: (element: HTMLElement) => Partial<P>;
  extend?: (element: HTMLElement) => void;
  styles?: string;
};

export function defineReactElement<P extends ElementProps = ElementProps>(
  tag: string,
  Component: ComponentType<P>,
  options: ElementOptions<P> = {},
): void {
  if (customElements.get(tag)) return;

  const propNames = options.props ?? [];

  class ChatElement extends HTMLElement {
    static get observedAttributes(): string[] {
      return options.observed ?? [];
    }

    private root: Root | null = null;

    constructor() {
      super();
      options.extend?.(this);
    }

    connectedCallback(): void {
      if (this.root) return;
      let shadow = this.shadowRoot;
      if (!shadow) {
        shadow = this.attachShadow({ mode: "open" });
        const style = document.createElement("style");
        style.textContent = options.styles ?? css;
        shadow.appendChild(style);
        const mount = document.createElement("div");
        mount.setAttribute("part", "root");
        shadow.appendChild(mount);
      }
      const mount = shadow.querySelector('[part="root"]') as HTMLElement;
      this.root = createRoot(mount);
      this.render();
    }

    disconnectedCallback(): void {
      this.root?.unmount();
      this.root = null;
    }

    attributeChangedCallback(): void {
      this.render();
    }

    setProps(patch: ElementProps): void {
      Object.assign(this, patch);
      this.render();
    }

    private resolveProps(): P {
      const props: ElementProps = { ...(options.mapProps?.(this) ?? {}) };
      for (const name of propNames) {
        props[name] = (this as unknown as Record<string, unknown>)[name];
      }
      return props as P;
    }

    private render(): void {
      if (!this.root) return;
      this.root.render(createElement(Component, this.resolveProps()));
    }
  }

  customElements.define(tag, ChatElement);
}

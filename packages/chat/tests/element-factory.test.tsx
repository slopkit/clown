import { act } from "react";
import { describe, expect, it } from "vitest";
import {
  defineReactElement,
  type ElementProps,
} from "../src/elements/define-element.tsx";
import "../src/elements/chat.tsx";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

type TestElement = HTMLElement & {
  text?: string;
  value?: string;
  setProps: (patch: ElementProps) => void;
};

function mount(tag: string): TestElement {
  const el = document.createElement(tag) as TestElement;
  act(() => {
    document.body.appendChild(el);
  });
  return el;
}

function unmount(el: TestElement): void {
  act(() => {
    el.remove();
  });
}

describe("element factory", () => {
  it("mounts react into a shadow root with tailwind css", () => {
    defineReactElement("spike-box", ({ text }: { text: string }) => (
      <span className="rounded">{text}</span>
    ));
    const el = mount("spike-box");
    el.text = "hello";
    const sr = el.shadowRoot!;
    expect(sr.querySelector("style")!.textContent).toContain(".rounded");
    unmount(el);
  });

  it("inlines a full-height host contract into the shadow root", () => {
    defineReactElement("height-box", () => <span />);
    const el = mount("height-box");
    const css = el.shadowRoot!.querySelector("style")!.textContent ?? "";
    expect(css).toMatch(/:host\s*\{\s*display:\s*block/);
    expect(css).toMatch(/\[part=["']?root["']?\]/);
    expect(css).toMatch(/height:\s*100%/);
    expect(css).toMatch(/min-height:\s*0/);
    unmount(el);
  });

  it("registers a tag idempotently", () => {
    const Component = () => <span />;
    defineReactElement("dup-box", Component);
    expect(() => defineReactElement("dup-box", Component)).not.toThrow();
    expect(customElements.get("dup-box")).toBeDefined();
  });

  it("renders declared properties and updates them through setProps", () => {
    defineReactElement(
      "prop-box",
      ({ text }: { text: string }) => <span>{text}</span>,
      { props: ["text"] },
    );
    const el = mount("prop-box");
    act(() => {
      el.setProps({ text: "first" });
    });
    expect(el.shadowRoot!.querySelector("span")!.textContent).toBe("first");
    act(() => {
      el.setProps({ text: "second" });
    });
    expect(el.shadowRoot!.querySelector("span")!.textContent).toBe("second");
    unmount(el);
  });

  it("builds props through mapProps", () => {
    defineReactElement(
      "map-box",
      ({ text }: { text?: string }) => <span>{text}</span>,
      { mapProps: (element) => ({ text: (element as TestElement).value }) },
    );
    const el = mount("map-box");
    act(() => {
      el.setProps({ value: "mapped" });
    });
    expect(el.shadowRoot!.querySelector("span")!.textContent).toBe("mapped");
    unmount(el);
  });

  it("disables the composer when the disabled attribute is set", () => {
    const el = mount("slopkit-chat");
    act(() => {
      el.setAttribute("disabled", "");
    });
    expect(el.shadowRoot!.querySelector("textarea")!.disabled).toBe(true);
    unmount(el);
  });

  it("disables the composer when the readonly attribute is set", () => {
    const el = mount("slopkit-chat");
    act(() => {
      el.setAttribute("readonly", "");
    });
    expect(el.shadowRoot!.querySelector("textarea")!.disabled).toBe(true);
    unmount(el);
  });

  it("leaves the composer enabled without the attributes", () => {
    const el = mount("slopkit-chat");
    const textarea = el.shadowRoot!.querySelector("textarea")!;
    expect(textarea.disabled).toBe(false);
    expect(textarea.readOnly).toBe(false);
    unmount(el);
  });

  it("reuses the shadow root when re-parented", () => {
    defineReactElement(
      "move-box",
      ({ text }: { text?: string }) => <span>{text}</span>,
      { mapProps: (element) => ({ text: (element as TestElement).value }) },
    );
    const el = mount("move-box");
    act(() => {
      el.setProps({ value: "first" });
    });
    const shadow = el.shadowRoot;
    expect(shadow!.querySelector("span")!.textContent).toBe("first");

    act(() => {
      el.remove();
    });
    expect(() => {
      act(() => {
        document.body.appendChild(el);
      });
    }).not.toThrow();

    expect(el.shadowRoot).toBe(shadow);
    expect(el.shadowRoot!.querySelector("span")!.textContent).toBe("first");
    unmount(el);
  });
});

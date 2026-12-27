import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ChatItem } from "../src/model/types.ts";
import { ChatComposer } from "../src/react/ChatComposer.tsx";
import { ChatMessage } from "../src/react/ChatMessage.tsx";
import { ChatPromptNav } from "../src/react/ChatPromptNav.tsx";
import { ChatReasoning } from "../src/react/ChatReasoning.tsx";
import { ChatStatus } from "../src/react/ChatStatus.tsx";
import { ChatTool } from "../src/react/ChatTool.tsx";
import { ChatTranscript } from "../src/react/ChatTranscript.tsx";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const items: ChatItem[] = [
  { key: "text-0", kind: "user", text: "hello" },
  { key: "text-1", kind: "assistant", text: "hi" },
];

const MOTION = /(?:^|\s)(?:animate-|transition)/;

function motionClasses(container: HTMLElement): string[] {
  return [...container.querySelectorAll<HTMLElement>("[class]")]
    .map((node) => node.className)
    .filter((className) => MOTION.test(className));
}

describe("accessibility", () => {
  it("announces the transcript as a polite log", () => {
    const { getByRole, container } = render(<ChatTranscript items={items} />);
    const log = getByRole("log");
    expect(log.getAttribute("aria-live")).toBe("polite");
    expect(container.querySelector("[data-chat-transcript]")).toBe(log);
  });

  it("exposes disclosure state on reasoning and tool cards", () => {
    const reasoning = render(<ChatReasoning text="thinking" />);
    const reasoningToggle = reasoning.container.querySelector("button")!;
    expect(reasoningToggle.getAttribute("aria-expanded")).toBe("false");
    expect(reasoningToggle.getAttribute("aria-controls")).toBeTruthy();
    fireEvent.click(reasoningToggle);
    expect(reasoningToggle.getAttribute("aria-expanded")).toBe("true");

    const tool = render(<ChatTool name="Read" state="input-available" />);
    const toolToggle = tool.container.querySelector("button")!;
    expect(toolToggle.getAttribute("aria-expanded")).toBe("false");
    expect(toolToggle.getAttribute("aria-controls")).toBeTruthy();
    fireEvent.click(toolToggle);
    expect(toolToggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("exposes the composer as a keyboard-reachable textbox", () => {
    const { getByRole } = render(<ChatComposer />);
    const textbox = getByRole("textbox", {
      name: /message/i,
    }) as HTMLTextAreaElement;
    expect(textbox.tagName).toBe("TEXTAREA");
    expect(textbox.disabled).toBe(false);
    textbox.focus();
    expect(document.activeElement).toBe(textbox);
  });

  it("gates animated and transition utilities behind motion-reduce", () => {
    const spinner = render(<ChatReasoning text="thinking" streaming />).container;
    const spinClass = spinner.querySelector<HTMLElement>(".animate-spin");
    expect(spinClass).toBeTruthy();
    expect(spinClass!.className).toContain("motion-reduce:animate-none");

    const surfaces = [
      spinner,
      render(<ChatTool name="Read" state="input-streaming" />).container,
      render(<ChatMessage role="assistant" text="hi" streaming />).container,
      render(<ChatStatus state="connecting" />).container,
      render(<ChatComposer running />).container,
      render(
        <ChatPromptNav prompts={[{ id: "a", preview: "First" }]} />,
      ).container,
    ];
    const observed = surfaces.flatMap((surface) => motionClasses(surface));
    expect(observed.length).toBeGreaterThan(0);
    for (const className of observed) {
      expect(className).toContain("motion-reduce:");
    }
  });
});

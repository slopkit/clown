import { act } from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Transcript } from "../src/v2/Transcript.tsx";
import {
  applyUpdate,
  createSessionState,
  makePrompt,
  startPrompt,
  type SessionState,
} from "../src/v2/session.ts";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

function runningTurn(text: string): {
  base: SessionState;
  turnId: string;
} {
  const made = makePrompt(createSessionState(), text, []);
  return { base: startPrompt(made.state, made.prompt), turnId: made.prompt.id };
}

describe("live chunk rendering", () => {
  it("renders a thought chunk while the turn is still running", () => {
    const { base } = runningTurn("think");
    // The only writer of entries: the update handler path.
    const state = applyUpdate(base, {
      sessionUpdate: "agent_thought_chunk",
      content: { type: "text", text: "thinking out loud" },
    });
    expect(state.turns[0].state).toBe("running");

    const { container } = render(
      <Transcript turns={state.turns} dark={false} />,
    );
    const thought = container.querySelector(".msg.thought");
    expect(thought?.textContent).toBe("thinking out loud");
  });

  it("shows a busy affordance for an empty running turn", () => {
    const { base } = runningTurn("hello");
    expect(base.turns[0].entries).toHaveLength(0);

    const { container } = render(
      <Transcript turns={base.turns} dark={false} />,
    );
    expect(container.querySelector(".turn-busy")).toBeTruthy();
  });

  it("drops the busy affordance once the first entry arrives", () => {
    const { base } = runningTurn("hi");
    const { container, rerender } = render(
      <Transcript turns={base.turns} dark={false} />,
    );
    expect(container.querySelector(".turn-busy")).toBeTruthy();

    const state = applyUpdate(base, {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "first chunk" },
    });
    act(() => {
      rerender(<Transcript turns={state.turns} dark={false} />);
    });

    expect(container.querySelector(".turn-busy")).toBeFalsy();
    expect(
      container.querySelector(".msg.assistant")?.textContent?.trim(),
    ).toBe("first chunk");
  });
});

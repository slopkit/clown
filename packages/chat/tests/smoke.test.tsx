import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("toolchain", () => {
  it("renders react", () => {
    const { getByText } = render(<div>ok</div>);
    expect(getByText("ok")).toBeTruthy();
  });
});

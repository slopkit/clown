import { describe, expect, it } from "vitest";
import css from "../src/v2/styles.css?inline";

type Rule = { selectors: string[]; body: string };

/** Every rule block, comments stripped so prose cannot satisfy an assertion. */
function rules(): Rule[] {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const found: Rule[] = [];
  for (const match of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    found.push({
      selectors: match[1]
        .split(",")
        .map((selector) => selector.trim())
        .filter(Boolean),
      body: match[2],
    });
  }
  return found;
}

function bodyFor(selector: string): string | undefined {
  return rules().find((rule) => rule.selectors.includes(selector))?.body;
}

describe("slopkit-chat v2 chrome", () => {
  it("keeps one horizontal inset on the header, transcript, and composer", () => {
    // The header used to sit at 12px while the turns and the composer sat at
    // `--pad`, so an embed showed a jog at every seam.
    expect(bodyFor(".topbar")).toContain("padding: 10px var(--pad) 0");
    expect(bodyFor(".topbar.slim")).toContain("padding: 0 var(--pad)");
    expect(bodyFor(".composer")).toContain("padding: var(--pad)");
  });

  it("does not flatten the gutter in a flush embed", () => {
    // `flush` hides the duplicate title. The embedding page cannot reach into
    // the shadow root to restore padding, so the element must keep its own.
    const flushPadding = rules()
      .filter((rule) =>
        rule.selectors.every((selector) => selector.startsWith(".sk-chat.flush")),
      )
      .map((rule) => rule.body)
      .filter((body) => /padding-(left|right)/.test(body));
    expect(flushPadding).toEqual([]);
  });

  it("hides the topbar title on a phone", () => {
    const titleRule = rules().find(
      (rule) =>
        rule.selectors.includes(
          ".sk-chat[data-vk-phone] .topbar .dock-title",
        ) && /display:\s*none/.test(rule.body),
    );
    expect(titleRule, "a phone rule hiding the topbar title").toBeTruthy();
  });

  it("centers a pane-toolbar glyph when its label is hidden", () => {
    // Below 520px only the icon is visible inside a 44px phone button; without
    // `justify-content` it hugged the left edge of the hit box.
    expect(bodyFor(".tb-group button")).toContain("justify-content: center");
  });

  it("keeps the tab actions pinned while the tabs scroll", () => {
    // The layout/theme buttons sit to the right of the tabs. The strip takes
    // the overflow so the actions never leave the header.
    expect(bodyFor(".tabs-bar .nav")).toContain("overflow-x: auto");
    expect(bodyFor(".tabs-actions")).toContain("flex: none");
    expect(
      bodyFor(".inspector .nav.inspector-nav"),
      "the inspector tab strip scrolls too",
    ).toContain("overflow-x: auto");
  });

  it("uses one height for the composer input and its buttons", () => {
    expect(bodyFor(".sk-chat")).toContain("--composer-control-h: 38px");
    expect(bodyFor(".sk-chat textarea")).toContain(
      "min-height: var(--composer-control-h)",
    );
    expect(bodyFor(".send")).toContain("height: var(--composer-control-h)");
    expect(bodyFor(".composer-tools button")).toContain(
      "height: var(--composer-control-h)",
    );
  });
});

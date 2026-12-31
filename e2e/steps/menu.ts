import { Given, Then, When, type Context } from "@slopkit/hunt";

const baseUrl = () => process.env.HUNT_BASE_URL || "http://localhost:8080";

/** Poll a page expression until it returns truthy. */
async function waitUntil(ctx: Context, js: string, timeoutMs = 10000): Promise<void> {
  const start = Date.now();
  for (;;) {
    const value = await ctx.browser.eval<boolean>(js);
    if (value) return;
    if (Date.now() - start > timeoutMs) {
      throw new Error(`timed out waiting for: ${js}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

type Look = {
  paddingLeft: string;
  cursor: string;
  color: string;
  backgroundColor: string;
  height: number;
};

/** Computed styles of one element. */
function look(ctx: Context, selector: string): Promise<Look> {
  return ctx.browser.eval<Look>(`
    (() => {
      const el = document.querySelector('${selector}');
      const { paddingLeft, cursor, color, backgroundColor } = getComputedStyle(el);
      return { paddingLeft, cursor, color, backgroundColor, height: el.getBoundingClientRect().height };
    })()
  `);
}

/** A colour token as the browser computes it. */
function token(ctx: Context, name: string): Promise<string> {
  return ctx.browser.eval<string>(`
    (() => {
      const probe = document.createElement('i');
      probe.style.color = 'var(${name})';
      document.body.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    })()
  `);
}

function expectEqual(what: string, actual: unknown, expected: unknown): void {
  if (actual !== expected) throw new Error(`expected ${what} to be ${expected}, got ${actual}`);
}

Given("I open the menu demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/menu.html`);
  await waitUntil(ctx, `
    [...document.querySelectorAll('vk-menu')].every((el) => el.shadowRoot?.querySelector('.menu')) &&
      document.getAnimations().every((a) => a.playState === 'finished')
  `);
});

Then("the first item of the {word} menu has padding and a pointer cursor", async (ctx: Context, menu: string) => {
  const item = await look(ctx, `#${menu} .item`);
  expectEqual("the item's cursor", item.cursor, "pointer");
  if (!(parseFloat(item.paddingLeft) > 0)) throw new Error(`the item has no padding: ${item.paddingLeft}`);
});

Then("the Delete item of the {word} menu has the danger colour", async (ctx: Context, menu: string) => {
  const item = await look(ctx, `#${menu} .danger`);
  expectEqual("the item's colour", item.color, await token(ctx, "--vk-color-danger-text"));
});

Then("the {word} menu has a line between its items", async (ctx: Context, menu: string) => {
  const line = await look(ctx, `#${menu} .divider`);
  expectEqual("the line's height", line.height, 1);
  expectEqual("the line's colour", line.backgroundColor, await token(ctx, "--vk-color-border"));
});

Then("the page's own colour is on the item it styles", async (ctx: Context) => {
  const item = await look(ctx, "#wrapped .page-item");
  expectEqual("the item's colour", item.color, "rgb(1, 2, 3)");
});

When("I click the trigger of the {word} menu", async (ctx: Context, menu: string) => {
  await ctx.browser.click(`#${menu} [slot="trigger"]`);
});

When("I click the Delete item of the {word} menu", async (ctx: Context, menu: string) => {
  await ctx.browser.click(`#${menu} .danger`);
});

Then("the {word} menu is {word}", async (ctx: Context, menu: string, state: string) => {
  await waitUntil(ctx, `document.querySelector('#${menu}').hasAttribute('open') === ${state === "open"}`);
});

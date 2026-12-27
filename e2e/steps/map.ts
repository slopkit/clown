import { Given, When, Then, type Context } from "@slopkit/hunt";

const baseUrl = () => process.env.HUNT_BASE_URL || "http://localhost:8080";

/** Poll a page expression until it returns truthy. */
async function waitUntil(ctx: Context, js: string, timeoutMs = 30000): Promise<void> {
  const start = Date.now();
  for (;;) {
    const value = await ctx.browser.eval<boolean>(js);
    if (value) return;
    if (Date.now() - start > timeoutMs) {
      throw new Error(`timed out waiting for: ${js}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

const mapReady = `
  (() => {
    const el = document.querySelector('vk-chart-map');
    const canvas = el && el.shadowRoot && el.shadowRoot.querySelector('canvas');
    return !!(canvas && canvas.width > 0 && canvas.height > 0);
  })()
`;

Given("I open the map demo", async (ctx: Context) => {
  await ctx.browser.open(`${baseUrl()}/e2e/fixtures/map.html`);
  await waitUntil(ctx, mapReady);
  await ctx.screen("Country map", "light theme", { full: true });
});

Then("the country map is drawn", async (ctx: Context) => {
  await waitUntil(ctx, mapReady);
  const drawn = await ctx.browser.eval<boolean>(`
    (() => {
      const el = document.querySelector('vk-chart-map');
      const canvas = el && el.shadowRoot && el.shadowRoot.querySelector('canvas');
      return !!(canvas && canvas.getBoundingClientRect().height > 0);
    })()
  `);
  if (!drawn) throw new Error("the map chart is not drawn");
});

Then("the country map is labelled {string}", async (ctx: Context, label: string) => {
  await waitUntil(ctx, `
    (() => {
      const el = document.querySelector('vk-chart-map');
      return !!(el && el.getAttribute('aria-label'));
    })()
  `);
  const actual = await ctx.browser.eval<string>(`
    (() => {
      const el = document.querySelector('vk-chart-map');
      return el ? el.getAttribute('aria-label') || '' : '';
    })()
  `);
  if (actual !== label) {
    throw new Error(`expected the country map label to be "${label}", got "${actual}"`);
  }
});

Then("the country map drawing area is {int} pixels tall", async (ctx: Context, pixels: number) => {
  const height = await ctx.browser.eval<number>(`
    (() => {
      const el = document.querySelector('vk-chart-map');
      const container = el && el.shadowRoot && el.shadowRoot.querySelector('.container');
      return container ? container.getBoundingClientRect().height : 0;
    })()
  `);
  if (Math.round(height) !== pixels) {
    throw new Error(`expected the country map drawing area to be ${pixels}px tall, got ${height}px`);
  }
});

When("I resize the country map to {int} pixels", async (ctx: Context, pixels: number) => {
  await ctx.browser.eval(`
    document.getElementById('map').setAttribute('height', '${pixels}');
    true
  `);
});
